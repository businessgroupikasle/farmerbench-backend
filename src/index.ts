import http from 'http';
import express from 'express';
import cors from 'cors';
import path from 'path';
import fs from 'fs';
import { env } from './config/env';
import { prisma } from './config/database';
import apiRouter from './routes';
import { errorHandler } from './middlewares/error.middleware';
import { initSocketIO } from './socket';
import paymentWebhookRouter from './routes/payment.webhook.routes';
import { apiSecurityHeaders, isAllowedOrigin, runStartupSecurityChecks, uploadResponseHeaders } from './config/security';
import { SERVABLE_UPLOAD_EXTENSIONS } from './middlewares/upload.middleware';

runStartupSecurityChecks();

const app = express();
const httpServer = http.createServer(app);

// Resolve req.ip from X-Forwarded-For only when the request arrives from a trusted
// reverse proxy (see TRUST_PROXY in config/env.ts). Prevents rate-limit bypass via
// spoofed X-Forwarded-For headers sent directly by clients.
app.set('trust proxy', env.trustProxy);
app.disable('x-powered-by');

// One-time production warning: if requests reach the API from a local/private
// address without X-Forwarded-For, the reverse proxy is not forwarding the client
// IP and all visitors would share one rate-limit bucket.
let proxyHeaderWarningShown = false;
const PRIVATE_ADDRESS = /^(::1$|::ffff:127\.|127\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|::ffff:10\.|::ffff:192\.168\.|::ffff:172\.(1[6-9]|2\d|3[01])\.|f[cd])/i;
app.use((req, _res, next) => {
  if (
    !proxyHeaderWarningShown &&
    env.NODE_ENV === 'production' &&
    req.path !== '/api/health' &&
    !req.headers['x-forwarded-for'] &&
    PRIVATE_ADDRESS.test(req.socket.remoteAddress || '')
  ) {
    proxyHeaderWarningShown = true;
    console.warn(
      '⚠️ [security] Request received from a private/loopback address without X-Forwarded-For. ' +
        'If the API is behind Nginx, add: proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;'
    );
  }
  next();
});

// Initialize Socket.IO on the HTTP server instance (authenticated admin room for PII events)
initSocketIO(httpServer);

// Security & Parsing Middlewares
app.use(apiSecurityHeaders);
app.use(
  cors({
    // Only CORS_ORIGIN / FRONTEND_URL origins (plus local origins in development).
    origin: (requestOrigin, callback) => callback(null, isAllowedOrigin(requestOrigin)),
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// Razorpay signatures are calculated over the exact bytes received.
app.use('/api/payments/webhook', express.raw({ type: 'application/json' }), paymentWebhookRouter);
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure and Serve Uploaded Static Assets
const uploadsDir = fs.existsSync(path.resolve(__dirname, '../uploads'))
  ? path.resolve(__dirname, '../uploads')
  : path.join(process.cwd(), 'uploads');

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Only image files are ever served from /uploads, as inert images (no HTML/SVG/script).
app.use(
  '/uploads',
  (req, res, next) => {
    const ext = path.extname(req.path).toLowerCase();
    if (!SERVABLE_UPLOAD_EXTENSIONS.has(ext)) {
      return res.status(404).json({ success: false, message: 'File not found' });
    }
    return next();
  },
  express.static(uploadsDir, {
    dotfiles: 'deny',
    index: false,
    redirect: false,
    setHeaders: (res) => uploadResponseHeaders(res),
  })
);

// Health Check Endpoint
app.get('/api/health', async (_req, res) => {
  try {
    // Check database connection
    await prisma.$queryRaw`SELECT 1`;
    return res.status(200).json({
      status: 'healthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'connected',
        api: 'running',
        socket: 'active',
        uploads: 'served',
      },
    });
  } catch (error: any) {
    // Details stay in server logs; clients only learn that the database is unavailable.
    console.error('Health check: database unavailable:', error?.message || error);
    return res.status(503).json({
      status: 'unhealthy',
      timestamp: new Date().toISOString(),
      services: {
        database: 'disconnected',
      },
    });
  }
});

// Dynamic XML Sitemap (includes all individual products & published blogs)
const escapeXml = (str: string) =>
  str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

app.get(['/sitemap.xml', '/api/sitemap.xml'], async (_req, res) => {
  try {
    const baseUrl = 'https://agriera.in';
    const [products, blogs] = await Promise.all([
      prisma.product.findMany({ select: { slug: true, updatedAt: true } }),
      prisma.blog.findMany({ where: { status: 'PUBLISHED' }, select: { slug: true, updatedAt: true } }),
    ]);

    const staticRoutes = [
      { path: '/', changefreq: 'daily', priority: '1.0' },
      { path: '/products', changefreq: 'daily', priority: '0.9' },
      { path: '/services', changefreq: 'monthly', priority: '0.8' },
      { path: '/services/farm-development', changefreq: 'monthly', priority: '0.8' },
      { path: '/services/well-development', changefreq: 'monthly', priority: '0.8' },
      { path: '/services/drip-irrigation', changefreq: 'monthly', priority: '0.8' },
      { path: '/services/farm-consultancy', changefreq: 'monthly', priority: '0.8' },
      { path: '/services/crop-doctor', changefreq: 'weekly', priority: '0.8' },
      { path: '/crop-calendar', changefreq: 'monthly', priority: '0.7' },
      { path: '/weather', changefreq: 'daily', priority: '0.7' },
      { path: '/blog', changefreq: 'weekly', priority: '0.8' },
      { path: '/about', changefreq: 'monthly', priority: '0.6' },
      { path: '/contact', changefreq: 'monthly', priority: '0.6' },
      { path: '/faq', changefreq: 'monthly', priority: '0.6' },
      { path: '/shipping', changefreq: 'yearly', priority: '0.4' },
      { path: '/returns', changefreq: 'yearly', priority: '0.4' },
      { path: '/terms', changefreq: 'yearly', priority: '0.3' },
      { path: '/privacy', changefreq: 'yearly', priority: '0.3' },
    ];

    const today = new Date().toISOString().split('T')[0];
    const urls = [
      ...staticRoutes.map(
        (r) =>
          `  <url>\n    <loc>${baseUrl}${r.path}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>${r.changefreq}</changefreq>\n    <priority>${r.priority}</priority>\n  </url>`
      ),
      ...products.map(
        (p) =>
          `  <url>\n    <loc>${escapeXml(`${baseUrl}/product/${p.slug}`)}</loc>\n    <lastmod>${p.updatedAt.toISOString().split('T')[0]}</lastmod>\n    <changefreq>weekly</changefreq>\n    <priority>0.8</priority>\n  </url>`
      ),
      ...blogs.map(
        (b) =>
          `  <url>\n    <loc>${escapeXml(`${baseUrl}/blog/${b.slug}`)}</loc>\n    <lastmod>${b.updatedAt.toISOString().split('T')[0]}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>0.7</priority>\n  </url>`
      ),
    ];

    res.header('Content-Type', 'application/xml; charset=utf-8');
    return res.status(200).send(
      `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>`
    );
  } catch (error) {
    console.error('Sitemap generation failed:', error);
    return res.status(500).type('text/plain').send('Unable to generate sitemap');
  }
});

// API Routes
app.use('/api', apiRouter);

// 404 Handler for undefined routes
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Endpoint ${req.originalUrl} not found`,
  });
});

// Global Error Handler
app.use(errorHandler);

// Start HTTP & WebSocket Server
const server = httpServer.listen(env.PORT, () => {
  console.log(`🚀 AgriFlow Backend API + Socket.IO listening on port ${env.PORT}`);
  console.log(`📁 Serving uploads from: ${uploadsDir}`);
  console.log(`🌐 Allowed CORS Origins: ${env.corsOrigins.join(', ')}`);
});

// Graceful Shutdown
const gracefulShutdown = async (signal: string) => {
  console.log(`\nReceived ${signal}. Shutting down gracefully...`);
  server.close(async () => {
    console.log('HTTP server closed.');
    await prisma.$disconnect();
    console.log('Prisma disconnected.');
    process.exit(0);
  });
};

process.on('SIGTERM', () => gracefulShutdown('SIGTERM'));
process.on('SIGINT', () => gracefulShutdown('SIGINT'));

export default app;

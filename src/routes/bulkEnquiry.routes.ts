import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requireAdmin } from '../middlewares/auth.middleware';
import { validateBody, validateQuery } from '../middlewares/validate.middleware';
import { bulkEnquiryRateLimiter } from '../middlewares/rateLimit.middleware';
import { bulkEnquiryService } from '../services/bulkEnquiry.service';
import { sendSuccess } from '../utils/response';

const router = Router();

const clean = (value: string) =>
  value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '').replace(/<[^>]*>/g, '').trim();
const optionalClean = (max: number) =>
  z.preprocess(
    (value) => (value === null || value === '' ? undefined : value),
    z.string().transform(clean).pipe(z.string().max(max)).optional()
  );

const CreateBulkEnquirySchema = z.object({
  productId: z.string().uuid().optional(),
  productTitle: optionalClean(200),
  productSlug: optionalClean(200),
  sku: optionalClean(80),
  packSize: optionalClean(60),
  quantity: z.coerce.number().int('Quantity must be a whole number').min(10, 'Minimum bulk quantity is 10').max(1_000_000),
  name: z.string().transform(clean).pipe(z.string().min(3, 'Enter at least 3 characters').max(100)),
  phone: z.string().trim().max(20),
  email: z.preprocess(
    (value) => (value === null || value === '' ? undefined : value),
    z.string().trim().toLowerCase().email('Invalid email address').max(255).optional()
  ),
  location: z.string().transform(clean).pipe(z.string().min(5, 'Enter a complete delivery location').max(300)),
  notes: optionalClean(2000),
});

const BulkEnquiryQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(50),
  status: z.enum(['ALL', 'NEW', 'CONTACTED', 'QUOTED', 'CLOSED', 'CANCELLED']).optional(),
  search: z.string().trim().max(100).optional(),
});

const UpdateBulkEnquiryStatusSchema = z.object({
  status: z.enum(['NEW', 'CONTACTED', 'QUOTED', 'CLOSED', 'CANCELLED']),
  adminNotes: z.string().trim().max(2000).optional().nullable(),
});

// Authenticated: submit a bulk enquiry (requires login).
router.post('/', bulkEnquiryRateLimiter, requireAuth, validateBody(CreateBulkEnquirySchema), async (req, res, next) => {
  try {
    const enquiry = await bulkEnquiryService.create(req.body, req.user!.userId);
    return sendSuccess(res, enquiry, 'Bulk enquiry submitted successfully', 201);
  } catch (error) {
    next(error);
  }
});

// Signed-in user: list own bulk enquiries
router.get('/mine', requireAuth, async (req, res, next) => {
  try {
    return sendSuccess(res, await bulkEnquiryService.listMine(req.user!.userId));
  } catch (error) {
    next(error);
  }
});

// Signed-in user: track a bulk enquiry by reference number (with ownership check)
router.get('/track/:reference', requireAuth, async (req, res, next) => {
  try {
    const enquiry = await bulkEnquiryService.trackByReference(
      req.params.reference,
      req.user!.userId,
      req.user!.role
    );
    return sendSuccess(res, enquiry);
  } catch (error) {
    next(error);
  }
});

// Admin: list, update and remove bulk enquiries.
router.get('/', requireAuth, requireAdmin, validateQuery(BulkEnquiryQuerySchema), async (req, res, next) => {
  try {
    return sendSuccess(res, await bulkEnquiryService.list(req.query as any));
  } catch (error) {
    next(error);
  }
});

router.patch('/:id/status', requireAuth, requireAdmin, validateBody(UpdateBulkEnquiryStatusSchema), async (req, res, next) => {
  try {
    const updated = await bulkEnquiryService.updateStatus(req.params.id, req.body.status, req.body.adminNotes);
    return sendSuccess(res, updated, 'Bulk enquiry updated');
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', requireAuth, requireAdmin, async (req, res, next) => {
  try {
    await bulkEnquiryService.remove(req.params.id);
    return sendSuccess(res, null, 'Bulk enquiry deleted');
  } catch (error) {
    next(error);
  }
});

export default router;

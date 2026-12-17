import { Router } from 'express';
import { z } from 'zod';
import { serviceBookingController } from '../controllers/serviceBooking.controller';
import { requireAuth, requireAdmin } from '../middlewares/auth.middleware';
import { validateBody, validateQuery } from '../middlewares/validate.middleware';
import { serviceBookingRateLimiter } from '../middlewares/rateLimit.middleware';
import {
  CreateServiceBookingSchema,
  UpdateServiceBookingStatusSchema,
  ServiceBookingQuerySchema,
} from '@formerbench/shared';

const router = Router();

// Lets each admin module (Service Bookings, Crop Doctor, Crop Calendar) query only its own records.
const ServiceScopeSchema = z.object({
  serviceSlug: z.string().trim().max(80).optional(),
  excludeServiceSlugs: z.string().trim().max(400).optional(),
});
const AdminBookingQuerySchema = ServiceBookingQuerySchema.extend(ServiceScopeSchema.shape);

// Authenticated creation route (requires valid customer/admin session)
router.post(
  '/',
  serviceBookingRateLimiter,
  requireAuth,
  validateBody(CreateServiceBookingSchema),
  serviceBookingController.createBooking
);

// Signed-in user booking history
router.get('/mine', requireAuth, serviceBookingController.getMyBookings);

// Signed-in user: track a specific booking by reference number (with ownership check)
router.get('/track/:reference', requireAuth, serviceBookingController.trackByReference);

// Admin summary metrics
router.get('/stats', requireAuth, requireAdmin, validateQuery(ServiceScopeSchema), serviceBookingController.getBookingStats);

// Admin list & filtering
router.get(
  '/',
  requireAuth,
  requireAdmin,
  validateQuery(AdminBookingQuerySchema),
  serviceBookingController.getAllBookings
);

// Get single booking details (Admin or booking owner)
router.get('/:id', requireAuth, serviceBookingController.getBookingById);

// Admin update status
router.patch(
  '/:id/status',
  requireAuth,
  requireAdmin,
  validateBody(UpdateServiceBookingStatusSchema),
  serviceBookingController.updateBookingStatus
);

// Admin delete booking
router.delete('/:id', requireAuth, requireAdmin, serviceBookingController.deleteBooking);

export default router;

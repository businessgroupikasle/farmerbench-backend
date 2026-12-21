import { Router } from 'express';
import { promotionalShowcaseController } from '../controllers/promotionalShowcase.controller';
import { requireAdmin, requireAuth } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';
import {
  CreatePromotionalBannerSchema,
  ReorderPromotionalBannersSchema,
  UpdatePromotionalBannerSchema,
  UpdatePromotionalShowcaseSettingsSchema,
} from '../validators/promotionalShowcase.schemas';

const router = Router();

// Public homepage endpoint
router.get('/', promotionalShowcaseController.getPublic);

// Admin protected endpoints
router.get('/admin', requireAuth, requireAdmin, promotionalShowcaseController.listAdmin);
router.get('/settings', requireAuth, requireAdmin, promotionalShowcaseController.getSettings);
router.put(
  '/settings',
  requireAuth,
  requireAdmin,
  validateBody(UpdatePromotionalShowcaseSettingsSchema),
  promotionalShowcaseController.updateSettings
);
router.put(
  '/reorder',
  requireAuth,
  requireAdmin,
  validateBody(ReorderPromotionalBannersSchema),
  promotionalShowcaseController.reorder
);
router.get('/:id', requireAuth, requireAdmin, promotionalShowcaseController.getById);
router.post(
  '/',
  requireAuth,
  requireAdmin,
  validateBody(CreatePromotionalBannerSchema),
  promotionalShowcaseController.create
);
router.put(
  '/:id',
  requireAuth,
  requireAdmin,
  validateBody(UpdatePromotionalBannerSchema),
  promotionalShowcaseController.update
);
router.delete('/:id', requireAuth, requireAdmin, promotionalShowcaseController.remove);

export default router;

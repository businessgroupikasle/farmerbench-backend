import { Router } from 'express';
import {
  CreateShopCategorySchema,
  ReorderShopCategoriesSchema,
  UpdateShopCategorySchema,
} from '@formerbench/shared';
import { shopCategoryController } from '../controllers/shopCategory.controller';
import { optionalAuth, requireAdmin, requireAuth } from '../middlewares/auth.middleware';
import { validateBody } from '../middlewares/validate.middleware';

const router = Router();

router.get('/', shopCategoryController.listPublic);
router.get('/admin', requireAuth, requireAdmin, shopCategoryController.listAdmin);
router.put('/reorder', requireAuth, requireAdmin, validateBody(ReorderShopCategoriesSchema), shopCategoryController.reorder);
router.get('/:id', optionalAuth, shopCategoryController.get);
router.post('/', requireAuth, requireAdmin, validateBody(CreateShopCategorySchema), shopCategoryController.create);
router.put('/:id', requireAuth, requireAdmin, validateBody(UpdateShopCategorySchema), shopCategoryController.update);
router.delete('/:id', requireAuth, requireAdmin, shopCategoryController.remove);

export default router;

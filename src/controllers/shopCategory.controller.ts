import { Request, Response, NextFunction } from 'express';
import { shopCategoryService } from '../services/shopCategory.service';
import { sendSuccess } from '../utils/response';

export class ShopCategoryController {
  async listPublic(_req: Request, res: Response, next: NextFunction) {
    try {
      return sendSuccess(res, await shopCategoryService.getPublic());
    } catch (e) {
      next(e);
    }
  }

  async listAdmin(_req: Request, res: Response, next: NextFunction) {
    try {
      return sendSuccess(res, await shopCategoryService.getAdmin());
    } catch (e) {
      next(e);
    }
  }

  async get(req: Request, res: Response, next: NextFunction) {
    try {
      const category =
        req.user?.role === 'ADMIN'
          ? await shopCategoryService.get(req.params.id)
          : await shopCategoryService.getPublicById(req.params.id);
      return sendSuccess(res, category);
    } catch (e) {
      next(e);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      return sendSuccess(res, await shopCategoryService.create(req.body), 'Shop category created', 201);
    } catch (e) {
      next(e);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      return sendSuccess(res, await shopCategoryService.update(req.params.id, req.body), 'Shop category updated');
    } catch (e) {
      next(e);
    }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      return sendSuccess(res, await shopCategoryService.remove(req.params.id), 'Shop category deleted');
    } catch (e) {
      next(e);
    }
  }

  async reorder(req: Request, res: Response, next: NextFunction) {
    try {
      return sendSuccess(res, await shopCategoryService.reorder(req.body.ids), 'Shop categories reordered');
    } catch (e) {
      next(e);
    }
  }
}

export const shopCategoryController = new ShopCategoryController();

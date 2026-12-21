import { Request, Response, NextFunction } from 'express';
import { promotionalShowcaseService } from '../services/promotionalShowcase.service';
import { sendSuccess } from '../utils/response';

export class PromotionalShowcaseController {
  async getPublic(_req: Request, res: Response, next: NextFunction) {
    try {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      return sendSuccess(res, await promotionalShowcaseService.getPublicShowcase());
    } catch (e) {
      next(e);
    }
  }

  async listAdmin(_req: Request, res: Response, next: NextFunction) {
    try {
      return sendSuccess(res, await promotionalShowcaseService.getAdminShowcase());
    } catch (e) {
      next(e);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      return sendSuccess(res, await promotionalShowcaseService.getById(req.params.id));
    } catch (e) {
      next(e);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      return sendSuccess(res, await promotionalShowcaseService.create(req.body), 'Promotional banner created', 201);
    } catch (e) {
      next(e);
    }
  }

  async update(req: Request, res: Response, next: NextFunction) {
    try {
      return sendSuccess(res, await promotionalShowcaseService.update(req.params.id, req.body), 'Promotional banner updated');
    } catch (e) {
      next(e);
    }
  }

  async remove(req: Request, res: Response, next: NextFunction) {
    try {
      return sendSuccess(res, await promotionalShowcaseService.remove(req.params.id), 'Promotional banner deleted');
    } catch (e) {
      next(e);
    }
  }

  async reorder(req: Request, res: Response, next: NextFunction) {
    try {
      return sendSuccess(res, await promotionalShowcaseService.reorder(req.body.ids), 'Promotional banners reordered');
    } catch (e) {
      next(e);
    }
  }

  async getSettings(_req: Request, res: Response, next: NextFunction) {
    try {
      return sendSuccess(res, await promotionalShowcaseService.getSettings());
    } catch (e) {
      next(e);
    }
  }

  async updateSettings(req: Request, res: Response, next: NextFunction) {
    try {
      return sendSuccess(res, await promotionalShowcaseService.updateSettings(req.body), 'Showcase settings updated');
    } catch (e) {
      next(e);
    }
  }
}

export const promotionalShowcaseController = new PromotionalShowcaseController();

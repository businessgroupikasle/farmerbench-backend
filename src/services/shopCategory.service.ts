import { CreateShopCategoryInput, UpdateShopCategoryInput } from '@formerbench/shared';
import { shopCategoryRepository } from '../repositories/shopCategory.repository';
import { AppError } from '../utils/response';

export class ShopCategoryService {
  getPublic() {
    return shopCategoryRepository.findAll(true);
  }

  getAdmin() {
    return shopCategoryRepository.findAll(false);
  }

  async get(id: string) {
    const category = await shopCategoryRepository.findById(id);
    if (!category) throw new AppError('Shop category not found', 404);
    return category;
  }

  async getPublicById(id: string) {
    const category = await shopCategoryRepository.findById(id);
    if (!category || !category.isActive) {
      throw new AppError('Shop category not found', 404);
    }
    return category;
  }

  create(input: CreateShopCategoryInput) {
    return shopCategoryRepository.create(input);
  }

  async update(id: string, input: UpdateShopCategoryInput) {
    await this.get(id);
    return shopCategoryRepository.update(id, input);
  }

  async remove(id: string) {
    await this.get(id);
    return shopCategoryRepository.delete(id);
  }

  reorder(ids: string[]) {
    return shopCategoryRepository.reorder(ids);
  }
}

export const shopCategoryService = new ShopCategoryService();

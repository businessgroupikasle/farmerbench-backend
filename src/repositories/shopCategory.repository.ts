import { Prisma } from '@prisma/client';
import { prisma } from '../config/database';

export class ShopCategoryRepository {
  findAll(activeOnly = false) {
    const where: Prisma.ShopCategoryWhereInput = activeOnly ? { isActive: true } : {};
    return prisma.shopCategory.findMany({
      where,
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  findById(id: string) {
    return prisma.shopCategory.findUnique({ where: { id } });
  }

  create(data: Prisma.ShopCategoryCreateInput) {
    return prisma.shopCategory.create({ data });
  }

  update(id: string, data: Prisma.ShopCategoryUpdateInput) {
    return prisma.shopCategory.update({ where: { id }, data });
  }

  delete(id: string) {
    return prisma.shopCategory.delete({ where: { id } });
  }

  reorder(ids: string[]) {
    return prisma.$transaction(
      ids.map((id, idx) =>
        prisma.shopCategory.update({
          where: { id },
          data: { displayOrder: idx + 1 },
        })
      )
    );
  }
}

export const shopCategoryRepository = new ShopCategoryRepository();

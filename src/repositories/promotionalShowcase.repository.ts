import { Prisma } from '@prisma/client';
import { prisma } from '../config/database';

const bannerInclude = {
  product: { select: { id: true, title: true, slug: true } },
  category: { select: { id: true, name: true, slug: true } },
} satisfies Prisma.PromotionalBannerInclude;

export class PromotionalShowcaseRepository {
  findAll(activeOnly = false) {
    const now = new Date();
    const where: Prisma.PromotionalBannerWhereInput = activeOnly
      ? {
          isActive: true,
          AND: [
            { OR: [{ startAt: null }, { startAt: { lte: now } }] },
            { OR: [{ endAt: null }, { endAt: { gte: now } }] },
          ],
        }
      : {};

    return prisma.promotionalBanner.findMany({
      where,
      include: bannerInclude,
      orderBy: [{ displayOrder: 'asc' }, { createdAt: 'asc' }],
    });
  }

  findById(id: string) {
    return prisma.promotionalBanner.findUnique({
      where: { id },
      include: bannerInclude,
    });
  }

  create(data: Prisma.PromotionalBannerUncheckedCreateInput) {
    return prisma.promotionalBanner.create({
      data,
      include: bannerInclude,
    });
  }

  update(id: string, data: Prisma.PromotionalBannerUncheckedUpdateInput) {
    return prisma.promotionalBanner.update({
      where: { id },
      data,
      include: bannerInclude,
    });
  }

  delete(id: string) {
    return prisma.promotionalBanner.delete({ where: { id } });
  }

  reorder(ids: string[]) {
    return prisma.$transaction(
      ids.map((id, idx) =>
        prisma.promotionalBanner.update({
          where: { id },
          data: { displayOrder: idx + 1 },
        })
      )
    );
  }

  async getSettings() {
    const existing = await prisma.promotionalShowcaseSettings.findUnique({
      where: { id: 'default' },
    });
    if (existing) return existing;
    return prisma.promotionalShowcaseSettings.create({
      data: { id: 'default' },
    });
  }

  updateSettings(data: Prisma.PromotionalShowcaseSettingsUpdateInput) {
    return prisma.promotionalShowcaseSettings.upsert({
      where: { id: 'default' },
      create: {
        id: 'default',
        ...(data as Prisma.PromotionalShowcaseSettingsCreateInput),
      },
      update: data,
    });
  }
}

export const promotionalShowcaseRepository = new PromotionalShowcaseRepository();

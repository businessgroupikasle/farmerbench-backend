import { PromotionalRedirectType } from '@prisma/client';
import { prisma } from '../config/database';
import { promotionalShowcaseRepository } from '../repositories/promotionalShowcase.repository';
import { AppError } from '../utils/response';
import {
  CreatePromotionalBannerInput,
  UpdatePromotionalBannerInput,
  UpdatePromotionalShowcaseSettingsInput,
} from '../validators/promotionalShowcase.schemas';

const parseOptionalDate = (value?: string | null): Date | null | undefined => {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  const parsed = new Date(value);
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError('Invalid schedule date/time format', 400);
  }
  return parsed;
};

const resolveRedirectUrl = (banner: {
  redirectType: PromotionalRedirectType;
  redirectUrl: string | null;
  product?: { id: string; slug: string } | null;
  category?: { id: string; slug: string } | null;
}): string | null => {
  if (banner.redirectType === 'PRODUCT') {
    if (banner.product) return `/product/${banner.product.slug || banner.product.id}`;
    return null;
  }
  if (banner.redirectType === 'CATEGORY') {
    if (banner.category) return `/products?category=${encodeURIComponent(banner.category.slug)}`;
    return null;
  }
  if (banner.redirectType === 'CUSTOM_URL') {
    return banner.redirectUrl?.trim() || null;
  }
  return null;
};

const formatBannerDto = (banner: any) => ({
  ...banner,
  resolvedRedirectUrl: resolveRedirectUrl(banner),
});

export class PromotionalShowcaseService {
  async getPublicShowcase() {
    const [settings, banners] = await Promise.all([
      promotionalShowcaseRepository.getSettings(),
      promotionalShowcaseRepository.findAll(true),
    ]);

    if (!settings.isVisible) {
      return { settings, banners: [] };
    }

    return {
      settings,
      banners: banners.map(formatBannerDto),
    };
  }

  async getAdminShowcase() {
    const [settings, banners] = await Promise.all([
      promotionalShowcaseRepository.getSettings(),
      promotionalShowcaseRepository.findAll(false),
    ]);
    return {
      settings,
      banners: banners.map(formatBannerDto),
    };
  }

  async getById(id: string) {
    const banner = await promotionalShowcaseRepository.findById(id);
    if (!banner) throw new AppError('Promotional banner not found', 404);
    return formatBannerDto(banner);
  }

  private async validateRelationsAndDates(
    redirectType: PromotionalRedirectType,
    productId: string | null | undefined,
    categoryId: string | null | undefined,
    redirectUrl: string | null | undefined,
    startAt: Date | null | undefined,
    endAt: Date | null | undefined
  ) {
    if (startAt && endAt && endAt < startAt) {
      throw new AppError('End date/time must be after start date/time', 400);
    }

    if (redirectType === 'PRODUCT') {
      if (!productId) throw new AppError('Please select a product for Product redirect', 400);
      const product = await prisma.product.findUnique({ where: { id: productId }, select: { id: true } });
      if (!product) throw new AppError('Selected product was not found', 404);
    } else if (redirectType === 'CATEGORY') {
      if (!categoryId) throw new AppError('Please select a category for Category redirect', 400);
      const category = await prisma.category.findUnique({ where: { id: categoryId }, select: { id: true } });
      if (!category) throw new AppError('Selected category was not found', 404);
    } else if (redirectType === 'CUSTOM_URL') {
      if (!redirectUrl || !redirectUrl.trim()) {
        throw new AppError('Please enter a custom redirect URL', 400);
      }
    }
  }

  async create(input: CreatePromotionalBannerInput) {
    const startAt = parseOptionalDate(input.startAt) ?? null;
    const endAt = parseOptionalDate(input.endAt) ?? null;
    const productId = input.redirectType === 'PRODUCT' ? (input.productId || null) : null;
    const categoryId = input.redirectType === 'CATEGORY' ? (input.categoryId || null) : null;
    const redirectUrl = input.redirectType === 'CUSTOM_URL' ? (input.redirectUrl?.trim() || null) : null;

    await this.validateRelationsAndDates(input.redirectType, productId, categoryId, redirectUrl, startAt, endAt);

    const created = await promotionalShowcaseRepository.create({
      bannerName: input.bannerName,
      imageUrl: input.imageUrl,
      mobileImageUrl: input.mobileImageUrl?.trim() || null,
      redirectType: input.redirectType,
      redirectUrl,
      productId,
      categoryId,
      altText: input.altText,
      displayOrder: input.displayOrder,
      isActive: input.isActive,
      startAt,
      endAt,
    });

    return formatBannerDto(created);
  }

  async update(id: string, input: UpdatePromotionalBannerInput) {
    const existing = await promotionalShowcaseRepository.findById(id);
    if (!existing) throw new AppError('Promotional banner not found', 404);

    const nextRedirectType = input.redirectType ?? existing.redirectType;
    const startAt = input.startAt !== undefined ? (parseOptionalDate(input.startAt) ?? null) : existing.startAt;
    const endAt = input.endAt !== undefined ? (parseOptionalDate(input.endAt) ?? null) : existing.endAt;

    const rawProductId = input.productId !== undefined ? (input.productId || null) : existing.productId;
    const rawCategoryId = input.categoryId !== undefined ? (input.categoryId || null) : existing.categoryId;
    const rawRedirectUrl =
      input.redirectUrl !== undefined ? (input.redirectUrl?.trim() || null) : existing.redirectUrl;

    const productId = nextRedirectType === 'PRODUCT' ? rawProductId : null;
    const categoryId = nextRedirectType === 'CATEGORY' ? rawCategoryId : null;
    const redirectUrl = nextRedirectType === 'CUSTOM_URL' ? rawRedirectUrl : null;

    if (
      input.redirectType !== undefined ||
      input.productId !== undefined ||
      input.categoryId !== undefined ||
      input.redirectUrl !== undefined ||
      input.startAt !== undefined ||
      input.endAt !== undefined
    ) {
      await this.validateRelationsAndDates(nextRedirectType, productId, categoryId, redirectUrl, startAt, endAt);
    }

    const updated = await promotionalShowcaseRepository.update(id, {
      ...(input.bannerName !== undefined ? { bannerName: input.bannerName } : {}),
      ...(input.imageUrl !== undefined ? { imageUrl: input.imageUrl } : {}),
      ...(input.mobileImageUrl !== undefined ? { mobileImageUrl: input.mobileImageUrl?.trim() || null } : {}),
      redirectType: nextRedirectType,
      redirectUrl,
      productId,
      categoryId,
      ...(input.altText !== undefined ? { altText: input.altText } : {}),
      ...(input.displayOrder !== undefined ? { displayOrder: input.displayOrder } : {}),
      ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
      ...(input.startAt !== undefined ? { startAt } : {}),
      ...(input.endAt !== undefined ? { endAt } : {}),
    });

    return formatBannerDto(updated);
  }

  async remove(id: string) {
    await this.getById(id);
    return promotionalShowcaseRepository.delete(id);
  }

  reorder(ids: string[]) {
    return promotionalShowcaseRepository.reorder(ids);
  }

  getSettings() {
    return promotionalShowcaseRepository.getSettings();
  }

  updateSettings(input: UpdatePromotionalShowcaseSettingsInput) {
    return promotionalShowcaseRepository.updateSettings({
      ...(input.isVisible !== undefined ? { isVisible: input.isVisible } : {}),
      ...(input.heading !== undefined ? { heading: input.heading } : {}),
      ...(input.subtitle !== undefined ? { subtitle: input.subtitle } : {}),
      ...(input.exploreAllText !== undefined ? { exploreAllText: input.exploreAllText } : {}),
      ...(input.exploreAllUrl !== undefined ? { exploreAllUrl: input.exploreAllUrl?.trim() || '/products' } : {}),
      ...(input.autoSlideEnabled !== undefined ? { autoSlideEnabled: input.autoSlideEnabled } : {}),
      ...(input.autoSlideInterval !== undefined ? { autoSlideInterval: input.autoSlideInterval } : {}),
    });
  }
}

export const promotionalShowcaseService = new PromotionalShowcaseService();

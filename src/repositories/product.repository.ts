import { prisma } from '../config/database';
import { CreateProductInput, UpdateProductInput, ProductQueryInput } from '@formerbench/shared';
import { Prisma } from '@prisma/client';
import { reviewRepository } from './review.repository';

export class ProductRepository {
  async findAll(params: ProductQueryInput) {
    const {
      page = 1,
      limit = 12,
      search,
      category,
      categoryId,
      subcategory,
      subcategoryId,
      minPrice,
      maxPrice,
      minRating,
      sortBy = 'newest',
      featured,
    } = params;

    const skip = (page - 1) * limit;

    const where: Prisma.ProductWhereInput = {};

    if (search) {
      where.OR = [
        { title: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
      ];
    }

    if (category) {
      where.category = {
        OR: [
          { slug: category },
          { id: category },
          { name: { contains: category, mode: 'insensitive' } },
        ],
      };
    }
    if (categoryId) where.categoryId = categoryId;
    if (subcategory) {
      where.subcategory = {
        OR: [
          { slug: subcategory },
          { id: subcategory },
          { name: { contains: subcategory, mode: 'insensitive' } },
        ],
      };
    }
    if (subcategoryId) {
      const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(subcategoryId);
      if (isUuid) {
        where.subcategoryId = subcategoryId;
      } else {
        where.subcategory = {
          OR: [
            { slug: subcategoryId },
            { name: { contains: subcategoryId, mode: 'insensitive' } },
          ],
        };
      }
    }

    if (minPrice !== undefined || maxPrice !== undefined) {
      const priceRange: Prisma.FloatFilter = {};
      if (minPrice !== undefined) priceRange.gte = minPrice;
      if (maxPrice !== undefined) priceRange.lte = maxPrice;

      const existingAnd = Array.isArray(where.AND)
        ? where.AND
        : where.AND
          ? [where.AND]
          : [];

      where.AND = [
        ...existingAnd,
        {
          OR: [
            { discountPrice: { ...priceRange, gt: 0 } },
            {
              AND: [
                { OR: [{ discountPrice: null }, { discountPrice: { lte: 0 } }] },
                { price: priceRange },
              ],
            },
          ],
        },
      ];
    }

    if (minRating !== undefined) {
      where.rating = { gte: minRating };
    }

    if (featured !== undefined) {
      where.featured = featured;
    }

    const effectivePrice = (product: { price: number; discountPrice: number | null }) =>
      product.discountPrice && product.discountPrice > 0
        ? Math.min(product.price, product.discountPrice)
        : product.price;

    let products: Prisma.ProductGetPayload<{
      include: {
        category: true;
        subcategory: true;
        reviews: { select: { rating: true } };
      };
    }>[];
    let total: number;

    if (sortBy === 'price_asc' || sortBy === 'price_desc') {
      const matchingPrices = await prisma.product.findMany({
        where,
        select: { id: true, price: true, discountPrice: true, createdAt: true },
        orderBy: { createdAt: 'desc' },
      });

      total = matchingPrices.length;
      matchingPrices.sort((a, b) => {
        const diff = effectivePrice(a) - effectivePrice(b);
        return sortBy === 'price_asc' ? diff : -diff;
      });

      const pagedIds = matchingPrices.slice(skip, skip + limit).map((p) => p.id);
      if (pagedIds.length === 0) {
        products = [];
      } else {
        const unordered = await prisma.product.findMany({
          where: { id: { in: pagedIds } },
          include: {
            category: true,
            subcategory: true,
            reviews: { select: { rating: true } },
          },
        });
        const byId = new Map(unordered.map((p) => [p.id, p]));
        products = pagedIds
          .map((id) => byId.get(id))
          .filter((p): p is NonNullable<typeof p> => Boolean(p));
      }
    } else {
      let orderBy: Prisma.ProductOrderByWithRelationInput = { createdAt: 'desc' };
      if (sortBy === 'rating') orderBy = { rating: 'desc' };
      else if (sortBy === 'popular') orderBy = { numReviews: 'desc' };

      [products, total] = await Promise.all([
        prisma.product.findMany({
          where,
          include: {
            category: true,
            subcategory: true,
            reviews: { select: { rating: true } },
          },
          orderBy,
          skip,
          take: limit,
        }),
        prisma.product.count({ where }),
      ]);
    }

    return {
      products: products.map((product) => ({
        ...product,
        numReviews: product.reviews.length,
        rating: product.reviews.length
          ? Number((product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length).toFixed(1))
          : 0,
        reviews: undefined,
      })),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    };
  }

  private async enrichProductReviews<T extends { id: string; reviews: Array<{ rating: number; userId: string }> }>(
    product: T | null
  ) {
    if (!product) return null;

    const verifiedUserIds = await reviewRepository.getVerifiedBuyerUserIds(
      product.id,
      product.reviews.map((r) => r.userId)
    );

    const numReviews = product.reviews.length;
    const rating = numReviews
      ? Number((product.reviews.reduce((sum, review) => sum + review.rating, 0) / numReviews).toFixed(1))
      : 0;

    return {
      ...product,
      rating,
      numReviews,
      reviews: product.reviews.map((review) => ({
        ...review,
        verifiedPurchase: verifiedUserIds.has(review.userId),
      })),
    };
  }

  async findById(id: string) {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        subcategory: true,
        reviews: {
          include: {
            user: {
              select: { id: true, name: true, avatarUrl: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    return this.enrichProductReviews(product);
  }

  async findBySlug(slug: string) {
    const product = await prisma.product.findUnique({
      where: { slug },
      include: {
        category: true,
        subcategory: true,
        reviews: {
          include: {
            user: {
              select: { id: true, name: true, avatarUrl: true },
            },
          },
          orderBy: { createdAt: 'desc' },
        },
      },
    });
    return this.enrichProductReviews(product);
  }

  async findFeatured(limit: number = 8) {
    const products = await prisma.product.findMany({
      where: { featured: true },
      include: {
        category: true,
        subcategory: true,
        reviews: { select: { rating: true } },
      },
      take: limit,
      orderBy: { createdAt: 'desc' },
    });
    return products.map((product) => ({
      ...product,
      numReviews: product.reviews.length,
      rating: product.reviews.length ? Number((product.reviews.reduce((sum, review) => sum + review.rating, 0) / product.reviews.length).toFixed(1)) : 0,
      reviews: undefined,
    }));
  }

  async create(data: CreateProductInput) {
    return prisma.product.create({
      data: {
        title: data.title,
        slug: data.slug,
        description: data.description,
        price: data.price,
        discountPrice: data.discountPrice,
        stock: data.stock,
        featured: data.featured,
        images: data.images ?? [],
        attributes: data.attributes || undefined,
        categoryId: data.categoryId,
        subcategoryId: data.subcategoryId,
      },
      include: {
        category: true,
        subcategory: true,
      },
    });
  }

  async update(id: string, data: UpdateProductInput) {
    const updateData: Prisma.ProductUncheckedUpdateInput = {
      ...data,
      images: data.images === null ? [] : data.images,
      attributes: data.attributes !== undefined ? data.attributes || undefined : undefined,
    };

    return prisma.product.update({
      where: { id },
      data: updateData,
      include: {
        category: true,
        subcategory: true,
      },
    });
  }

  async delete(id: string) {
    return prisma.product.delete({
      where: { id },
    });
  }

  async updateStock(id: string, quantityChange: number) {
    return prisma.product.update({
      where: { id },
      data: {
        stock: {
          increment: quantityChange,
        },
      },
    });
  }

  async count() {
    return prisma.product.count();
  }
}

export const productRepository = new ProductRepository();

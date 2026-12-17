import { productRepository } from '../repositories/product.repository';
import { categoryRepository } from '../repositories/category.repository';
import { reviewRepository } from '../repositories/review.repository';
import { CreateProductInput, UpdateProductInput, ProductQueryInput, CreateReviewInput } from '@formerbench/shared';
import { AppError } from '../utils/response';
import { emitProductCreated, emitProductUpdated, emitProductDeleted } from '../socket';
import { prisma } from '../config/database';

export class ProductService {
  private validatePrices(price: number, discountPrice?: number | null) {
    if (discountPrice != null && discountPrice >= price) {
      throw new AppError('Discount price must be less than the original price', 400);
    }
  }

  async getProducts(params: ProductQueryInput) {
    return productRepository.findAll(params);
  }

  async getProductByIdOrSlug(idOrSlug: string) {
    let product;
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);
    if (isUuid) {
      product = await productRepository.findById(idOrSlug);
    } else {
      product = await productRepository.findBySlug(idOrSlug);
    }

    if (!product) {
      throw new AppError('Product not found', 404);
    }

    return {
      ...product,
      numReviews: product.reviews?.length || 0,
      rating: product.reviews?.length
        ? Number((product.reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / product.reviews.length).toFixed(1))
        : 0,
    };
  }

  async getFeaturedProducts(limit: number = 8) {
    return productRepository.findFeatured(limit);
  }

  private extractSkusFromAttributes(attributes: unknown): string[] {
    if (!attributes || typeof attributes !== 'object') return [];
    const attrs = attributes as Record<string, unknown>;
    const skus: string[] = [];
    if (typeof attrs.sku === 'string' && attrs.sku.trim()) {
      skus.push(attrs.sku.trim());
    }
    if (Array.isArray(attrs.variants)) {
      for (const variant of attrs.variants) {
        if (variant && typeof variant === 'object') {
          const sku = (variant as Record<string, unknown>).sku;
          if (typeof sku === 'string' && sku.trim()) {
            skus.push(sku.trim());
          }
        }
      }
    }
    return skus;
  }

  private async validateUniqueSkus(attributes: unknown, excludeProductId?: string) {
    const skus = this.extractSkusFromAttributes(attributes);
    if (skus.length === 0) return;

    const seen = new Set<string>();
    for (const sku of skus) {
      const normalized = sku.toLowerCase();
      if (seen.has(normalized)) {
        throw new AppError(`Duplicate variant SKU "${sku}" within the same product`, 400);
      }
      seen.add(normalized);
    }

    const otherProducts = await prisma.product.findMany({
      where: excludeProductId ? { id: { not: excludeProductId } } : undefined,
      select: { id: true, title: true, attributes: true },
    });

    for (const other of otherProducts) {
      const otherSkus = this.extractSkusFromAttributes(other.attributes);
      for (const otherSku of otherSkus) {
        if (seen.has(otherSku.toLowerCase())) {
          throw new AppError(`SKU "${otherSku}" is already assigned to "${other.title}"`, 409);
        }
      }
    }
  }

  async createProduct(input: CreateProductInput) {
    this.validatePrices(input.price, input.discountPrice);
    const category = await categoryRepository.findById(input.categoryId);
    if (!category) {
      throw new AppError('Category not found', 400);
    }
    await this.validateSubcategory(input.categoryId, input.subcategoryId);

    const existingSlug = await productRepository.findBySlug(input.slug);
    if (existingSlug) {
      throw new AppError('A product with this slug already exists', 400);
    }

    await this.validateUniqueSkus(input.attributes);

    const created = await productRepository.create(input);
    emitProductCreated(created);
    return created;
  }

  async updateProduct(id: string, input: UpdateProductInput) {
    const existing = await productRepository.findById(id);
    if (!existing) {
      throw new AppError('Product not found', 404);
    }
    this.validatePrices(
      input.price ?? existing.price,
      input.discountPrice === undefined ? existing.discountPrice : input.discountPrice
    );
    await this.validateSubcategory(
      input.categoryId || existing.categoryId,
      input.subcategoryId === undefined ? existing.subcategoryId : input.subcategoryId
    );

    if (input.categoryId) {
      const category = await categoryRepository.findById(input.categoryId);
      if (!category) {
        throw new AppError('Category not found', 400);
      }
    }

    if (input.slug && input.slug !== existing.slug) {
      const existingSlug = await productRepository.findBySlug(input.slug);
      if (existingSlug) {
        throw new AppError('A product with this slug already exists', 400);
      }
    }

    if (input.attributes !== undefined) {
      await this.validateUniqueSkus(input.attributes, id);
    }

    const updated = await productRepository.update(id, input);
    emitProductUpdated(updated);
    return updated;
  }

  private async validateSubcategory(categoryId: string, subcategoryId?: string | null) {
    if (!subcategoryId) return;
    const subcategory = await prisma.subcategory.findUnique({ where: { id: subcategoryId } });
    if (!subcategory || subcategory.categoryId !== categoryId) {
      throw new AppError('Subcategory must belong to the selected category', 400);
    }
    if (!subcategory.isActive) throw new AppError('Subcategory is inactive', 400);
  }

  async deleteProduct(id: string) {
    const existing = await productRepository.findById(id);
    if (!existing) {
      throw new AppError('Product not found', 404);
    }

    const result = await productRepository.delete(id);
    emitProductDeleted({ id });
    return result;
  }

  async getProductReviews(idOrSlug: string) {
    const product = await this.getProductByIdOrSlug(idOrSlug);
    const reviews = await reviewRepository.findByProductId(product.id);
    const summary = await reviewRepository.getReviewSummary(product.id);

    return {
      productId: product.id,
      productTitle: product.title,
      reviews,
      summary,
    };
  }

  private sanitizeReviewComment(comment: string): string {
    const cleaned = comment
      .replace(/<[^>]*>/g, '')
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
      .trim();

    if (cleaned.length < 5) {
      throw new AppError('Review comment must be at least 5 characters', 400);
    }
    return cleaned;
  }

  async addReview(userId: string, input: CreateReviewInput) {
    const product = await productRepository.findById(input.productId);
    if (!product) {
      throw new AppError('Product not found', 404);
    }

    const existingReview = await reviewRepository.findByUserAndProduct(userId, input.productId);
    if (existingReview) {
      throw new AppError('You have already submitted a review for this product', 409);
    }

    return reviewRepository.create(userId, {
      ...input,
      comment: this.sanitizeReviewComment(input.comment),
    });
  }

  async updateReview(reviewId: string, userId: string, data: { rating?: number; comment?: string }, userRole: string) {
    const review = await reviewRepository.findById(reviewId);
    if (!review) {
      throw new AppError('Review not found', 404);
    }

    if (userRole !== 'ADMIN' && review.userId !== userId) {
      throw new AppError('You can only modify your own review', 403);
    }

    const sanitizedData = {
      ...data,
      comment: data.comment !== undefined ? this.sanitizeReviewComment(data.comment) : undefined,
    };

    return reviewRepository.update(reviewId, sanitizedData);
  }

  async deleteReview(reviewId: string, userId: string, userRole: string) {
    const review = await reviewRepository.findById(reviewId);
    if (!review) {
      throw new AppError('Review not found', 404);
    }

    if (userRole !== 'ADMIN' && review.userId !== userId) {
      throw new AppError('You can only delete your own review', 403);
    }

    return reviewRepository.delete(reviewId);
  }

  async getAllReviews(params: { page?: number; limit?: number }) {
    return reviewRepository.findAll(params);
  }
}

export const productService = new ProductService();

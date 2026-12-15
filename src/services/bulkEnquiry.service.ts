import crypto from 'crypto';
import { BulkEnquiryStatus, Prisma } from '@prisma/client';
import { prisma } from '../config/database';
import { AppError } from '../utils/response';
import { normalizeIndianMobile, syncCustomerPhone } from '../utils/customerPhone';
import { emitBulkEnquiryCreated, emitBulkEnquiryUpdated } from '../socket';

export interface CreateBulkEnquiryInput {
  productId?: string;
  productTitle?: string;
  productSlug?: string;
  sku?: string;
  packSize?: string;
  quantity: number;
  name: string;
  phone: string;
  email?: string;
  location: string;
  notes?: string;
}

export interface BulkEnquiryQuery {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
}

const enquiryInclude = {
  product: { select: { id: true, title: true, slug: true, images: true } },
  user: { select: { id: true, name: true, email: true, phone: true } },
} satisfies Prisma.BulkEnquiryInclude;

export class BulkEnquiryService {
  private generateReference() {
    return `FB-BQ-${crypto.randomInt(100000, 1000000)}`;
  }

  /** The record is written before the success response is sent, so the UI only confirms saved enquiries. */
  async create(input: CreateBulkEnquiryInput, userId?: string) {
    const product = input.productId
      ? await prisma.product.findUnique({ where: { id: input.productId }, select: { id: true, title: true, slug: true } })
      : null;
    if (input.productId && !product) throw new AppError('The selected product is no longer available', 404);

    const productTitle = product?.title || input.productTitle?.trim();
    if (!productTitle) throw new AppError('Product details are required for a bulk enquiry', 400);

    const phone = normalizeIndianMobile(input.phone);
    if (!phone) throw new AppError('Enter a valid 10-digit Indian mobile number', 400);

    let reference = this.generateReference();
    for (let attempt = 0; attempt < 5; attempt++) {
      const clash = await prisma.bulkEnquiry.findUnique({ where: { reference }, select: { id: true } });
      if (!clash) break;
      reference = this.generateReference();
    }

    const enquiry = await prisma.bulkEnquiry.create({
      data: {
        reference,
        productId: product?.id ?? null,
        productTitle,
        productSlug: product?.slug || input.productSlug || null,
        sku: input.sku || null,
        packSize: input.packSize || null,
        quantity: input.quantity,
        name: input.name,
        phone,
        email: input.email || null,
        location: input.location,
        notes: input.notes || null,
        userId: userId || null,
      },
      include: enquiryInclude,
    });

    await syncCustomerPhone(userId, phone);
    emitBulkEnquiryCreated(enquiry);
    return enquiry;
  }

  async list(query: BulkEnquiryQuery) {
    const page = Math.max(1, Number(query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
    const where: Prisma.BulkEnquiryWhereInput = {};

    if (query.status && query.status !== 'ALL') {
      where.status = query.status as BulkEnquiryStatus;
    }
    if (query.search?.trim()) {
      const q = query.search.trim();
      where.OR = [
        { reference: { contains: q, mode: 'insensitive' } },
        { name: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q, mode: 'insensitive' } },
        { productTitle: { contains: q, mode: 'insensitive' } },
        { location: { contains: q, mode: 'insensitive' } },
      ];
    }

    const [enquiries, total, newCount] = await Promise.all([
      prisma.bulkEnquiry.findMany({
        where,
        include: enquiryInclude,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.bulkEnquiry.count({ where }),
      prisma.bulkEnquiry.count({ where: { status: 'NEW' } }),
    ]);

    return { enquiries, total, newCount, page, limit, totalPages: Math.ceil(total / limit) || 1 };
  }

  async updateStatus(id: string, status: BulkEnquiryStatus, adminNotes?: string | null) {
    const existing = await prisma.bulkEnquiry.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw new AppError('Bulk enquiry not found', 404);

    const updated = await prisma.bulkEnquiry.update({
      where: { id },
      data: { status, ...(adminNotes !== undefined ? { adminNotes } : {}) },
      include: enquiryInclude,
    });
    emitBulkEnquiryUpdated(updated);
    return updated;
  }

  async remove(id: string) {
    const existing = await prisma.bulkEnquiry.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw new AppError('Bulk enquiry not found', 404);
    await prisma.bulkEnquiry.delete({ where: { id } });
  }
}

export const bulkEnquiryService = new BulkEnquiryService();

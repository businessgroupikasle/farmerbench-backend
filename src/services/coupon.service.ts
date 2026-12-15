import { Coupon } from '@prisma/client';
import { prisma } from '../config/database';
import { AppError } from '../utils/response';

export type CouponStatus = 'ACTIVE' | 'INACTIVE' | 'EXPIRED' | 'LIMIT_REACHED';

export interface CouponInput {
  code?: string;
  discountType?: 'PERCENTAGE' | 'FIXED';
  discountValue?: number;
  minimumSpend?: number;
  usageLimit?: number | null;
  validUntil?: string | null;
  active?: boolean;
  showOnHomepage?: boolean;
}

/**
 * Admins pick an expiry *date*; the coupon stays valid until the end of that day in
 * India (IST). A full ISO timestamp is used as-is.
 */
export const parseCouponExpiry = (value?: string | null): Date | null => {
  if (value === undefined || value === null || String(value).trim() === '') return null;
  const raw = String(value).trim();
  const date = /^\d{4}-\d{2}-\d{2}$/.test(raw) ? new Date(`${raw}T23:59:59.999+05:30`) : new Date(raw);
  if (Number.isNaN(date.getTime())) throw new AppError('Invalid expiry date', 400);
  return date;
};

export const getCouponStatus = (coupon: Pick<Coupon, 'active' | 'validUntil' | 'usageLimit' | 'usageCount'>, now = new Date()): CouponStatus => {
  if (coupon.validUntil && coupon.validUntil.getTime() < now.getTime()) return 'EXPIRED';
  if (!coupon.active) return 'INACTIVE';
  if (coupon.usageLimit !== null && coupon.usageLimit !== undefined && coupon.usageCount >= coupon.usageLimit) return 'LIMIT_REACHED';
  return 'ACTIVE';
};

const withStatus = <T extends Coupon>(coupon: T) => {
  const status = getCouponStatus(coupon);
  return { ...coupon, status, isExpired: status === 'EXPIRED' };
};

const assertDiscount = (discountType: 'PERCENTAGE' | 'FIXED', discountValue: number) => {
  if (!(discountValue > 0) || (discountType === 'PERCENTAGE' && discountValue > 100)) {
    throw new AppError('Enter a valid discount value', 400);
  }
};

const assertExpiryNotPast = (expiry: Date | null) => {
  if (expiry && expiry.getTime() < Date.now()) {
    throw new AppError('Expiry date cannot be in the past. Choose today or a future date.', 400);
  }
};

export class CouponService {
  async list() {
    const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
    return coupons.map(withStatus);
  }

  async getHomepageOffer() {
    const offer = await prisma.coupon.findFirst({
      where: {
        active: true,
        showOnHomepage: true,
        OR: [{ validUntil: null }, { validUntil: { gte: new Date() } }],
      },
      orderBy: { updatedAt: 'desc' },
    });
    // Never advertise a coupon that cannot be applied at checkout.
    return offer && getCouponStatus(offer) === 'ACTIVE' ? offer : null;
  }

  private async assertCodeAvailable(code: string, exceptId?: string) {
    const existing = await prisma.coupon.findUnique({ where: { code }, select: { id: true } });
    if (existing && existing.id !== exceptId) throw new AppError(`Coupon code ${code} already exists`, 409);
  }

  async create(data: CouponInput & { code: string; discountType: 'PERCENTAGE' | 'FIXED'; discountValue: number }) {
    const code = data.code.trim().toUpperCase();
    assertDiscount(data.discountType, data.discountValue);
    const validUntil = parseCouponExpiry(data.validUntil);
    assertExpiryNotPast(validUntil);
    await this.assertCodeAvailable(code);

    if (data.showOnHomepage) {
      await prisma.coupon.updateMany({ data: { showOnHomepage: false } });
    }
    const coupon = await prisma.coupon.create({
      data: {
        code,
        discountType: data.discountType,
        discountValue: data.discountValue,
        minimumSpend: Math.max(0, data.minimumSpend || 0),
        usageLimit: data.usageLimit && data.usageLimit > 0 ? data.usageLimit : null,
        validUntil,
        showOnHomepage: Boolean(data.showOnHomepage),
      },
    });
    return withStatus(coupon);
  }

  /** Edits any coupon field (P2-143). Fields left out of `data` are unchanged. */
  async update(id: string, data: CouponInput) {
    const current = await prisma.coupon.findUnique({ where: { id } });
    if (!current) throw new AppError('Coupon not found', 404);

    const code = data.code !== undefined ? data.code.trim().toUpperCase() : current.code;
    if (code !== current.code) await this.assertCodeAvailable(code, id);

    const discountType = data.discountType ?? current.discountType;
    const discountValue = data.discountValue ?? current.discountValue;
    assertDiscount(discountType, discountValue);

    let validUntil = current.validUntil;
    if (data.validUntil !== undefined) {
      validUntil = parseCouponExpiry(data.validUntil);
      assertExpiryNotPast(validUntil);
    }

    let usageLimit = current.usageLimit;
    if (data.usageLimit !== undefined) {
      usageLimit = data.usageLimit && data.usageLimit > 0 ? data.usageLimit : null;
      if (usageLimit !== null && usageLimit < current.usageCount) {
        throw new AppError(`Redemption limit cannot be lower than the ${current.usageCount} redemptions already made`, 400);
      }
    }

    const active = data.active ?? current.active;
    const showOnHomepage = data.showOnHomepage ?? current.showOnHomepage;
    if (data.showOnHomepage && getCouponStatus({ active, validUntil, usageLimit, usageCount: current.usageCount }) !== 'ACTIVE') {
      throw new AppError('Only an active, unexpired coupon can be shown on the homepage', 400);
    }
    if (data.showOnHomepage) {
      await prisma.coupon.updateMany({ where: { id: { not: id } }, data: { showOnHomepage: false } });
    }

    const updated = await prisma.coupon.update({
      where: { id },
      data: {
        code,
        discountType,
        discountValue,
        ...(data.minimumSpend !== undefined ? { minimumSpend: Math.max(0, data.minimumSpend || 0) } : {}),
        usageLimit,
        validUntil,
        active,
        showOnHomepage,
      },
    });
    return withStatus(updated);
  }

  async remove(id: string) {
    await prisma.coupon.delete({ where: { id } });
  }

  async calculate(codeInput: string, subtotal: number) {
    const code = codeInput.trim().toUpperCase();
    const coupon = await prisma.coupon.findUnique({ where: { code } });
    if (!coupon || !coupon.active) throw new AppError('Invalid or inactive coupon code', 400);
    if (coupon.validUntil && coupon.validUntil < new Date()) throw new AppError('This coupon has expired', 400);
    if (coupon.usageLimit !== null && coupon.usageCount >= coupon.usageLimit) throw new AppError('This coupon usage limit has been reached', 400);
    if (subtotal < coupon.minimumSpend) throw new AppError(`Minimum order value is ₹${coupon.minimumSpend.toFixed(2)}`, 400);
    const raw = coupon.discountType === 'PERCENTAGE' ? subtotal * coupon.discountValue / 100 : coupon.discountValue;
    return { coupon, discountAmount: Number(Math.min(subtotal, raw).toFixed(2)) };
  }
}

export const couponService = new CouponService();

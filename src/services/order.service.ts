import { orderRepository } from '../repositories/order.repository';
import { cartRepository } from '../repositories/cart.repository';
import { productRepository } from '../repositories/product.repository';
import { CreateOrderInput, UpdateOrderStatusInput, OrderStatus } from '@formerbench/shared';
import { AppError } from '../utils/response';
import { couponService } from './coupon.service';
import { storeSettingsService } from './storeSettings.service';
import { orderEmailService } from './order-email.service';
import { getEffectivePrice } from '../utils/pricing';
import { prisma } from '../config/database';
import { env } from '../config/env';
import { syncCustomerPhone } from '../utils/customerPhone';

/** Payment methods customers can choose at checkout. Cash on Delivery is not offered (P2-141). */
const SUPPORTED_CHECKOUT_PAYMENT_METHODS: ReadonlyArray<CreateOrderInput['paymentMethod']> = ['RAZORPAY'];

export class OrderService {
  /** Business-abuse guards: open COD orders per customer and per-customer coupon reuse. */
  private async enforceOrderLimits(userId: string, input: CreateOrderInput) {
    if (input.paymentMethod === 'CASH_ON_DELIVERY' && env.MAX_OPEN_COD_ORDERS > 0) {
      const openCodOrders = await prisma.order.count({
        where: { userId, paymentMethod: 'CASH_ON_DELIVERY', orderStatus: { in: ['PENDING', 'PROCESSING'] } },
      });
      if (openCodOrders >= env.MAX_OPEN_COD_ORDERS) {
        throw new AppError(
          'You have too many open Cash on Delivery orders. Please wait for existing orders to be delivered, pay online, or contact support.',
          429
        );
      }
    }

    if (input.couponCode && env.COUPON_MAX_USES_PER_USER > 0) {
      const previousUses = await prisma.order.count({
        where: { userId, couponCode: input.couponCode.trim().toUpperCase(), couponRedeemed: true },
      });
      if (previousUses >= env.COUPON_MAX_USES_PER_USER) {
        throw new AppError('You have already used this coupon the maximum number of times.', 400);
      }
    }
  }

  async createOrder(userId: string, input: CreateOrderInput) {
    if (!SUPPORTED_CHECKOUT_PAYMENT_METHODS.includes(input.paymentMethod)) {
      throw new AppError('This payment method is not supported. Please pay online using Razorpay.', 400);
    }
    await this.enforceOrderLimits(userId, input);

    let orderItemsToCreate: {
      productId: string;
      title: string;
      price: number;
      quantity: number;
      variantId?: string;
      selectedAttributes?: { packSize?: string };
      imageUrl?: string | null;
    }[] = [];

    if (input.items && input.items.length > 0) {
      const uniqueProductIds = Array.from(new Set(input.items.map((item) => item.productId)));
      const loadedProducts = await Promise.all(
        uniqueProductIds.map((id) => productRepository.findById(id))
      );
      const productById = new Map(
        uniqueProductIds.map((id, idx) => [id, loadedProducts[idx]])
      );

      for (const item of input.items) {
        const product = productById.get(item.productId);
        if (!product) {
          throw new AppError(`Product not found: ${item.productId}`, 404);
        }

        const selectedAttrs = item.selectedAttributes || {};
        const packSize = selectedAttrs.packSize;
        const attrs = (product.attributes as Record<string, any>) || {};
        const variants: Array<{
          id?: string;
          variantId?: string;
          label?: string;
          packSize?: string;
          price?: number;
          sellingPrice?: number;
          mrp?: number;
          comparePrice?: number;
          stock?: number;
          sku?: string;
        }> = Array.isArray(attrs.variants) ? attrs.variants : [];

        const matchedVariant = variants.find((v) =>
          Boolean(item.variantId) && [v.id, v.variantId, v.sku].includes(item.variantId)
        ) || (packSize ? variants.find((v) => (v.label || v.packSize) === packSize) : null);

        // Products created before variant inventory was introduced may expose only
        // attributes.packSizes. They use the product's authoritative price/stock.
        // Reject a missing selection only when persisted variants actually exist.
        if (variants.length > 0 && (item.variantId || packSize) && !matchedVariant) {
          throw new AppError(`Selected variant is no longer available for "${product.title}".`, 400);
        }

        // Authoritative price & stock strictly from PostgreSQL
        const unitPrice = matchedVariant
          ? getEffectivePrice(
              matchedVariant.mrp ?? matchedVariant.comparePrice ?? matchedVariant.price,
              matchedVariant.sellingPrice ?? matchedVariant.price
            )
          : getEffectivePrice(product.price, product.discountPrice);
        const availableStock =
          matchedVariant && typeof matchedVariant.stock === 'number'
            ? matchedVariant.stock
            : product.stock;

        if (availableStock < item.quantity) {
          throw new AppError(
            `Insufficient stock for "${product.title}${packSize ? ` (${packSize})` : ''}". Only ${availableStock} available.`,
            400
          );
        }

        const itemTitle =
          packSize && !product.title.includes(packSize)
            ? `${product.title} (${packSize})`
            : product.title;

        orderItemsToCreate.push({
          productId: product.id,
          title: itemTitle,
          price: unitPrice,
          quantity: item.quantity,
          variantId: matchedVariant ? (matchedVariant.id || matchedVariant.variantId || matchedVariant.sku) : undefined,
          selectedAttributes: packSize ? { packSize } : undefined,
          imageUrl: product.images[0] || null,
        });
      }
    } else {
      // Pull from User's active Cart
      const cart = await cartRepository.findByUserId(userId);
      if (!cart || cart.items.length === 0) {
        throw new AppError('Your cart is empty. Please add items before checking out.', 400);
      }

      for (const item of cart.items) {
        const selectedAttrs = (item.selectedAttributes as Record<string, any>) || {};
        const packSize = selectedAttrs.packSize;
        const attrs = (item.product.attributes as Record<string, any>) || {};
        const variants: Array<{
          id?: string;
          variantId?: string;
          label?: string;
          packSize?: string;
          price?: number;
          sellingPrice?: number;
          mrp?: number;
          comparePrice?: number;
          stock?: number;
          sku?: string;
        }> = Array.isArray(attrs.variants) ? attrs.variants : [];

        const requestedVariantId = selectedAttrs.variantId || selectedAttrs.sku;
        const matchedVariant = variants.find((v) =>
          Boolean(requestedVariantId) && [v.id, v.variantId, v.sku].includes(requestedVariantId)
        ) || (packSize ? variants.find((v) => (v.label || v.packSize) === packSize) : null);

        if (variants.length > 0 && (requestedVariantId || packSize) && !matchedVariant) {
          throw new AppError(`Selected variant is no longer available for "${item.product.title}".`, 400);
        }

        // Authoritative price & stock strictly from PostgreSQL
        const unitPrice = matchedVariant
          ? getEffectivePrice(
              matchedVariant.mrp ?? matchedVariant.comparePrice ?? matchedVariant.price,
              matchedVariant.sellingPrice ?? matchedVariant.price
            )
          : getEffectivePrice(item.product.price, item.product.discountPrice);
        const availableStock =
          matchedVariant && typeof matchedVariant.stock === 'number'
            ? matchedVariant.stock
            : item.product.stock;

        if (availableStock < item.quantity) {
          throw new AppError(
            `Insufficient stock for "${item.product.title}${packSize ? ` (${packSize})` : ''}". Only ${availableStock} available.`,
            400
          );
        }

        const itemTitle =
          packSize && !item.product.title.includes(packSize)
            ? `${item.product.title} (${packSize})`
            : item.product.title;

        orderItemsToCreate.push({
          productId: item.productId,
          title: itemTitle,
          price: unitPrice,
          quantity: item.quantity,
          variantId: matchedVariant ? (matchedVariant.id || matchedVariant.variantId || matchedVariant.sku) : undefined,
          selectedAttributes: packSize ? { packSize } : undefined,
          imageUrl: item.product.images[0] || null,
        });
      }
    }

    // Calculate Prices Authoritatively on Backend
    const itemsPrice = Number(
      orderItemsToCreate.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
    );
    const shippingSettings = await storeSettingsService.get();
    const shippingPrice = itemsPrice >= shippingSettings.freeShippingThreshold ? 0 : shippingSettings.standardShippingFee;
    const taxPrice = 0; // Displayed product prices are GST-inclusive.
    const couponResult = input.couponCode
      ? await couponService.calculate(input.couponCode, itemsPrice)
      : null;
    const discountPrice = couponResult?.discountAmount || 0;
    const totalPrice = Number(Math.max(0, itemsPrice - discountPrice + shippingPrice + taxPrice).toFixed(2));

    const order = await orderRepository.create(userId, {
      shippingAddress: input.shippingAddress,
      paymentMethod: input.paymentMethod,
      items: orderItemsToCreate,
      itemsPrice,
      taxPrice,
      shippingPrice,
      totalPrice,
      discountPrice,
      couponCode: couponResult?.coupon.code,
    });

    await syncCustomerPhone(userId, input.shippingAddress?.phone);

    // Online-payment carts are cleared only after payment verification.
    if (input.paymentMethod !== 'RAZORPAY') {
      await cartRepository.clearCart(userId);
      void orderEmailService.notifyOrderConfirmed(order.id);
    }

    return order;
  }

  async getUserOrders(userId: string) {
    return orderRepository.findByUserId(userId);
  }

  async getOrderById(orderId: string, userId: string, userRole: string) {
    const order = await orderRepository.findById(orderId);
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (userRole !== 'ADMIN' && order.userId !== userId) {
      throw new AppError('Unauthorized access to this order', 403);
    }

    return order;
  }

  async getAllOrders(params: { page?: number; limit?: number; status?: OrderStatus }) {
    return orderRepository.findAll(params);
  }

  async updateOrderStatus(orderId: string, input: UpdateOrderStatusInput) {
    const order = await orderRepository.findById(orderId);
    if (!order) {
      throw new AppError('Order not found', 404);
    }

    if (order.paymentMethod === 'RAZORPAY' && input.paymentStatus === 'PAID') {
      throw new AppError('Razorpay orders can only be marked paid by verified payment processing', 400);
    }

    return orderRepository.updateStatus(orderId, input.orderStatus, input.paymentStatus);
  }
}

export const orderService = new OrderService();

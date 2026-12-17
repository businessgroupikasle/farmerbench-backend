import { prisma } from '../config/database';
import { BookingStatus, Prisma } from '@prisma/client';
import { ServiceBookingQueryParams } from '@formerbench/shared';

export interface ServiceBookingScope {
  serviceSlug?: string;
  /** Comma-separated list (or array) of service slugs to leave out. */
  excludeServiceSlugs?: string | string[];
}

const parseSlugList = (value?: string | string[]): string[] =>
  (Array.isArray(value) ? value : String(value || '').split(','))
    .map((slug) => slug.trim())
    .filter(Boolean);

export class ServiceBookingRepository {
  async create(data: {
    bookingReference: string;
    serviceSlug: string;
    serviceName: string;
    name: string;
    phone: string;
    email?: string | null;
    location: string;
    farmSize?: string | null;
    cropType?: string | null;
    preferredDate?: Date | null;
    message?: string | null;
    userId?: string | null;
  }) {
    return prisma.serviceBooking.create({
      data: {
        bookingReference: data.bookingReference,
        serviceSlug: data.serviceSlug,
        serviceName: data.serviceName,
        name: data.name,
        phone: data.phone,
        email: data.email || null,
        location: data.location,
        farmSize: data.farmSize || null,
        cropType: data.cropType || null,
        preferredDate: data.preferredDate || null,
        message: data.message || null,
        userId: data.userId || null,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });
  }

  /**
   * Scopes a query to one service module. `excludeServiceSlugs` lets the general
   * Service Bookings view leave out modules that have their own admin screens
   * (Crop Doctor, Crop Calendar) on the server, so pagination and counts match.
   */
  private buildScopeWhere(scope: ServiceBookingScope): Prisma.ServiceBookingWhereInput {
    const where: Prisma.ServiceBookingWhereInput = {};
    if (scope.serviceSlug && scope.serviceSlug !== 'all') {
      where.serviceSlug = scope.serviceSlug;
    } else {
      const excluded = parseSlugList(scope.excludeServiceSlugs);
      if (excluded.length > 0) where.serviceSlug = { notIn: excluded };
    }
    return where;
  }

  async findAll(params: ServiceBookingQueryParams & ServiceBookingScope) {
    const page = Number(params.page) > 0 ? Number(params.page) : 1;
    const limit = Number(params.limit) > 0 ? Number(params.limit) : 15;
    const skip = (page - 1) * limit;

    const where: Prisma.ServiceBookingWhereInput = this.buildScopeWhere(params);

    if (params.status && params.status !== 'ALL' && params.status !== 'all') {
      where.status = params.status as BookingStatus;
    }

    if (params.search && params.search.trim()) {
      const q = params.search.trim();
      where.OR = [
        { bookingReference: { contains: q, mode: 'insensitive' } },
        { name: { contains: q, mode: 'insensitive' } },
        { phone: { contains: q, mode: 'insensitive' } },
        { email: { contains: q, mode: 'insensitive' } },
        { location: { contains: q, mode: 'insensitive' } },
        { serviceName: { contains: q, mode: 'insensitive' } },
      ];
    }

    const orderBy: Prisma.ServiceBookingOrderByWithRelationInput = {
      createdAt: params.sortBy === 'oldest' ? 'asc' : 'desc',
    };

    const [bookings, total] = await Promise.all([
      prisma.serviceBooking.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
        },
        orderBy,
        skip,
        take: limit,
      }),
      prisma.serviceBooking.count({ where }),
    ]);

    return {
      bookings,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    };
  }

  async findById(id: string) {
    return prisma.serviceBooking.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });
  }

  async findByReference(bookingReference: string) {
    return prisma.serviceBooking.findUnique({
      where: { bookingReference },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });
  }

  async findByUserId(userId: string) {
    return prisma.serviceBooking.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });
  }

  async updateStatus(id: string, status: BookingStatus, adminNotes?: string | null) {
    return prisma.serviceBooking.update({
      where: { id },
      data: {
        status,
        adminNotes: adminNotes !== undefined ? adminNotes : undefined,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
          },
        },
      },
    });
  }

  async delete(id: string) {
    return prisma.serviceBooking.delete({
      where: { id },
    });
  }

  async getStats(scope: ServiceBookingScope = {}) {
    const scopeWhere = this.buildScopeWhere(scope);
    const withScope = (extra: Prisma.ServiceBookingWhereInput = {}): Prisma.ServiceBookingWhereInput => ({
      ...scopeWhere,
      ...extra,
    });
    const [
      totalBookings,
      newBookings,
      contactedBookings,
      inProgressBookings,
      completedBookings,
      cancelledBookings,
      recentBookings,
      allBookings,
    ] = await Promise.all([
      prisma.serviceBooking.count({ where: scopeWhere }),
      prisma.serviceBooking.count({ where: withScope({ status: 'NEW' }) }),
      prisma.serviceBooking.count({ where: withScope({ status: 'CONTACTED' }) }),
      prisma.serviceBooking.count({ where: withScope({ status: 'IN_PROGRESS' }) }),
      prisma.serviceBooking.count({ where: withScope({ status: 'COMPLETED' }) }),
      prisma.serviceBooking.count({ where: withScope({ status: 'CANCELLED' }) }),
      prisma.serviceBooking.findMany({
        where: scopeWhere,
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phone: true,
            },
          },
        },
      }),
      prisma.serviceBooking.findMany({
        where: scopeWhere,
        select: {
          serviceSlug: true,
          serviceName: true,
        },
      }),
    ]);

    // Service Breakdown aggregation
    const breakdownMap: Record<string, { serviceName: string; serviceSlug: string; count: number }> = {};
    for (const b of allBookings) {
      if (!breakdownMap[b.serviceSlug]) {
        breakdownMap[b.serviceSlug] = {
          serviceSlug: b.serviceSlug,
          serviceName: b.serviceName,
          count: 0,
        };
      }
      breakdownMap[b.serviceSlug].count += 1;
    }

    return {
      totalBookings,
      newBookings,
      contactedBookings,
      inProgressBookings,
      completedBookings,
      cancelledBookings,
      recentBookings,
      serviceBreakdown: Object.values(breakdownMap),
    };
  }

  async findRecentDuplicate(params: {
    userId: string;
    serviceSlug: string;
    phone: string;
    location: string;
    since: Date;
  }) {
    return prisma.serviceBooking.findFirst({
      where: {
        userId: params.userId,
        serviceSlug: params.serviceSlug,
        phone: params.phone,
        location: params.location,
        createdAt: { gte: params.since },
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}

export const serviceBookingRepository = new ServiceBookingRepository();

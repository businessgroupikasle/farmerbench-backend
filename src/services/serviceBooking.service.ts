import crypto from 'crypto';
import { serviceBookingRepository, ServiceBookingScope } from '../repositories/serviceBooking.repository';
import { CreateServiceBookingInput, UpdateServiceBookingStatusInput, ServiceBookingQueryInput } from '@formerbench/shared';
import { AppError } from '../utils/response';
import { emitBookingCreated, emitBookingUpdated } from '../socket';
import { syncCustomerPhone } from '../utils/customerPhone';

export class ServiceBookingService {
  private generateReferenceId(): string {
    const randomDigits = crypto.randomInt(100000, 1000000);
    return `FB-SB-${randomDigits}`;
  }

  async createBooking(input: CreateServiceBookingInput, userId: string) {
    const duplicateSince = new Date(Date.now() - 15_000);
    const duplicate = await serviceBookingRepository.findRecentDuplicate({
      userId,
      serviceSlug: input.serviceSlug,
      phone: input.phone,
      location: input.location,
      since: duplicateSince,
    });
    if (duplicate) {
      throw new AppError(
        `A similar service booking (${duplicate.bookingReference}) was just submitted. Please wait a moment before submitting again.`,
        409
      );
    }

    let bookingReference = this.generateReferenceId();

    // Ensure uniqueness of reference
    let existing = await serviceBookingRepository.findByReference(bookingReference);
    let attempts = 0;
    while (existing && attempts < 5) {
      bookingReference = this.generateReferenceId();
      existing = await serviceBookingRepository.findByReference(bookingReference);
      attempts++;
    }

    const preferredDate = input.preferredDate ? new Date(input.preferredDate) : null;

    const booking = await serviceBookingRepository.create({
      bookingReference,
      serviceSlug: input.serviceSlug,
      serviceName: input.serviceName,
      name: input.name,
      phone: input.phone,
      email: input.email || null,
      location: input.location,
      farmSize: input.farmSize || null,
      cropType: input.cropType || null,
      preferredDate: isNaN(preferredDate?.getTime() || NaN) ? null : preferredDate,
      message: input.message || null,
      userId,
    });

    await syncCustomerPhone(userId, input.phone);

    // Realtime notification for Admin Dashboard
    emitBookingCreated(booking);

    return booking;
  }

  async getMyBookings(userId: string) {
    return serviceBookingRepository.findByUserId(userId);
  }

  async trackByReference(reference: string, userId: string, userRole?: string) {
    const normalized = String(reference || '').trim().toUpperCase();
    if (!normalized) {
      throw new AppError('Please enter a valid service reference number.', 400);
    }

    const booking = await serviceBookingRepository.findByReference(normalized);
    if (!booking) {
      throw new AppError(`No service request found for reference "${normalized}".`, 404);
    }

    if (userRole !== 'ADMIN' && booking.userId !== userId) {
      throw new AppError('You do not have permission to view this service request.', 403);
    }

    // Strip any internal-only notes if prefixed with [INTERNAL: ...]
    const sanitizedNotes = booking.adminNotes
      ? booking.adminNotes
          .split('\n')
          .filter((line) => !/^\s*\[INTERNAL:/i.test(line))
          .join('\n')
          .trim() || null
      : null;

    return {
      ...booking,
      adminNotes: sanitizedNotes,
    };
  }
  async getAllBookings(query: ServiceBookingQueryInput & ServiceBookingScope) {
    return serviceBookingRepository.findAll(query);
  }

  async getBookingById(id: string, userRole?: string, userId?: string) {
    const booking = await serviceBookingRepository.findById(id);
    if (!booking) {
      throw new AppError('Service booking not found', 404);
    }

    if (userRole && userRole !== 'ADMIN' && booking.userId !== userId) {
      throw new AppError('Unauthorized access to this booking', 403);
    }

    return booking;
  }

  async updateBookingStatus(id: string, input: UpdateServiceBookingStatusInput) {
    const booking = await serviceBookingRepository.findById(id);
    if (!booking) {
      throw new AppError('Service booking not found', 404);
    }

    const updated = await serviceBookingRepository.updateStatus(id, input.status, input.adminNotes);

    // Realtime broadcast to keep all open admin screens in sync
    emitBookingUpdated(updated);

    return updated;
  }

  async deleteBooking(id: string) {
    const booking = await serviceBookingRepository.findById(id);
    if (!booking) {
      throw new AppError('Service booking not found', 404);
    }

    return serviceBookingRepository.delete(id);
  }

  async getBookingStats(scope: ServiceBookingScope = {}) {
    return serviceBookingRepository.getStats(scope);
  }
}

export const serviceBookingService = new ServiceBookingService();

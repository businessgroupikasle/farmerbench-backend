import { prisma } from '../config/database';

/**
 * Normalises an Indian mobile number to the "+91XXXXXXXXXX" format used for
 * customer profiles. Returns null when the value is not a valid Indian mobile.
 */
export const normalizeIndianMobile = (value?: string | null): string | null => {
  const cleaned = String(value ?? '').replace(/[\s()-]/g, '');
  const match = cleaned.match(/^(?:\+91|91|0)?([6-9]\d{9})$/);
  return match ? `+91${match[1]}` : null;
};

/**
 * P2-148: when a signed-in customer gives a phone number on a form (contact, bulk
 * enquiry, service booking, checkout), save it on their profile if the profile has
 * no phone yet, so the admin Customers directory shows it instead of "N/A".
 * A phone the customer already saved is never overwritten. Failures are logged and
 * never break the form submission itself.
 */
export const syncCustomerPhone = async (userId: string | undefined | null, phone?: string | null) => {
  if (!userId) return;
  const normalized = normalizeIndianMobile(phone);
  if (!normalized) return;

  try {
    await prisma.user.updateMany({
      where: { id: userId, OR: [{ phone: null }, { phone: '' }] },
      data: { phone: normalized },
    });
  } catch (error: any) {
    console.error('[customerPhone] Could not sync phone to customer profile:', error?.message || error);
  }
};

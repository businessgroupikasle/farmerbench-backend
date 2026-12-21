import { z } from 'zod';

const safeImageUrl = z
  .string()
  .trim()
  .min(1, 'Banner image is required')
  .refine(
    (val) => /^https?:\/\//i.test(val) || val.startsWith('/uploads/'),
    'Invalid image URL. Upload an image or provide a valid http(s) / /uploads/ URL'
  );

const optionalSafeImageUrl = z
  .string()
  .trim()
  .refine(
    (val) => val === '' || /^https?:\/\//i.test(val) || val.startsWith('/uploads/'),
    'Invalid mobile image URL'
  )
  .optional()
  .nullable();

const safeRedirectUrl = z
  .string()
  .trim()
  .refine(
    (val) => val === '' || val.startsWith('/') || /^https?:\/\//i.test(val),
    'Redirect URL must be an internal route (starting with /) or a valid http(s) URL'
  )
  .refine((val) => !/^javascript:/i.test(val) && !/^data:/i.test(val), 'Unsafe redirect URL')
  .optional()
  .nullable();

export const PromotionalRedirectTypeSchema = z.enum(['PRODUCT', 'CATEGORY', 'CUSTOM_URL', 'NONE']);

export const CreatePromotionalBannerSchema = z.object({
  bannerName: z.string().trim().min(1, 'Banner name is required').max(120, 'Banner name too long'),
  imageUrl: safeImageUrl,
  mobileImageUrl: optionalSafeImageUrl,
  redirectType: PromotionalRedirectTypeSchema.default('NONE'),
  redirectUrl: safeRedirectUrl,
  productId: z.string().uuid('Invalid product ID').optional().nullable().or(z.literal('')),
  categoryId: z.string().uuid('Invalid category ID').optional().nullable().or(z.literal('')),
  altText: z.string().trim().min(1, 'Alt text is required').max(200, 'Alt text too long'),
  displayOrder: z.coerce.number().int().min(1, 'Display order must be at least 1').default(1),
  isActive: z.boolean().default(true),
  startAt: z.string().trim().optional().nullable(),
  endAt: z.string().trim().optional().nullable(),
});

export const UpdatePromotionalBannerSchema = CreatePromotionalBannerSchema.partial();

export const ReorderPromotionalBannersSchema = z.object({
  ids: z.array(z.string().uuid()).min(1, 'At least one banner ID is required'),
});

export const UpdatePromotionalShowcaseSettingsSchema = z.object({
  isVisible: z.boolean().optional(),
  heading: z.string().trim().min(1, 'Heading is required').max(120).optional(),
  subtitle: z.string().trim().max(200).optional(),
  exploreAllText: z.string().trim().min(1, 'Button text is required').max(60).optional(),
  exploreAllUrl: safeRedirectUrl,
  autoSlideEnabled: z.boolean().optional(),
  autoSlideInterval: z.coerce.number().int().min(2000).max(30000).optional(),
});

export type CreatePromotionalBannerInput = z.infer<typeof CreatePromotionalBannerSchema>;
export type UpdatePromotionalBannerInput = z.infer<typeof UpdatePromotionalBannerSchema>;
export type UpdatePromotionalShowcaseSettingsInput = z.infer<typeof UpdatePromotionalShowcaseSettingsSchema>;

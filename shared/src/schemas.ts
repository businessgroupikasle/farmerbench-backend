import { z } from 'zod';

const IndianMobileSchema = z
  .string()
  .trim()
  .transform((value) => value.replace(/[\s()-]/g, ''))
  .refine(
    (value) => /^(?:\+91|91)?[6-9]\d{9}$/.test(value),
    'Enter a valid 10-digit Indian mobile number'
  )
  .transform((value) => {
    const nationalNumber = value.startsWith('+91')
      ? value.slice(3)
      : value.length === 12 && value.startsWith('91')
        ? value.slice(2)
        : value;
    return `+91${nationalNumber}`;
  });

// ============================================================================
// PASSWORD POLICY (applies only when a NEW password is set; login is unaffected)
// ============================================================================

export const MIN_PASSWORD_LENGTH = 8;

const COMMON_PASSWORDS = new Set([
  'password', 'password1', 'password123', 'passw0rd', '12345678', '123456789', '1234567890',
  '11111111', '00000000', '87654321', 'qwerty123', 'qwertyuiop', 'iloveyou', 'abc12345',
  'abcd1234', 'admin123', 'admin@123', 'welcome1', 'welcome123', 'letmein1', 'india123',
  'india@123', 'farmer123', 'agriera123', 'agriera@123', 'test1234', 'changeme',
]);

export const isCommonPassword = (value: string) => COMMON_PASSWORDS.has(value.trim().toLowerCase());

export const NewPasswordSchema = z
  .string()
  .min(MIN_PASSWORD_LENGTH, `Password must be at least ${MIN_PASSWORD_LENGTH} characters`)
  .max(128, 'Password must be at most 128 characters')
  .refine((value) => !isCommonPassword(value), 'This password is too common. Please choose a stronger one.');

/** Safe image/profile URL: absolute http(s) only (no javascript:, data:, etc.). */
const HttpUrlSchema = z
  .string()
  .url('Invalid URL')
  .refine((value) => /^https?:\/\//i.test(value), 'URL must start with http:// or https://');

// ============================================================================
// AUTH SCHEMAS
// ============================================================================

export const RegisterSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: IndianMobileSchema.optional().nullable(),
  location: z.string().optional().nullable(),
  crops: z.string().optional().nullable(),
});

export const LoginSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const RegisterOtpSchema = z.object({
  email: z.string().email('Invalid email address'),
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  phone: IndianMobileSchema.optional().nullable(),
  location: z.string().optional().nullable(),
  crops: z.string().optional().nullable(),
  password: z.string().min(6, 'Password must be at least 6 characters').optional(),
});

export const VerifyRegisterOtpSchema = z.object({
  email: z.string().email('Invalid email address'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

export const CompleteRegistrationSchema = z.object({
  registrationToken: z.string().min(1, 'Registration token is required'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: IndianMobileSchema,
  password: NewPasswordSchema,
  location: z.string().min(2, 'Location is required'),
  crops: z.string().optional().nullable(),
});

export const ResendOtpSchema = z.object({
  email: z.string().email('Invalid email address'),
  purpose: z.enum(['REGISTRATION', 'LOGIN', 'PASSWORD_RESET']).optional(),
});

export const LoginOtpSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const VerifyLoginOtpSchema = z.object({
  email: z.string().email('Invalid email address'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

export const UpdateProfileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').optional(),
  phone: IndianMobileSchema.optional().nullable(),
  location: z.string().optional().nullable(),
  crops: z.string().optional().nullable(),
  avatarUrl: HttpUrlSchema.optional().nullable(),
});

export const ChangePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: NewPasswordSchema,
});

export const ForgotPasswordSchema = z.object({
  email: z.string().email('Invalid email address'),
});

export const VerifyResetOtpSchema = z.object({
  email: z.string().email('Invalid email address'),
  otp: z.string().length(6, 'OTP must be 6 digits'),
});

export const ResetPasswordSchema = z
  .object({
    resetToken: z.string().min(1, 'Reset token is required'),
    newPassword: NewPasswordSchema,
    confirmPassword: z.string().optional(),
  })
  .refine((data) => !data.confirmPassword || data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ['confirmPassword'],
  });

export const ResendResetOtpSchema = z.object({
  email: z.string().email('Invalid email address'),
});

// ============================================================================
// ADMIN & SYSTEM SCHEMAS
// ============================================================================

export const CustomerQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().optional(),
  role: z.string().optional(),
  status: z.string().optional(),
  sortBy: z.string().optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
});

export const TestSmtpSchema = z.object({
  to: z.string().email('Invalid email address'),
});

// ============================================================================
// CATEGORY SCHEMAS
// ============================================================================

export const CreateCategorySchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  slug: z.string().min(2, 'Slug must be at least 2 characters'),
  description: z.string().optional(),
  imageUrl: z.string().refine(
    (value) => /^https?:\/\//i.test(value) || value.startsWith('/uploads/'),
    'Invalid image URL'
  ).optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().nonnegative().default(0),
});

export const UpdateCategorySchema = CreateCategorySchema.partial();

export const CreateSubcategorySchema = z.object({
  categoryId: z.string().uuid('Invalid category ID'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  slug: z.string().min(2, 'Slug must be at least 2 characters'),
  description: z.string().optional(),
  imageUrl: z.string().url('Invalid image URL').optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().nonnegative().default(0),
});

export const UpdateSubcategorySchema = CreateSubcategorySchema.partial();

export const HeroPageSchema = z.enum(['HOME', 'ABOUT', 'SERVICES', 'PRODUCTS']);
export const CreateHeroBannerSchema = z.object({
  page: HeroPageSchema,
  title: z.string().optional().default(''),
  highlightedText: z.string().optional().nullable(),
  eyebrow: z.string().optional().nullable(),
  description: z.string().optional().nullable(),
  desktopImage: z.string().min(1),
  mobileImage: z.string().optional().nullable(),
  imageAlt: z.string().optional().nullable(),
  primaryButtonText: z.string().optional().nullable(),
  primaryButtonLink: z.string().optional().nullable(),
  secondaryButtonText: z.string().optional().nullable(),
  secondaryButtonLink: z.string().optional().nullable(),
  textAlignment: z.enum(['left', 'center', 'right']).default('left'),
  overlayColor: z.string().default('#000000'),
  overlayOpacity: z.number().min(0).max(1).default(0.15),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().nonnegative().default(0),
  autoplayDuration: z.number().int().min(2000).max(30000).default(5000),
  startsAt: z.coerce.date().optional().nullable(),
  endsAt: z.coerce.date().optional().nullable(),
});
export const UpdateHeroBannerSchema = CreateHeroBannerSchema.partial();
export const ReorderHeroBannersSchema = z.object({ ids: z.array(z.string().uuid()).min(1).max(500) });

// ============================================================================
// PRODUCT SCHEMAS
// ============================================================================

export const CreateProductSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters'),
  slug: z.string().min(2, 'Slug must be at least 2 characters'),
  description: z.string().min(10, 'Description must be at least 10 characters'),
  price: z.number().positive('Price must be greater than 0'),
  discountPrice: z.number().positive('Discount price must be greater than 0').optional().nullable(),
  stock: z.number().int().nonnegative('Stock cannot be negative'),
  featured: z.boolean().default(false),
  images: z.array(z.string().refine(
    (value) => /^https?:\/\//i.test(value) || value.startsWith('/uploads/'),
    'Invalid image URL'
  )).max(50, 'A product can have at most 50 images').optional().nullable().default([]),
  attributes: z.record(z.any()).optional().nullable(),
  categoryId: z.string().uuid('Invalid category ID'),
  subcategoryId: z.string().uuid('Invalid subcategory ID').optional().nullable(),
});

export const UpdateProductSchema = CreateProductSchema.partial();

export const ProductQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(12),
  search: z.string().optional(),
  category: z.string().optional(),
  categoryId: z.string().uuid('Invalid category ID').optional(),
  subcategory: z.string().optional(),
  subcategoryId: z.string().uuid('Invalid subcategory ID').optional(),
  minPrice: z.coerce.number().positive().optional(),
  maxPrice: z.coerce.number().positive().optional(),
  minRating: z.coerce.number().min(0).max(5).optional(),
  sortBy: z.enum(['newest', 'price_asc', 'price_desc', 'rating', 'popular']).default('newest'),
  featured: z.preprocess((val) => (val === undefined || val === '' ? undefined : val === 'true' || val === true), z.boolean().optional()),
});

// ============================================================================
// CART SCHEMAS
// ============================================================================

export const AddToCartSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  quantity: z.number().int().positive('Quantity must be at least 1'),
  selectedAttributes: z.record(z.any()).optional().nullable(),
});

export const UpdateCartItemSchema = z.object({
  quantity: z.number().int().positive('Quantity must be at least 1'),
});

export const SyncCartSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().uuid(),
      quantity: z.number().int().positive(),
      selectedAttributes: z.record(z.any()).optional().nullable(),
    })
  ).max(200),
});

// ============================================================================
// SHIPPING ADDRESS & ORDER SCHEMAS
// ============================================================================

export const ShippingAddressSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  street: z.string().min(5, 'Street address is required'),
  city: z.string().min(2, 'City is required'),
  state: z.string().min(2, 'State is required'),
  postalCode: z.string().min(4, 'Postal code is required'),
  country: z.string().min(2, 'Country is required'),
  phone: IndianMobileSchema,
});

export const CreateOrderSchema = z.object({
  shippingAddress: ShippingAddressSchema,
  paymentMethod: z.enum(['RAZORPAY'], {
    errorMap: () => ({ message: 'Only Razorpay online payment is supported.' }),
  }),
  couponCode: z.string().trim().min(1).max(50).optional(),
  items: z.array(
    z.object({
      productId: z.string().uuid(),
      quantity: z.number().int().positive(),
      variantId: z.string().min(1).optional(),
      selectedAttributes: z.object({
        packSize: z.string().min(1).optional(),
      }).optional(),
    })
  ).max(200).optional(),
});

export const UpdateOrderStatusSchema = z.object({
  orderStatus: z.enum(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
  paymentStatus: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED']).optional(),
});

// ============================================================================
// PAYMENT SCHEMAS (RAZORPAY)
// ============================================================================

export const CreateRazorpayOrderSchema = z.object({
  orderId: z.string().uuid('Invalid order ID'),
});

export const VerifyRazorpayPaymentSchema = z.object({
  razorpay_order_id: z.string(),
  razorpay_payment_id: z.string(),
  razorpay_signature: z.string(),
  orderId: z.string().uuid('Invalid order ID'),
});

// ============================================================================
// REVIEW SCHEMAS
// ============================================================================

const ReviewRatingSchema = z.number().int().min(1, 'Rating must be between 1 and 5').max(5, 'Rating must be between 1 and 5');
const ReviewCommentSchema = z
  .string()
  .min(5, 'Review comment must be at least 5 characters')
  .max(5000, 'Review comment must be at most 5000 characters');

export const CreateReviewSchema = z.object({
  productId: z.string().uuid('Invalid product ID'),
  rating: ReviewRatingSchema,
  comment: ReviewCommentSchema,
});

/** Body for POST /products/:productId/reviews (product comes from the URL). */
export const CreateProductReviewBodySchema = z.object({
  productId: z.string().uuid('Invalid product ID').optional(),
  rating: ReviewRatingSchema,
  comment: ReviewCommentSchema,
});

export const UpdateReviewSchema = z
  .object({
    rating: ReviewRatingSchema.optional(),
    comment: ReviewCommentSchema.optional(),
  })
  .refine((data) => data.rating !== undefined || data.comment !== undefined, 'Nothing to update');

// ============================================================================
// SERVICE BOOKING SCHEMAS
// ============================================================================

export const CreateServiceBookingSchema = z.object({
  serviceSlug: z.string().min(2, 'Service identifier is required'),
  serviceName: z.string().min(2, 'Service name is required'),
  name: z.string().min(2, 'Name must be at least 2 characters'),
  phone: IndianMobileSchema,
  email: z
    .string()
    .email('Invalid email address')
    .optional()
    .nullable()
    .or(z.literal('')),
  location: z.string().min(2, 'Location is required'),
  farmSize: z.string().optional().nullable(),
  cropType: z.string().optional().nullable(),
  preferredDate: z.string().optional().nullable(),
  message: z.string().max(2000, 'Message cannot exceed 2000 characters').optional().nullable(),
});

export const UpdateServiceBookingStatusSchema = z.object({
  status: z.enum(['NEW', 'CONTACTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
  adminNotes: z.string().max(3000).optional().nullable(),
});

export const ServiceBookingQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(15),
  search: z.string().optional(),
  serviceSlug: z.string().optional(),
  status: z.string().optional(),
  sortBy: z.enum(['newest', 'oldest']).default('newest'),
});

// ============================================================================
// BLOG SCHEMAS
// ============================================================================

export const BlogStatusSchema = z.enum(['PUBLISHED', 'DRAFT', 'ARCHIVED']);

export const CreateBlogSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters'),
  slug: z.string().optional(),
  excerpt: z.string().optional(),
  content: z.string().min(1, 'Content is required'),
  featuredImage: z.string().url('Invalid image URL').optional(),
  author: z.string().optional(),
  authorAvatar: z.string().optional().nullable(),
  authorBio: z.string().optional().nullable(),
  category: z.string().min(1, 'Category is required'),
  tags: z.array(z.string().max(60)).max(50).optional(),
  status: BlogStatusSchema.default('PUBLISHED'),
  readingTime: z.string().optional(),
  metaTitle: z.string().optional().nullable(),
  metaDescription: z.string().optional().nullable(),
});

export const UpdateBlogSchema = CreateBlogSchema.partial();

export const BlogQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(12),
  search: z.string().optional(),
  category: z.string().optional(),
  tag: z.string().optional(),
  status: z.union([BlogStatusSchema, z.literal('ALL')]).optional(),
  sortBy: z.enum(['newest', 'popular', 'oldest']).default('newest'),
});

// ============================================================================
// TYPE INFERENCES
// ============================================================================

export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type RegisterOtpInput = z.infer<typeof RegisterOtpSchema>;
export type VerifyRegisterOtpInput = z.infer<typeof VerifyRegisterOtpSchema>;
export type CompleteRegistrationInput = z.infer<typeof CompleteRegistrationSchema>;
export type ResendOtpInput = z.infer<typeof ResendOtpSchema>;
export type LoginOtpInput = z.infer<typeof LoginOtpSchema>;
export type VerifyLoginOtpInput = z.infer<typeof VerifyLoginOtpSchema>;

export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>;
export type ForgotPasswordInput = z.infer<typeof ForgotPasswordSchema>;
export type VerifyResetOtpInput = z.infer<typeof VerifyResetOtpSchema>;
export type ResetPasswordInput = z.infer<typeof ResetPasswordSchema>;
export type ResendResetOtpInput = z.infer<typeof ResendResetOtpSchema>;

export type CustomerQueryInput = z.infer<typeof CustomerQuerySchema>;
export type TestSmtpInput = z.infer<typeof TestSmtpSchema>;

export type CreateCategoryInput = z.infer<typeof CreateCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof UpdateCategorySchema>;
export type CreateSubcategoryInput = z.infer<typeof CreateSubcategorySchema>;
export type UpdateSubcategoryInput = z.infer<typeof UpdateSubcategorySchema>;
export type CreateHeroBannerInput = z.infer<typeof CreateHeroBannerSchema>;
export type UpdateHeroBannerInput = z.infer<typeof UpdateHeroBannerSchema>;

// ============================================================================
// SHOP CATEGORIES SCHEMAS
// ============================================================================

const isSafeShopCategoryImageUrl = (val: string): boolean => {
  const trimmed = val.trim();
  if (!trimmed || trimmed.startsWith('blob:') || trimmed.startsWith('data:') || trimmed.startsWith('javascript:')) {
    return false;
  }
  if (trimmed.startsWith('/uploads/')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
};

const isSafeShopCategoryRedirectUrl = (val: string): boolean => {
  const trimmed = val.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

export const CreateShopCategorySchema = z.object({
  name: z.string().trim().min(1, 'Category name is required').max(80, 'Category name must be at most 80 characters'),
  imageUrl: z.string().trim().min(1, 'Category image is required').refine(isSafeShopCategoryImageUrl, {
    message: 'Category image must be an uploaded /uploads/ path or valid HTTP/HTTPS URL (no blob/data URLs).',
  }),
  redirectUrl: z.string().trim().min(1, 'Redirect URL is required').refine(isSafeShopCategoryRedirectUrl, {
    message: 'Redirect URL must be an internal route (e.g. /products?category=seeds) or a valid https:// URL.',
  }),
  displayOrder: z.number().int().min(0).max(9999).default(0),
  isActive: z.boolean().default(true),
});

export const UpdateShopCategorySchema = CreateShopCategorySchema.partial();

export const ReorderShopCategoriesSchema = z.object({
  ids: z.array(z.string().uuid('Invalid category ID')).min(1, 'At least one category ID is required'),
});

export type CreateShopCategoryInput = z.infer<typeof CreateShopCategorySchema>;
export type UpdateShopCategoryInput = z.infer<typeof UpdateShopCategorySchema>;

export type CreateProductInput = z.infer<typeof CreateProductSchema>;
export type UpdateProductInput = z.infer<typeof UpdateProductSchema>;
export type ProductQueryInput = z.infer<typeof ProductQuerySchema>;

export type AddToCartInput = z.infer<typeof AddToCartSchema>;
export type UpdateCartItemInput = z.infer<typeof UpdateCartItemSchema>;
export type SyncCartInput = z.infer<typeof SyncCartSchema>;

export type CreateOrderInput = z.infer<typeof CreateOrderSchema>;
export type UpdateOrderStatusInput = z.infer<typeof UpdateOrderStatusSchema>;

export type CreateRazorpayOrderInput = z.infer<typeof CreateRazorpayOrderSchema>;
export type VerifyRazorpayPaymentInput = z.infer<typeof VerifyRazorpayPaymentSchema>;

export type CreateReviewInput = z.infer<typeof CreateReviewSchema>;

export type CreateServiceBookingInput = z.infer<typeof CreateServiceBookingSchema>;
export type UpdateServiceBookingStatusInput = z.infer<typeof UpdateServiceBookingStatusSchema>;
export type ServiceBookingQueryInput = z.infer<typeof ServiceBookingQuerySchema>;

export type CreateBlogSchemaInput = z.infer<typeof CreateBlogSchema>;
export type UpdateBlogSchemaInput = z.infer<typeof UpdateBlogSchema>;
export type BlogQuerySchemaInput = z.infer<typeof BlogQuerySchema>;
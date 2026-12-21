-- CreateEnum
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'PromotionalRedirectType') THEN
        CREATE TYPE "PromotionalRedirectType" AS ENUM ('PRODUCT', 'CATEGORY', 'CUSTOM_URL', 'NONE');
    END IF;
END $$;

-- CreateTable
CREATE TABLE IF NOT EXISTS "promotional_banners" (
    "id" TEXT NOT NULL,
    "banner_name" TEXT NOT NULL,
    "image_url" TEXT NOT NULL,
    "mobile_image_url" TEXT,
    "redirect_type" "PromotionalRedirectType" NOT NULL DEFAULT 'NONE',
    "redirect_url" TEXT,
    "product_id" TEXT,
    "category_id" TEXT,
    "alt_text" TEXT NOT NULL,
    "display_order" INTEGER NOT NULL DEFAULT 1,
    "is_active" BOOLEAN NOT NULL DEFAULT true,
    "start_at" TIMESTAMP(3),
    "end_at" TIMESTAMP(3),
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "promotional_banners_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE IF NOT EXISTS "promotional_showcase_settings" (
    "id" TEXT NOT NULL DEFAULT 'default',
    "is_visible" BOOLEAN NOT NULL DEFAULT true,
    "heading" TEXT NOT NULL DEFAULT 'Discover AgriEra',
    "subtitle" TEXT NOT NULL DEFAULT 'Find your farm essentials',
    "explore_all_text" TEXT NOT NULL DEFAULT 'Explore All',
    "explore_all_url" TEXT NOT NULL DEFAULT '/products',
    "auto_slide_enabled" BOOLEAN NOT NULL DEFAULT true,
    "auto_slide_interval" INTEGER NOT NULL DEFAULT 5000,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "promotional_showcase_settings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX IF NOT EXISTS "promotional_banners_is_active_display_order_idx" ON "promotional_banners"("is_active", "display_order");
CREATE INDEX IF NOT EXISTS "promotional_banners_start_at_end_at_idx" ON "promotional_banners"("start_at", "end_at");

-- AddForeignKey
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'promotional_banners_product_id_fkey'
    ) THEN
        ALTER TABLE "promotional_banners"
        ADD CONSTRAINT "promotional_banners_product_id_fkey"
        FOREIGN KEY ("product_id") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;

    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'promotional_banners_category_id_fkey'
    ) THEN
        ALTER TABLE "promotional_banners"
        ADD CONSTRAINT "promotional_banners_category_id_fkey"
        FOREIGN KEY ("category_id") REFERENCES "Category"("id") ON DELETE SET NULL ON UPDATE CASCADE;
    END IF;
END $$;

-- Seed default settings row if absent
INSERT INTO "promotional_showcase_settings" ("id")
VALUES ('default')
ON CONFLICT ("id") DO NOTHING;

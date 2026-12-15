-- P2-137: dedicated storage for bulk enquiries (previously stored as JSON inside "Contact").

-- CreateEnum
CREATE TYPE "BulkEnquiryStatus" AS ENUM ('NEW', 'CONTACTED', 'QUOTED', 'CLOSED', 'CANCELLED');

-- CreateTable
CREATE TABLE "BulkEnquiry" (
    "id" TEXT NOT NULL,
    "reference" TEXT NOT NULL,
    "productId" TEXT,
    "productTitle" TEXT NOT NULL,
    "productSlug" TEXT,
    "sku" TEXT,
    "packSize" TEXT,
    "quantity" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "location" TEXT NOT NULL,
    "notes" TEXT,
    "status" "BulkEnquiryStatus" NOT NULL DEFAULT 'NEW',
    "adminNotes" TEXT,
    "userId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "BulkEnquiry_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BulkEnquiry_reference_key" ON "BulkEnquiry"("reference");

-- CreateIndex
CREATE INDEX "BulkEnquiry_status_idx" ON "BulkEnquiry"("status");

-- CreateIndex
CREATE INDEX "BulkEnquiry_createdAt_idx" ON "BulkEnquiry"("createdAt");

-- CreateIndex
CREATE INDEX "BulkEnquiry_productId_idx" ON "BulkEnquiry"("productId");

-- CreateIndex
CREATE INDEX "BulkEnquiry_userId_idx" ON "BulkEnquiry"("userId");

-- AddForeignKey
ALTER TABLE "BulkEnquiry" ADD CONSTRAINT "BulkEnquiry_productId_fkey" FOREIGN KEY ("productId") REFERENCES "Product"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BulkEnquiry" ADD CONSTRAINT "BulkEnquiry_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Parses JSON without failing: "Contact" is filled from a public form, so one malformed row
-- must not abort the whole migration. Session-scoped (pg_temp), nothing is left behind.
CREATE FUNCTION pg_temp.try_jsonb(value TEXT) RETURNS JSONB AS $$
BEGIN
    RETURN value::JSONB;
EXCEPTION WHEN OTHERS THEN
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Carry over bulk enquiries that were saved as JSON messages in "Contact". Rows that cannot be
-- parsed are skipped here and stay untouched in "Contact".
INSERT INTO "BulkEnquiry" (
    "id", "reference", "productId", "productTitle", "productSlug", "sku", "packSize", "quantity",
    "name", "phone", "email", "location", "notes", "status", "createdAt", "updatedAt"
)
SELECT
    legacy."id",
    'FB-BQ-' || UPPER(SUBSTRING(MD5(legacy."id") FROM 1 FOR 8)),
    product."id",
    COALESCE(NULLIF(legacy.details ->> 'productTitle', ''), legacy."subject"),
    NULLIF(legacy.details ->> 'productSlug', ''),
    NULLIF(legacy.details ->> 'sku', ''),
    NULLIF(legacy.details ->> 'packSize', ''),
    CASE WHEN (legacy.details ->> 'requiredQuantity') ~ '^[0-9]{1,9}$'
         THEN (legacy.details ->> 'requiredQuantity')::INTEGER ELSE 0 END,
    legacy."name",
    legacy."phone",
    CASE WHEN legacy."email" LIKE '%@bulk.agriera.in' THEN NULL ELSE legacy."email" END,
    COALESCE(NULLIF(legacy.details ->> 'location', ''), '-'),
    NULLIF(legacy.details ->> 'notes', ''),
    'NEW',
    legacy."createdAt",
    legacy."updatedAt"
FROM (
    SELECT c.*, pg_temp.try_jsonb(c."message") AS details
    FROM "Contact" c
    WHERE c."message" LIKE '{"type":"BULK_ORDER"%'
) legacy
LEFT JOIN "Product" product ON product."id" = legacy.details ->> 'productId'
WHERE legacy.details IS NOT NULL
ON CONFLICT DO NOTHING;

-- P2-134 / P2-146: product rating and review count must come only from real customer reviews.
UPDATE "Product" p
SET "rating" = COALESCE(r.avg_rating, 0),
    "numReviews" = COALESCE(r.review_count, 0)
FROM (
    SELECT p2."id",
           ROUND(AVG(rv."rating")::NUMERIC, 1)::DOUBLE PRECISION AS avg_rating,
           COUNT(rv."id")::INTEGER AS review_count
    FROM "Product" p2
    LEFT JOIN "Review" rv ON rv."productId" = p2."id"
    GROUP BY p2."id"
) r
WHERE r."id" = p."id";

-- P2-149: remove the stock placeholder photo the seed script gave the Super Admin, so the
-- admin panel shows the user's own photo or their initials instead of an unrelated image.
UPDATE "User"
SET "avatarUrl" = NULL
WHERE "avatarUrl" LIKE 'https://images.unsplash.com/photo-1534528741775-53994a69daeb%';

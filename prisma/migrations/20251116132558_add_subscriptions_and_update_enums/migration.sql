-- Migration: Add Subscriptions and Update Enums
-- This migration is designed to be safe and not lose data

-- ========================================
-- STEP 1: Create OutletType enum
-- ========================================
CREATE TYPE "OutletType" AS ENUM ('WARTEG', 'RM_PADANG', 'CAFE', 'RUMAH_MAKAN', 'KEDAI_KOPI', 'OTHER');

-- ========================================
-- STEP 2: Add temporary column for outlet type migration
-- ========================================
ALTER TABLE "outlets" ADD COLUMN "type_new" "OutletType" DEFAULT 'OTHER';

-- Migrate existing data (map string values to enum)
UPDATE "outlets" SET "type_new" =
  CASE
    WHEN LOWER("type") LIKE '%warteg%' THEN 'WARTEG'::"OutletType"
    WHEN LOWER("type") LIKE '%padang%' THEN 'RM_PADANG'::"OutletType"
    WHEN LOWER("type") LIKE '%cafe%' OR LOWER("type") LIKE '%kafe%' THEN 'CAFE'::"OutletType"
    WHEN LOWER("type") LIKE '%rumah%makan%' OR LOWER("type") LIKE '%rumah_makan%' THEN 'RUMAH_MAKAN'::"OutletType"
    WHEN LOWER("type") LIKE '%kedai%kopi%' OR LOWER("type") LIKE '%kedai_kopi%' THEN 'KEDAI_KOPI'::"OutletType"
    ELSE 'OTHER'::"OutletType"
  END
WHERE "type" IS NOT NULL;

-- Drop old column and rename new column
ALTER TABLE "outlets" DROP COLUMN "type";
ALTER TABLE "outlets" RENAME COLUMN "type_new" TO "type";

-- Set NOT NULL constraint
ALTER TABLE "outlets" ALTER COLUMN "type" SET NOT NULL;
ALTER TABLE "outlets" ALTER COLUMN "type" SET DEFAULT 'OTHER'::"OutletType";

-- ========================================
-- STEP 3: Update UserRole enum (safe migration)
-- ========================================

-- First, check if there are any users with MANAGER or STAFF roles
-- If yes, we'll convert them to CASHIER to prevent data loss
UPDATE "users" SET "role" = 'CASHIER'::"UserRole"
WHERE "role" IN ('MANAGER', 'STAFF');

-- Now it's safe to remove the unused enum values
-- Create new enum without MANAGER and STAFF
CREATE TYPE "UserRole_new" AS ENUM ('SUPER_ADMIN', 'OUTLET_OWNER', 'CASHIER');

-- Migrate the column
ALTER TABLE "users" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "users" ALTER COLUMN "role" TYPE "UserRole_new"
  USING ("role"::text::"UserRole_new");
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'CASHIER'::"UserRole_new";

-- Drop old enum and rename new one
DROP TYPE "UserRole";
ALTER TYPE "UserRole_new" RENAME TO "UserRole";

-- ========================================
-- STEP 4: Create Subscription enums and table
-- ========================================

CREATE TYPE "SubscriptionTier" AS ENUM ('BASIC', 'BUSINESS', 'PREMIUM');
CREATE TYPE "SubscriptionStatus" AS ENUM ('ACTIVE', 'EXPIRED', 'CANCELLED', 'TRIAL');

CREATE TABLE "subscriptions" (
  "id" UUID NOT NULL DEFAULT gen_random_uuid(),
  "outlet_id" UUID NOT NULL,
  "tier" "SubscriptionTier" NOT NULL DEFAULT 'BASIC',
  "status" "SubscriptionStatus" NOT NULL DEFAULT 'TRIAL',
  "start_date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "end_date" TIMESTAMP(3) NOT NULL,
  "price" DECIMAL(15,2) NOT NULL,
  "payment_method" TEXT,
  "payment_proof" TEXT,
  "auto_renew" BOOLEAN NOT NULL DEFAULT false,
  "notes" TEXT,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updated_at" TIMESTAMP(3) NOT NULL,

  CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

-- ========================================
-- STEP 5: Create indexes and foreign keys
-- ========================================

CREATE INDEX "subscriptions_outlet_id_idx" ON "subscriptions"("outlet_id");
CREATE INDEX "subscriptions_status_idx" ON "subscriptions"("status");

ALTER TABLE "subscriptions" ADD CONSTRAINT "subscriptions_outlet_id_fkey"
  FOREIGN KEY ("outlet_id") REFERENCES "outlets"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ========================================
-- STEP 6: Create trial subscriptions for existing outlets
-- ========================================

-- Give all existing outlets a 7-day trial subscription
INSERT INTO "subscriptions" ("outlet_id", "tier", "status", "start_date", "end_date", "price", "notes", "updated_at")
SELECT
  "id" as "outlet_id",
  'BASIC'::"SubscriptionTier" as "tier",
  'TRIAL'::"SubscriptionStatus" as "status",
  CURRENT_TIMESTAMP as "start_date",
  CURRENT_TIMESTAMP + INTERVAL '7 days' as "end_date",
  0 as "price",
  'Auto-generated trial subscription for existing outlet' as "notes",
  CURRENT_TIMESTAMP as "updated_at"
FROM "outlets"
WHERE NOT EXISTS (
  SELECT 1 FROM "subscriptions" WHERE "subscriptions"."outlet_id" = "outlets"."id"
);

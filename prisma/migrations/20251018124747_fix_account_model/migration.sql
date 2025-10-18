-- First, add the column as nullable
ALTER TABLE "Account" ADD COLUMN "id" TEXT;

-- Generate UUIDs for existing rows
UPDATE "Account" SET "id" = gen_random_uuid()::text WHERE "id" IS NULL;

-- Make it required and primary key
ALTER TABLE "Account" ALTER COLUMN "id" SET NOT NULL;
ALTER TABLE "Account" ADD PRIMARY KEY ("id");

-- Drop the old composite primary key
ALTER TABLE "Account" DROP CONSTRAINT IF EXISTS "Account_pkey";

-- Add the unique constraint
ALTER TABLE "Account" ADD CONSTRAINT "Account_provider_providerAccountId_key" UNIQUE("provider", "providerAccountId");
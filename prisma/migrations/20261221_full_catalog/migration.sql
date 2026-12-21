-- Add homepage ordering without changing existing vehicle records.
ALTER TABLE "Vehicle"
ADD COLUMN "featuredOrder" INTEGER;

-- Existing currency values are preserved; future missing currencies remain NULL.
ALTER TABLE "Vehicle"
ALTER COLUMN "currency" DROP DEFAULT,
ALTER COLUMN "currency" DROP NOT NULL;

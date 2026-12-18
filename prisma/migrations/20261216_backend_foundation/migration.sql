-- Extend existing lead statuses without replacing the legacy InquiryStatus type.
ALTER TYPE "InquiryStatus" ADD VALUE IF NOT EXISTS 'CONTACTED';
ALTER TYPE "InquiryStatus" ADD VALUE IF NOT EXISTS 'NEGOTIATING';
ALTER TYPE "InquiryStatus" ADD VALUE IF NOT EXISTS 'COMPLETED';

CREATE TYPE "TestDriveStatus" AS ENUM ('PENDING', 'CONFIRMED', 'RESCHEDULED', 'REJECTED', 'COMPLETED');

ALTER TABLE "SiteSettings"
    ADD COLUMN "facebookUrl" TEXT,
    ADD COLUMN "instagramUrl" TEXT,
    ADD COLUMN "availableLanguages" TEXT[] NOT NULL DEFAULT ARRAY['sq', 'en']::TEXT[];

ALTER TABLE "Vehicle"
    ADD COLUMN "bodyType" TEXT,
    ADD COLUMN "exteriorColor" TEXT,
    ADD COLUMN "interiorColor" TEXT,
    ADD COLUMN "currency" CHAR(3) NOT NULL DEFAULT 'EUR',
    ADD COLUMN "published" BOOLEAN NOT NULL DEFAULT false;

UPDATE "Vehicle"
SET "published" = NOT "archived";

ALTER TABLE "Inquiry"
    ADD COLUMN "vehicleId" TEXT,
    ADD COLUMN "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

UPDATE "Inquiry" AS lead
SET "vehicleId" = vehicle."id"
FROM "Vehicle" AS vehicle
WHERE lead."vehicleSlug" = vehicle."slug";

CREATE TABLE "LeadNote" (
    "id" TEXT NOT NULL,
    "leadId" TEXT NOT NULL,
    "authorId" TEXT,
    "note" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LeadNote_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "VehicleImage" (
    "id" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "file" TEXT NOT NULL,
    "webp" TEXT NOT NULL,
    "avif" TEXT NOT NULL,
    "variants" JSONB NOT NULL,
    "width" INTEGER NOT NULL,
    "height" INTEGER NOT NULL,
    "alt" TEXT NOT NULL,
    "sourcePhotoUrl" TEXT,
    "position" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "VehicleImage_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "VehicleFeature" (
    "id" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "position" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "VehicleFeature_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "VehicleTranslation" (
    "id" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "locale" VARCHAR(5) NOT NULL,
    "description" TEXT NOT NULL,
    "sourceCaption" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "VehicleTranslation_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "TestDrive" (
    "id" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "customerName" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "email" TEXT,
    "scheduledAt" TIMESTAMP(3) NOT NULL,
    "message" TEXT,
    "status" "TestDriveStatus" NOT NULL DEFAULT 'PENDING',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "TestDrive_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Favorite" (
    "id" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "visitorHash" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Favorite_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "HomepageContent" (
    "id" TEXT NOT NULL,
    "locale" VARCHAR(5) NOT NULL,
    "heroEyebrow" TEXT,
    "heroTitle" TEXT,
    "heroDescription" TEXT,
    "heroImageUrl" TEXT,
    "aboutTitle" TEXT,
    "aboutDescription" TEXT,
    "promoTitle" TEXT,
    "promoDescription" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "HomepageContent_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "VehicleView" (
    "id" TEXT NOT NULL,
    "vehicleId" TEXT NOT NULL,
    "visitorHash" TEXT,
    "viewedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "VehicleView_pkey" PRIMARY KEY ("id")
);

INSERT INTO "VehicleImage" (
    "id", "vehicleId", "file", "webp", "avif", "variants",
    "width", "height", "alt", "sourcePhotoUrl", "position"
)
SELECT
    md5(vehicle."id" || ':image:' || image.ordinality::TEXT),
    vehicle."id",
    image.data->>'file',
    image.data->>'webp',
    image.data->>'avif',
    COALESCE(image.data->'variants', '[]'::JSONB),
    (image.data->>'width')::INTEGER,
    (image.data->>'height')::INTEGER,
    COALESCE(image.data->>'alt', ''),
    NULLIF(image.data->>'sourcePhotoUrl', ''),
    (image.ordinality - 1)::INTEGER
FROM "Vehicle" AS vehicle
CROSS JOIN LATERAL jsonb_array_elements(vehicle."images"::JSONB) WITH ORDINALITY AS image(data, ordinality);

INSERT INTO "VehicleFeature" ("id", "vehicleId", "name", "position")
SELECT
    md5(vehicle."id" || ':feature:' || feature.ordinality::TEXT),
    vehicle."id",
    feature.name,
    (feature.ordinality - 1)::INTEGER
FROM "Vehicle" AS vehicle
CROSS JOIN LATERAL unnest(COALESCE(vehicle."equipment", ARRAY[]::TEXT[])) WITH ORDINALITY AS feature(name, ordinality);

INSERT INTO "VehicleTranslation" (
    "id", "vehicleId", "locale", "description", "sourceCaption", "createdAt", "updatedAt"
)
SELECT
    md5(vehicle."id" || ':translation:sq'),
    vehicle."id",
    'sq',
    vehicle."description",
    vehicle."sourceCaption",
    CURRENT_TIMESTAMP,
    CURRENT_TIMESTAMP
FROM "Vehicle" AS vehicle;

CREATE UNIQUE INDEX "VehicleImage_vehicleId_position_key" ON "VehicleImage"("vehicleId", "position");
CREATE INDEX "VehicleImage_vehicleId_idx" ON "VehicleImage"("vehicleId");
CREATE UNIQUE INDEX "VehicleFeature_vehicleId_position_key" ON "VehicleFeature"("vehicleId", "position");
CREATE INDEX "VehicleFeature_vehicleId_idx" ON "VehicleFeature"("vehicleId");
CREATE UNIQUE INDEX "VehicleTranslation_vehicleId_locale_key" ON "VehicleTranslation"("vehicleId", "locale");
CREATE INDEX "VehicleTranslation_locale_idx" ON "VehicleTranslation"("locale");
CREATE INDEX "Inquiry_vehicleId_idx" ON "Inquiry"("vehicleId");
CREATE INDEX "LeadNote_leadId_createdAt_idx" ON "LeadNote"("leadId", "createdAt");
CREATE UNIQUE INDEX "Favorite_visitorHash_vehicleId_key" ON "Favorite"("visitorHash", "vehicleId");
CREATE INDEX "Favorite_vehicleId_idx" ON "Favorite"("vehicleId");
CREATE UNIQUE INDEX "HomepageContent_locale_key" ON "HomepageContent"("locale");
CREATE INDEX "TestDrive_status_scheduledAt_idx" ON "TestDrive"("status", "scheduledAt");
CREATE INDEX "TestDrive_vehicleId_scheduledAt_idx" ON "TestDrive"("vehicleId", "scheduledAt");
CREATE INDEX "VehicleView_vehicleId_viewedAt_idx" ON "VehicleView"("vehicleId", "viewedAt");
CREATE INDEX "VehicleView_viewedAt_idx" ON "VehicleView"("viewedAt");

ALTER TABLE "Inquiry"
    ADD CONSTRAINT "Inquiry_vehicleId_fkey"
    FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "LeadNote"
    ADD CONSTRAINT "LeadNote_leadId_fkey"
    FOREIGN KEY ("leadId") REFERENCES "Inquiry"("id")
    ON DELETE CASCADE ON UPDATE CASCADE,
    ADD CONSTRAINT "LeadNote_authorId_fkey"
    FOREIGN KEY ("authorId") REFERENCES "User"("id")
    ON DELETE SET NULL ON UPDATE CASCADE;

ALTER TABLE "VehicleImage"
    ADD CONSTRAINT "VehicleImage_vehicleId_fkey"
    FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "VehicleFeature"
    ADD CONSTRAINT "VehicleFeature_vehicleId_fkey"
    FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "VehicleTranslation"
    ADD CONSTRAINT "VehicleTranslation_vehicleId_fkey"
    FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "TestDrive"
    ADD CONSTRAINT "TestDrive_vehicleId_fkey"
    FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id")
    ON DELETE RESTRICT ON UPDATE CASCADE;

ALTER TABLE "Favorite"
    ADD CONSTRAINT "Favorite_vehicleId_fkey"
    FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "VehicleView"
    ADD CONSTRAINT "VehicleView_vehicleId_fkey"
    FOREIGN KEY ("vehicleId") REFERENCES "Vehicle"("id")
    ON DELETE CASCADE ON UPDATE CASCADE;

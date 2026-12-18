-- Additive only: overrides for the page copy that ships in lib/i18n.ts.
-- No existing table, column or row is touched; a missing row means the code default is used.
CREATE TABLE "PageCopy" (
    "id" TEXT NOT NULL,
    "page" TEXT NOT NULL,
    "locale" VARCHAR(5) NOT NULL,
    "key" TEXT NOT NULL,
    "value" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PageCopy_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "PageCopy_page_locale_key_key" ON "PageCopy"("page", "locale", "key");

CREATE INDEX "PageCopy_locale_idx" ON "PageCopy"("locale");

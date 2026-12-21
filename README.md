# Auto Salloni VALI

Next.js dealership website with a PostgreSQL-backed public inventory and protected staff administration.

## Local setup

Use Node.js 20.19 or newer (Node.js 22 is recommended) for Prisma 7.

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set a pooled PostgreSQL `DATABASE_URL`, a direct migration URL (`DATABASE_URL_UNPOOLED` or `DIRECT_URL`), a random `NEXTAUTH_SECRET` of at least 32 characters, and the initial admin email/password. Use `sslmode=verify-full` in Neon URLs to explicitly verify the server certificate and hostname.
3. Configure an S3-compatible bucket and HTTPS public base URL for uploaded vehicle images.
4. The active migration path, `prisma/migrations_clean`, is a fresh baseline
   generated from the current Prisma schema. Historical migrations remain
   unchanged in `prisma/migrations` and are not applied by `npm run db:migrate`.
5. Start the website with `npm run dev`. The staff sign-in is at `/admin/login`.

The seed reads and validates all 168 vehicles and their local image references.
It creates missing rows only, preserving every existing vehicle row without
updating or deleting it. New non-archived vehicles are published, archived
records remain unpublished, prices stay hidden, and homepage featuring starts
empty. The seed does not run as part of build or development. Do not run it
against production until the migration chain and target branch are approved.

Set `INVENTORY_SOURCE=file` to preview the full source inventory locally without
connecting to PostgreSQL. All 168 records remain available to the admin after
the database has been safely initialized. The homepage selection is separate
from publication and is managed at `/admin/featured`; contact details, social
links and language visibility are managed at `/admin/settings`.

Run the local inventory-source and image checks with `npm test`.

## Production configuration

Set `NEXT_PUBLIC_SITE_URL`, `DATABASE_URL`, a direct migration URL (`DATABASE_URL_UNPOOLED` or `DIRECT_URL`), `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, and the `S3_*` variables in the deployment environment. Do not commit `.env.local`. Production serves inventory from PostgreSQL; file-backed inventory is a development/demo mode only.

The application connects through `DATABASE_URL`. Prisma migrations use `DATABASE_URL_UNPOOLED` first, then `DIRECT_URL`, and fall back to `DATABASE_URL`. The original historical chain in `prisma/migrations` is not safe to apply: same-date migrations have a dependency-order problem and a historical migration creates then drops `TestDrive`. The active fresh baseline excludes TestDrive and is derived from the current schema. Before using it on a non-empty database, inspect and reconcile existing objects and data; the seed creates missing records only.

The S3 bucket should allow public reads through the configured CDN/base URL while limiting write access to the server credentials. Uploads accept JPG, PNG, and WebP files up to 12 MB; the server creates optimized JPEG, WebP, AVIF, and 640-pixel variants.

Inquiry submissions and admin logins use client-address-based rate limits. The deployment must have a trusted reverse proxy set and sanitize at least one of `cf-connecting-ip`, `x-real-ip`, or `x-forwarded-for`; ensure the application cannot be reached directly with spoofed headers. Rate-limit records store SHA-256-derived keys rather than raw IP addresses. Records older than 24 hours are pruned during later rate-limited requests.

## Languages

The public site defaults to Albanian at `/` and is available in English under `/en`. Vehicle descriptions and equipment remain in the language supplied by the dealership; interface labels and navigation are localized.

## Content checks before launch

- Confirm each vehicle's current availability with the dealership. Imported listings are marked unverified until staff checks them.
- Confirm the dealership's rights to reuse the Facebook photographs; this is recorded in [the image source notes](./public/images/SOURCES.md).
- Replace the example site URL with the real canonical domain before deployment.

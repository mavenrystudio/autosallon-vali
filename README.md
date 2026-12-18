# Auto Salloni VALI

Next.js dealership website with a PostgreSQL-backed public inventory and protected staff administration.

## Local setup

Use Node.js 20.19 or newer (Node.js 22 is recommended) for Prisma 7.

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set a PostgreSQL database URL, a direct migration URL, a random `NEXTAUTH_SECRET` of at least 32 characters, and the initial admin email/password.
3. Configure an S3-compatible bucket and HTTPS public base URL for uploaded vehicle images.
4. Apply the schema and seed initial data:

   ```sh
   npm run db:migrate
   npm run db:seed
   ```

5. Start the website with `npm run dev`. The staff sign-in is at `/admin/login`.

The seed creates an administrator using a bcrypt password hash and imports the researched inventory only when records do not already exist. Re-running it will not overwrite vehicle edits or reset an existing admin password.

## Production configuration

Set `NEXT_PUBLIC_SITE_URL`, `DATABASE_URL`, `DIRECT_URL`, `NEXTAUTH_URL`, `NEXTAUTH_SECRET`, and the `S3_*` variables in the deployment environment. Do not commit `.env.local`. Production serves inventory from PostgreSQL; file-backed inventory is a development/demo fallback only.

The application connects through `DATABASE_URL`; Prisma migrations use `DIRECT_URL` when configured and otherwise use `DATABASE_URL`.

The S3 bucket should allow public reads through the configured CDN/base URL while limiting write access to the server credentials. Uploads accept JPG, PNG, and WebP files up to 12 MB; the server creates optimized JPEG, WebP, AVIF, and 640-pixel variants.

Inquiry submissions and admin logins use client-address-based rate limits. The deployment must have a trusted reverse proxy set and sanitize at least one of `cf-connecting-ip`, `x-real-ip`, or `x-forwarded-for`; ensure the application cannot be reached directly with spoofed headers. Rate-limit records store SHA-256-derived keys rather than raw IP addresses. Records older than 24 hours are pruned during later rate-limited requests.

## Languages

The public site defaults to Albanian at `/` and is available in English under `/en`. Vehicle descriptions and equipment remain in the language supplied by the dealership; interface labels and navigation are localized.

## Content checks before launch

- Confirm each vehicle's current availability with the dealership. Imported listings are marked unverified until staff checks them.
- Confirm the dealership's rights to reuse the Facebook photographs; this is recorded in [the image source notes](./public/images/SOURCES.md).
- Replace the example site URL with the real canonical domain before deployment.

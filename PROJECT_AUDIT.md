# Auto Salloni VALI — Phase 0 Project Audit

**Audit date:** 2026-12-16  
**Scope:** Phase 0 audit, local credential rotation, additive backend foundation, lead management, and removal of the test-drive feature at the user's request.

## 1. Current architecture

- **Web:** Next.js 16 App Router, React 19, TypeScript, Tailwind CSS 4, Framer Motion.
- **Public routes:** Albanian homepage, vehicle catalogue, vehicle details, sitemap and robots metadata.
- **Administration:** Separate `/admin` layout with NextAuth v4 Credentials authentication and role checks.
- **Data:** PostgreSQL through Prisma 7 and the `@prisma/adapter-pg` driver. `data/inventory.json` is used as a development/demo fallback; production requires `DATABASE_URL`.
- **Images:** Optimized local image assets are used by the public catalogue. An S3-compatible upload endpoint uses Sharp, but real storage credentials are not configured.
- **Validation and checks:** Zod validates API inputs. No test/spec files or test runner script were found.

## 2. Existing functionality

### Public site

- Cinematic, responsive Albanian design with dark, ivory and champagne tokens, Cormorant Garamond/Inter typography, reduced-motion handling and reusable vehicle components.
- Homepage with featured/recent vehicles, dealership information, contact details and vehicle discovery links.
- Catalogue search, make, fuel, transmission, year and price filters, maximum mileage, sorting and pagination. Filtering currently loads the inventory first and processes it in application memory.
- Vehicle detail pages with image gallery/lightbox, available specifications, similar vehicles, phone/WhatsApp links and customer inquiry form.
- SEO metadata, canonical URLs, sitemap and robots routes.

### Administration and data

- Credentials login, bcrypt password hashes, JWT sessions with an eight-hour maximum age, and `ADMIN`/`INVENTORY_MANAGER` authorization.
- Vehicle listing, creation, editing, featured/status fields and archive/unarchive actions.
- Image upload validation and derivatives; the editor supports ordering and removing image references.
- Inquiry inbox with `NEW`, `READ` and `CLOSED` statuses.
- The seed file contains 168 vehicles, six archived records and 819 photographs. The existing local database contains 168 vehicles, 11 archived and 157 published; statuses are 2 `AVAILABLE`, 1 `SOLD` and 165 `UNVERIFIED`. The difference from the seed is preserved database state, not reseeded data.
- The dealership confirmed inventory details and written photo reuse permission on 2026-12-16. Per-vehicle database statuses have not been changed by that confirmation.

### Current Prisma models

The original models were `User`, `SiteSettings`, `Vehicle`, `Inquiry`, and `RateLimit`. The backend foundation added `VehicleImage`, `VehicleFeature`, `VehicleTranslation`, `Favorite`, `LeadNote`, `HomepageContent`, and `VehicleView`. The Prisma `Lead` model maps to the existing `Inquiry` table, preserving its records and status type. The test-drive prototype and its empty table were removed at the user's request. The legacy `Vehicle.images` JSON remains in place for compatibility.

## 3. Gaps against the requested platform

- **Languages:** Albanian is the only implemented language. There is no language switch, English content or translation architecture.
- **Customer features:** Vehicle comparison, customer-facing favorites and financing calculator remain absent. Test-drive requests and administration were removed at the user's request.
- **Lead management:** The admin queue now supports New/Read/Contacted/Negotiating/Completed/Closed statuses and private internal notes. The legacy `READ` state remains supported for existing records.
- **Admin dashboard:** `/admin` redirects to vehicles; there are no overview metrics, activity feed, analytics, content editor or site-settings editor.
- **Inventory:** Schema fields now include body type, exterior/interior color, currency and publication state; the admin form does not manage them yet. Separate Albanian/English descriptions have a model, but no English content or translation UI exists. Hard deletion is not available; archive is the existing removal mechanism.
- **Image lifecycle:** Image rows were backfilled, but the existing application still reads/writes the JSON field. Removing an image in the editor does not delete corresponding S3 objects. Real S3 settings are required before uploads can work.
- **Catalog scale and filters:** No body-type or availability filter; all inventory is fetched before filtering/pagination rather than querying PostgreSQL with pagination.
- **Content operations:** Homepage copy and hero selection are code-defined. The user confirmed inventory details and image reuse rights; per-vehicle statuses still need reconciliation before availability labels are relied on.
- **Testing:** No automated test suite was found. Typecheck/build are not substitutes for auth, CRUD, upload, form, responsive and end-to-end tests.
- **Deployment:** Canonical production domain, production database and S3-compatible bucket/credentials are not configured.

## 4. Security and operational risks

1. **Credential exposure:** Secret values were shared in chat/editor selections. The local admin password and NextAuth secret have since been rotated, and the existing admin password hash was updated. The new password is stored only in ignored `.env.local`; retrieve it locally and do not paste it into chat. Any production credentials must be rotated/configured independently.
2. **Photo rights and stock accuracy:** The user confirmed written image-use permission and stock details on 2026-12-16. Database status values remain as recorded, including 165 `UNVERIFIED` vehicles; reconcile each vehicle’s status before relying on availability labels.
3. **Proxy trust:** Rate limiting uses forwarded client-address headers. Production must sanitize those headers at a trusted reverse proxy and prevent direct access that could allow spoofing.
4. **Storage:** S3 placeholders are not a working storage configuration. Uploads require real server-side credentials and HTTPS public delivery configuration.
5. **Customer data:** Inquiries contain personal information. Define access, retention/deletion and privacy-notice practices before launch.
6. **Security headers:** Basic anti-sniffing, frame, referrer and permissions headers exist; a Content Security Policy and production HTTPS/HSTS policy are not configured in the app.
7. **Image cleanup:** Removed image references can leave orphaned objects in storage, increasing storage use and complicating deletion requests.

## 5. Baseline validation

- `npm run typecheck` — passed.
- `npm run build` — passed; public, admin and API routes compile.
- `npm audit` — zero reported vulnerabilities at audit time.
- Prisma migration and seed — completed against the local PostgreSQL service; Phase 2 migration applied without dropping or overwriting existing rows.
- Backfill verification: 819 image rows, 1,094 feature rows and 168 Albanian translation rows; one existing lead preserved and linked to its vehicle. Database schema diff reports no drift.
- Local credential rotation verified: the new password matches the database hash, the Auth.js secret is configured, and `.env.local` remains git-ignored.
- Test-drive prototype checks passed before removal. At removal time its table contained zero records; the feature's routes, UI, model and table were removed.
- No authenticated browser sign-in, S3 upload or end-to-end browser test was run; the project still has no automated test suite.

## 6. Proposed implementation order

1. **Production readiness and data sign-off:** Local credentials have been rotated, and the user confirmed stock details and photo rights. The canonical domain is not selected; production PostgreSQL, trusted proxy and S3 storage remain deferred. Local/development storage is selected for now.
2. **Backend/domain model:** Complete. Additive Prisma migration added the platform models and backfilled existing image, feature, translation and lead data without deleting existing rows.
3. **Customer workflows:** Lead-note/status management is implemented. Test-drive functionality is intentionally excluded. Add image deletion lifecycle with server-side validation and authorization.
4. **Bilingual experience:** Add Albanian-default/English switching, route/content persistence and translated vehicle fields across public and admin surfaces.
5. **Marketplace features:** Add favorites, up-to-three comparison, financing estimates with disclaimers, missing filters, and database-backed catalogue pagination.
6. **Admin and content:** Add overview metrics, content/site-settings management and analytics based only on tracked events; make the dashboard usable for dealership staff.
7. **Verification and release:** Add unit/integration/e2e coverage, accessibility and responsive checks, authenticated CRUD/upload/form tests, SEO review, and deployment runbook.

**Phase 0 is complete. Local credential rotation and backend/lead-management workflows are implemented and build-verified. Test-drive functionality was removed at the user's request. Production-only configuration, bilingual content, favorites/comparison/financing, dashboard/content management, image lifecycle and end-to-end browser testing remain.**

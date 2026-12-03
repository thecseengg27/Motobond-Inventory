AI Usage Documentation: Motobond Industries Inventory Management System
Overview

This project was built using Google Antigravity (an AI coding agent) from a detailed master prompt. I wrote the master prompt with help from Claude, working from the assignment PDF. Claude was also used for guidance on testing the application, setting up MongoDB Atlas and preparing the final submission.

The work followed a 12-phase workflow: monorepo scaffolding, Mongoose data modelling, atomic stock services, Jest/Supertest verification, responsive React UI, SEO optimisation, end-to-end verification and documentation.

AI Tools Used
Tool	Used for
Google Antigravity	Generating the full MERN codebase, seed data, tests and documentation from the master prompt
Claude	Converting the assignment PDF into the master prompt; guidance on MongoDB Atlas setup, testing steps, security clean-up and documentation
Key Prompts Used
Master Prompt

The master prompt (full text at the end of this document) was derived from the assignment PDF, with every requirement carried over. It covers:

Monorepo architecture (client/ React + Vite + Tailwind CSS + React Router; server/ Express + Mongoose + Zod).
Direct, no-authentication access to three sections: Public Marketing Site (/), Employee Portal (/employee/*) and Admin Portal (/admin/*).
Roll-level inventory management with unique roll IDs (Product, Vendor, Roll, Purchase, StockTransaction, Enquiry, Counter).
Atomic, concurrency-safe tape cutting (findOneAndUpdate with remainingLength >= cutLength), automatic depletion at 0 m, damage and adjustment handling, and an immutable transaction ledger.
200+ seeded tape products across 14 categories, 12 vendors, about 75 days of ledger history and exported JSON seed files.
SEO and performance requirements: meta tags, Open Graph, sitemap, robots.txt, GA4 and Search Console hooks, lazy loading and a Lighthouse target of 90 or more.
The rule that the company name is "Motobond Industries" everywhere, with the other name never used.

Phase-by-Phase Execution Summary
Phase 1-2 (Foundation and Data Models): Express middleware stack (helmet, cors, compression, morgan, express-rate-limit), centralised error handling, Zod validation, database connection (with an optional in-memory fallback for local development) and 7 Mongoose models with indexes and an atomic Counter for roll IDs.
Phase 3 (Services and REST API): Layered routes -> controllers -> services -> models architecture covering /api/v1/products, /rolls, /stock, /vendors, /dashboard, /enquiries and /health.
Phase 4-5 (Seed Data and Automated Tests): Seed script producing 216 products, 12 vendors, 262 purchases, 623 rolls and 724 ledger transactions with a built-in reconciliation check, plus Jest and Supertest tests including concurrent cuts.
Phase 6-9 (Design System, Portals and Landing Site): Design tokens, reusable UI components, responsive layouts, the Employee and Admin portals (with Recharts charts) and the marketing website.
Phase 10-12 (SEO, Verification and Documentation): react-helmet-async, JSON-LD structured data, sitemap.xml, robots.txt, GA4 and Search Console environment hooks, route-level lazy loading, browser and Lighthouse checks, README and this document.
AI-Generated Fixes and Review Notes
Database fallback: Antigravity stores local development data outside OneDrive (os.tmpdir()/motobond-inventory-db) to avoid file-lock conflicts on Windows.
Ledger fix: The seed reconciliation check flagged a timestamp ordering issue between cuts and adjustments in seed.js. Antigravity added a helper, afterDate(), and the check now passes.
Security and correctness: Stock changes go through Zod validation and atomic conditional updates ($gte: cutLength), StockTransaction is protected against edits and deletes, the enquiry endpoint has a honeypot and rate limiting, and the portals carry noindex tags.
What I Did Myself
Wrote the master prompt from the assignment PDF and ran it in Google Antigravity.
Set up MongoDB Atlas and connected the application to it, replacing the in-memory fallback.
Tested the flows in the browser: inventory search, tape cutting, add stock, stock history and the admin pages.
Checked the saved data in MongoDB Compass.
Removed .env files and node_modules, and searched for leftover credentials before submitting.
Read through the stock service to understand the cutting logic: a cut reduces the same roll's remainingLength only if enough length remains, the roll becomes depleted at 0 m, and every change is recorded in the transaction ledger.
Full Master Prompt

The complete prompt given to Google Antigravity follows.

markdown
# MASTER PROMPT: Motobond Industries Inventory Management System (MERN)

You are a senior full-stack engineer. Build a complete, production-quality, working MERN application end to end. Do not leave anything as a stub, TODO or placeholder. Work in phases (below), run the app, test it, and fix problems before declaring completion. Prefer concise, readable, well-structured code; avoid wasteful rewrites.

---

## 0. NON-NEGOTIABLE RULES

1. **Company name is "Motobond Industries"** everywhere: website copy, page titles, meta tags, app UI, README, docs, seed data, vendor/email examples, comments, package.json name and footer. **Never use the name "[the other company name]" anywhere** (code, comments, data, docs). After building, grep the whole repo (case-insensitive) to confirm it does not appear.
2. **Stack:** MongoDB (Mongoose), Express.js, React.js (Vite), Node.js. Frontend, backend and database must be fully integrated; every feature runs against real database records (no mock data in the UI).
3. **No authentication.** The Employee Portal and Admin Portal are directly accessible with no login, user ID or password, and have **separate entry points** (`/employee` and `/admin`). Do not build auth or permission enforcement.
4. Must support **at least 200 different tape products** (seed them).
5. Responsive on desktop, tablet and mobile. Premium, modern B2B industrial design (see Section 8).
6. Performance, image optimisation and SEO are first-class requirements (Section 9).

---

## 1. BUSINESS CONTEXT

Motobond Industries buys ~200 types of adhesive tapes in bulk from multiple vendors. Tapes come in rolls and are used for automotive branding and stickering. The company supplies Tier 1 and Tier 2 automotive suppliers. Employees cut specific lengths from larger rolls; the leftover portion of the roll goes back on the shelf. The company needs to track product availability, individual roll quantities, purchases, consumption and remaining roll lengths, plus admin visibility into inventory, vendors and low-stock products.

---

## 2. APPLICATION STRUCTURE

Three sections in one app:

| Section | Route prefix | Notes |
|---|---|---|
| A. Company Landing Page | `/` and sub-pages | Public marketing site |
| B. Employee Portal | `/employee/*` | No login. Own entry point and own layout/navigation |
| C. Admin Portal | `/admin/*` | No login. Own entry point and layout. Includes ALL employee inventory functions plus admin features |

Provide clearly visible but unobtrusive "Employee Portal" and "Admin Portal" entry links on the landing page (e.g. in the header/footer), and a way to return to the website from each portal.

Suggested monorepo layout:

```
motobond-inventory/
  client/   (React + Vite + React Router + Tailwind CSS)
  server/   (Express + Mongoose)
    src/{config,models,controllers,routes,services,middleware,utils,seed}
  README.md
  AI_USAGE.md
  .env.example (both client and server)
```

Use a clean layered architecture on the server: routes -> controllers -> services (business logic) -> models. Centralised error-handling middleware, async wrapper, request validation (use `zod` or `express-validator`), `helmet`, `cors`, `compression`, `morgan`, rate limiting on the public enquiry endpoint.

---

## 3. DATA MODEL (MongoDB / Mongoose)

Add timestamps to all collections and sensible indexes.

**Product**
- `name` (required), `sku` (required, unique, uppercase, trimmed)
- `category` (tape type, e.g. Double-Sided Foam, Masking, VHB Acrylic, Reflective, Vinyl Branding, PET, Aluminium Foil, Kapton/Polyimide, Cloth, Transfer Tape, Anti-Slip, Gasket/Sealing, Protective Film, etc.)
- `brand` (manufacturer), `width` (mm), `thickness` (mm or microns; state the unit clearly in UI), `standardRollLength` (metres)
- `purchasePrice` and `sellingPrice` (price **per metre**; state the unit clearly in the UI and README)
- `minStockLevel` (metres; document the unit, and show it consistently)
- `isActive` (boolean; deactivate instead of delete)
- text index on name + sku + brand for search

**Vendor**
- `name` (required), `contactPerson`, `email`, `phone`, `address`, `gstin` (optional), `notes`, `isActive`

**Roll** (one document per physical roll, unique ID)
- `rollId` (unique, human-readable, auto-generated, e.g. `MB-<SKU>-<YYMM>-<sequence>` or `ROLL-000123`; generated atomically using a counter collection)
- `product` (ref), `vendor` (ref), `purchase` (ref to Purchase)
- `originalLength` (m), `remainingLength` (m)
- `status`: `available` | `depleted` | `damaged`
- `receivedAt`, `unitCost` (cost per metre at purchase)
- `damageNote`, `damagedAt` (optional)
- Indexes: `{product, status}`, `rollId`

**Purchase** (a stock-receipt batch)
- `product`, `vendor`, `rollsReceived`, `lengthPerRoll`, `totalLength`
- `purchasePricePerMetre`, `totalCost`
- `invoiceNumber`, `purchaseDate`, `notes`
- `rolls` (array of Roll refs)

**StockTransaction** (immutable audit ledger; every stock event writes one)
- `type`: `RECEIPT` | `CUT` | `ADJUSTMENT` | `DAMAGE`
- `product`, `roll` (null for batch-level receipt entries, or one entry per roll; choose one approach and apply consistently), `rollId` (denormalised string), `vendor` (when relevant)
- `quantityMetres` (positive number; direction implied by type), `lengthBefore`, `lengthAfter`
- `reason`/`notes`, `referenceNumber` (e.g. job/work order for a cut), `performedBy` (free-text employee name, since there is no login), `portal` (`employee` | `admin`), `createdAt` (date and time)

**Enquiry** (landing page contact form)
- `name`, `company`, `email`, `phone`, `message`, `productInterest`, `status`, `createdAt`

**Counter** (for sequential roll IDs)

---

## 4. CORE INVENTORY BUSINESS LOGIC (CRITICAL)

Implement in the service layer and test it thoroughly.

1. The system maintains **both** the number of available rolls **and** total available length in metres, per product. Compute these from Roll documents via aggregation (only `status: available` and `remainingLength > 0`). Damaged and depleted rolls are **excluded** from available inventory.
2. **Every roll has a unique ID** and its **remaining length is tracked individually**.
3. **Add Stock (receipt):** user selects an existing product, enters number of rolls received, length per roll (default to product's standard roll length but editable), vendor, purchase price, invoice number, purchase date and notes. The system creates N individual Roll documents (each with a unique `rollId`, `originalLength = remainingLength = lengthPerRoll`), a Purchase record, and a RECEIPT transaction for each roll (or one per batch with roll list, applied consistently). Inventory updates immediately. A product can be purchased from multiple vendors; track vendor per roll/purchase.
4. **Cut / Stock Reduction:** select a product, then select one of its **available rolls** (show rollId, remaining length, vendor, received date), enter cut length, optional reference/job number and employee name. Show the **live calculated remaining length** before submit. On submit: update **the same roll's** `remainingLength` (e.g. 100 m roll, cut 35 m -> same roll now 65 m and stays in available inventory), write a CUT transaction with `lengthBefore`/`lengthAfter`. If remaining becomes exactly 0, mark the roll `depleted`.
5. **Hard validation:** cutting beyond available roll length must be rejected (client-side and server-side). Cut length must be a positive number. Reject cuts on damaged/depleted rolls.
6. **Concurrency safety:** perform the cut with an atomic conditional update, e.g. `findOneAndUpdate({_id, status:'available', remainingLength: {$gte: cut}}, {$inc: {remainingLength: -cut}})`, so two simultaneous cuts can never oversell a roll. Use MongoDB transactions where a replica set is available, but the app must still work on a standalone local MongoDB (do not require a replica set; fall back gracefully with a compensating write or ordered operations).
7. **Stock updates immediately** after every transaction (UI refreshes, no manual reload).
8. **Adjustments and damaged stock:** Admin (and Employee, where sensible) can mark a roll as damaged/unusable with a reason, which removes it from available inventory and logs a DAMAGE transaction. Also support a manual length correction (ADJUSTMENT) with mandatory reason, which logs before/after. Support restoring a damaged roll via an ADJUSTMENT if needed.
9. **All receipts, cuts and adjustments are recorded** permanently in the StockTransaction ledger. Transactions are never edited or deleted.
10. **Low stock:** a product is low-stock when total available length (m) < `minStockLevel` (also flag products with zero stock as "Out of stock"). Never allow minStock to be negative.
11. Deactivated products are hidden from Add Stock / Cut dropdowns but remain visible in history and can be reactivated.
12. Inventory **value** = sum over available rolls of `remainingLength * unitCost` (state this clearly; also show potential selling value on the dashboard as a secondary figure if useful).

---

## 5. API (REST, JSON, `/api/v1`)

Consistent response shape `{ success, data, message, meta? }`, proper HTTP status codes, pagination (`page`, `limit`), sorting and filtering on list endpoints.

- **Products:** `GET /products` (search by name/SKU/brand, filter by category, brand, status, stock-state low/out/in-stock, sort, paginate; each item includes `availableRolls` and `totalAvailableLength`), `GET /products/:id` (with rolls), `POST /products`, `PUT /products/:id`, `PATCH /products/:id/status`, `GET /products/categories`, `GET /products/brands`
- **Rolls:** `GET /products/:id/rolls` (available rolls with remaining length), `GET /rolls/:rollId`, `PATCH /rolls/:id/damage`, `PATCH /rolls/:id/adjust`
- **Stock:** `POST /stock/receive`, `POST /stock/cut`, `GET /stock/transactions` (filter by type, product, vendor, date range, rollId; paginate)
- **Vendors:** `GET/POST /vendors`, `GET/PUT /vendors/:id`, `PATCH /vendors/:id/status`, `GET /vendors/:id/purchases`, `GET /vendors/:id/products` (products bought from that vendor with totals)
- **Dashboard:** `GET /dashboard/summary` (total products, total available rolls, total available metres, total inventory value, low-stock count), `GET /dashboard/low-stock`, `GET /dashboard/recent-movements`, optional `GET /dashboard/trends` (e.g. 30-day received vs consumed)
- **Enquiries:** `POST /enquiries` (public, validated, rate-limited, honeypot field for spam), `GET /enquiries` (admin view)
- **Health:** `GET /health`

Server-side validation errors must return field-level messages that the UI can display.

---

## 6. EMPLOYEE PORTAL (`/employee`)

Own layout: top bar or sidebar with Motobond Industries branding, "Employee Portal" label, and nav. Pages:

1. **Inventory View**
   - Table/card list of all active tape products (200+ items), with **search by name or SKU** (debounced), filters (category, brand, stock state), sorting and pagination.
   - Columns: name, SKU, category, width/thickness, available roll count, total length (m), stock-state badge.
   - Product detail view (drawer/modal/page) listing **each individual roll**: rollId, vendor, original length, **remaining length** (with a progress bar showing % remaining), received date, status.
2. **Add New Stock**: form as described in 4.3 with searchable product select, vendor select, rolls received, length per roll, price, invoice no., date, notes; shows computed total metres and total cost before submit; success confirmation with generated roll IDs; inventory refreshes instantly.
3. **Tape Cutting / Stock Reduction**: product search -> available roll select -> cut length input -> **auto-calculated remaining length** display, with inline error if cut > remaining. Optional reference/job number and employee name. Success toast with the updated roll state.
4. **Stock History**: ledger of stock received and consumed with product, roll ID, quantity, before/after length, vendor, user name, **date and time**; filters (type, product, date range, roll ID), search, pagination, optional CSV export.

---

## 7. ADMIN PORTAL (`/admin`)

Own layout with sidebar navigation. Includes **all Employee features** (Inventory View, Add Stock, Cut Stock, Stock History) **plus**:

1. **Dashboard**: KPI cards: total number of products, total available rolls, total available inventory (metres), total inventory value (INR, formatted), low-stock count. Sections: **low-stock products** list (with current vs minimum, quick "Add stock" action), **recent stock movements** (latest 10-15), and charts (e.g. received vs consumed over time, stock by category) using Recharts or similar. Handle loading, empty and error states.
2. **Product Management**: add, edit, **deactivate/reactivate** products. Fields: name, SKU (unique, validated), category/type, width, thickness, brand/manufacturer, standard roll length, purchase price, selling price, minimum stock level. Table with search, filters, status badges and pagination. Validation: selling price >= 0, no duplicate SKU, numeric fields positive.
3. **Vendor Management**: add/edit/deactivate vendors with contact info; **vendor-wise purchase history** (date, product, rolls, length, cost, invoice); **products purchased from each vendor** with aggregated totals; vendor detail page.
4. **Low-Stock Alerts**: dedicated page listing products below their minimum threshold (and out-of-stock), ability to set/edit the minimum stock level inline per product, severity indicator (critical/warning), and **notification banner/badge on the dashboard and in the sidebar** showing the count.
5. **Roll Management/Adjustments**: view all rolls, mark damaged/unusable (with reason), adjust length (with reason), view roll history by rollId.
6. **Enquiries** page listing messages submitted from the landing page.

---

## 8. COMPANY LANDING PAGE (`/`) AND DESIGN SYSTEM

Professional marketing site for Motobond Industries (automotive adhesive tape solutions). Sections/pages (SEO-friendly URLs such as `/`, `/products`, `/industries`, `/capabilities`, `/about`, `/contact`, or a single page with anchored sections plus these routes):

- Sticky, professional **navigation** (with mobile hamburger) and a rich **footer** (links, contact, social, legal, portal links)
- **Hero** with strong headline, sub-copy and CTAs
- **Company introduction & overview** (about Motobond Industries, trust signals, stats)
- **Products & tape categories** (cards for categories such as double-sided foam, VHB, masking, reflective, vinyl branding, PET, aluminium foil, polyimide, gasket/sealing, protective films; icon/image, description, typical applications)
- **Industries served** (Tier 1 and Tier 2 automotive suppliers, OEM branding/stickering, etc.)
- **Company capabilities** (bulk sourcing, precision cutting to length, quality control, fast turnaround, multi-vendor supply chain, custom lengths, etc.)
- **Contact details and enquiry section**: working form (name, company, email, phone, message, product interest) saved to MongoDB with validation, success/error states and spam protection; also address, phone, email and a map placeholder or embed
- 404 page

**Design expectations:** premium, modern B2B design for an industrial automotive company. Take inspiration from adobe.com, paypal.com/us/home and adyen.com: generous whitespace, strong typographic hierarchy, confident large headings, restrained colour palette (deep navy/charcoal with a single sharp accent such as electric blue or amber, plus neutral greys), subtle gradients, refined cards, crisp iconography, tasteful micro-interactions and scroll reveals (respect `prefers-reduced-motion`). Use a professional font pairing (e.g. Inter / Manrope / Plus Jakarta Sans via self-hosted or `font-display: swap`). Maintain a consistent spacing scale, 8px grid, consistent radius and shadow tokens, accessible contrast (WCAG AA) and visible focus states. **Avoid generic templates and cluttered interfaces.** The dashboards should feel like a polished SaaS product: clean data tables, clear badges, sticky headers, skeleton loaders, empty states, toasts, confirm dialogs, keyboard-friendly forms.

Create a design token file (colours, type scale, spacing, radii, shadows) and reusable components (Button, Input, Select, Modal/Drawer, Table, Badge, Card, Toast, Skeleton, Pagination, SearchSelect, ProgressBar, StatCard).

**Responsiveness:** fully usable at 360px mobile, ~768px tablet and desktop. Tables must adapt on mobile (card layout or horizontal scroll with sticky first column). Portal sidebars collapse into a drawer on small screens. Touch targets >= 44px.

---

## 9. SEO, PERFORMANCE AND ANALYTICS

**SEO (landing site):**
- SEO-friendly, human-readable URLs and a clean router
- Unique `<title>` and meta description per page; canonical URLs; use `react-helmet-async` (or equivalent) and, ideally, pre-render/SSG the landing pages (e.g. `vite-plugin-ssg`/`react-snap`/prerender) or serve meta server-side so crawlers see content
- **Open Graph** and Twitter Card metadata with an OG image
- **XML sitemap** (`/sitemap.xml`) listing public pages and **`robots.txt`** (allow public site, **disallow `/admin` and `/employee`**, reference sitemap); add `noindex` meta on portal routes
- Semantic HTML (one `h1` per page, landmarks, alt text), JSON-LD structured data (`Organization`, `LocalBusiness`/`WebSite`)
- **Google Analytics (GA4)** and **Google Search Console** integration: load GA via `VITE_GA_MEASUREMENT_ID` env var (only on public pages, loaded async, no-op if unset), add Search Console verification meta tag via `VITE_GSC_VERIFICATION` env var, and document the setup steps in the README

**Performance:**
- Route-level code splitting and lazy loading; lazy-load portals separately from the marketing site
- Optimised images: WebP/AVIF, responsive `srcset`, explicit width/height, `loading="lazy"`, preload the hero image; use inline SVG for icons/illustrations where possible (do not hotlink heavy stock images)
- Font optimisation (subset, `swap`, preload), minimal bundle size, tree-shaking, avoid heavy dependencies
- Server: gzip/brotli compression, caching headers for static assets
- Backend: indexes, `lean()` queries, aggregation pipelines, pagination everywhere (200+ products), debounced search
- Aim for Lighthouse >= 90 on Performance, Accessibility, Best Practices and SEO for the landing page; run Lighthouse and fix issues, and report the scores

---

## 10. VALIDATION AND ERROR HANDLING

- Validate every form on the client (inline messages) **and** on the server (never trust the client)
- Examples: required fields, positive numbers, integer roll counts (1 to a sane max), SKU uniqueness, valid email/phone, cut length <= selected roll's remaining length, date not in the far future, vendor and product must exist and be active
- Friendly, specific error messages; global error boundary in React; toast notifications for success/failure; loading and disabled-submit states to prevent double submission; proper 404/400/409/422/500 handling on the API
- Optimistic UI is optional; data must always reflect server truth after a transaction

---

## 11. SEED DATA (DATABASE WITH SAMPLE DATA)

Provide `npm run seed` (and `npm run seed:reset`) that populates a realistic dataset, all using "Motobond Industries" context:

- **At least 200 distinct tape products** (realistic names, unique SKUs such as `MB-DSF-0012`, across 12+ categories and 8+ real-sounding or generic brands, varied widths 6-100 mm, thicknesses, standard roll lengths (e.g. 10/25/33/50/66/100 m), purchase and selling prices in INR, minimum stock levels)
- **10-15 vendors** with contact details (use fictional names/emails; never real private data)
- **Hundreds of rolls** with varied remaining lengths (some full, some partially cut, some depleted, a few damaged), several products bought from multiple vendors
- Historical purchases and a realistic transaction ledger across the last 60-90 days (receipts, cuts, a few adjustments/damage entries)
- Several products deliberately **below minimum stock** and a few out-of-stock so low-stock alerts are visible
- Seed must keep inventory counts consistent with the ledger (sum of transactions reconciles to roll lengths)
- Also export a database dump or JSON seed files in `server/seed/data/` so evaluators can import without running the script (mention `mongorestore`/`mongoimport` commands in README)

---

## 12. TESTING

- Unit/integration tests (Jest + Supertest, using `mongodb-memory-server` or a test DB) for the critical logic: receipt creates the right number of unique rolls; cut reduces the same roll (100 -> cut 35 -> 65); cut > remaining is rejected; cut on damaged roll rejected; roll becomes depleted at 0; damaged rolls excluded from totals; low-stock detection; concurrent cuts do not oversell; transaction ledger entries are written for every operation; duplicate SKU rejected
- Manually run through every portal flow in a browser (or Playwright smoke tests) at mobile, tablet and desktop widths and fix issues
- Fix all console errors and warnings

---

## 13. DELIVERABLES (ALL REQUIRED)

1. **Complete source code** (`client/` and `server/`), clean and commented where logic is non-obvious, ESLint/Prettier configured
2. **Working application**: root scripts so `npm install && npm run seed && npm run dev` starts both client and server; also provide a production build/start path and deployment notes (e.g. MongoDB Atlas + Render/Railway for the API + Vercel/Netlify for the client) with environment variable examples
3. **Database with sample data** (seed script plus exported dump as described)
4. **`README.md`** with: project overview, features, tech stack, architecture and folder structure, data model summary, prerequisites, step-by-step setup and run instructions (local MongoDB and Atlas), environment variables (`.env.example`), seed commands, how to access the Landing page, Employee Portal and Admin Portal URLs, how to run tests, the inventory business rules, API endpoint list, SEO/GA/Search Console setup, deployment steps, known limitations
5. **`AI_USAGE.md`**: brief documentation of the AI tools used and the key prompts (include this master prompt, a summary of each phase's prompts, what was generated vs hand-edited, and a short note on how the generated code was reviewed and understood)
6. A final **verification checklist** (in the README or a separate file) mapping every requirement in this prompt to where it is implemented, with pass/fail status

---

## 14. EXECUTION PLAN (follow in order; verify each phase before moving on)

1. Scaffold the monorepo, tooling, env config, MongoDB connection and health endpoint
2. Models, indexes, counter-based roll ID generator
3. Services and API for products, vendors, stock receive/cut/adjust/damage, transactions, dashboard, enquiries, with validation and error handling
4. Seed script (200+ products, vendors, rolls, history) and reconcile check
5. Backend tests for the business logic; fix failures
6. Design system and shared components; responsive app shells for Website, Employee Portal and Admin Portal
7. Employee Portal pages (Inventory, Add Stock, Cut, History)
8. Admin Portal pages (Dashboard, Products, Vendors, Low-Stock, Rolls/Adjustments, Enquiries, plus all employee pages)
9. Landing page and all sections, enquiry form wired to the API
10. SEO (meta, OG, sitemap, robots, structured data, GA, GSC), performance optimisation, Lighthouse run
11. End-to-end manual/automated testing at all breakpoints; fix bugs; grep to confirm "[the other company name]" appears nowhere
12. Write README.md and AI_USAGE.md; produce the requirement-to-implementation checklist

**Definition of done:** every item in this document is implemented and working against the real database; the app runs from a fresh clone with the documented commands; no placeholders, no mock data in the UI, no console errors; the name "[the other company name]" appears nowhere; both portals open directly with no login.

Begin with Phase 1 now, and keep going through all phases without stopping to ask for confirmation unless something is genuinely ambiguous. When finished, give a short summary and the verification checklist.
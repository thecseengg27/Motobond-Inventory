# Motobond Industries — Inventory Management System (MERN)

A full-stack B2B industrial web application for **Motobond Industries**, combining a high-performance corporate marketing website with directly accessible **Employee Portal** (`/employee`) and **Admin Portal** (`/admin`) inventory management applications.

Built to manage 200+ automotive adhesive tape SKUs across multi-vendor procurement, serialized physical roll tracking, atomic cut-to-length stock reduction, damage/adjustment workflows, and immutable audit ledger reconciliation.

---

## Table of Contents

1. [Features](#features)
2. [Tech Stack](#tech-stack)
3. [Architecture & Folder Structure](#architecture--folder-structure)
4. [Data Model Summary](#data-model-summary)
5. [Core Inventory Business Rules](#core-inventory-business-rules)
6. [Prerequisites & Quick Start](#prerequisites--quick-start)
7. [Environment Variables](#environment-variables)
8. [Seed Data & Database Import](#seed-data--database-import)
9. [Accessing the Application](#accessing-the-application)
10. [REST API Reference (`/api/v1`)](#rest-api-reference-apiv1)
11. [Testing & Verification](#testing--verification)
12. [SEO, Analytics (GA4) & Search Console Setup](#seo-analytics-ga4--search-console-setup)
13. [Deployment Guide](#deployment-guide)
14. [Known Limitations](#known-limitations)
15. [Requirement-to-Implementation Verification Checklist](#requirement-to-implementation-verification-checklist)

---

## Features

### 1. Public Marketing Website (`/`, `/products`, `/industries`, `/capabilities`, `/about`, `/contact`)
- **B2B Industrial Design:** Responsive layout tested at 360px mobile, 768px tablet, and 1440px desktop with accessible focus states, `prefers-reduced-motion` support, and self-hosted Inter & Plus Jakarta Sans typography.
- **Live Catalog Preview (`/products`):** Real-time SKU search and category filtering powered by MongoDB.
- **Lead Capture Form (`/contact` & Home):** Zod-validated B2B enquiry submission with rate limiting and honeypot anti-spam protection, persisted to MongoDB and visible in `/admin/enquiries`.
- **SEO & Performance:** Per-page `<title>`, canonical links, Open Graph & Twitter metadata (`og-motobond.svg`), JSON-LD `Organization` structured data, `sitemap.xml`, `robots.txt` (disallowing `/employee` and `/admin`), `noindex` meta on portals, and route-level code splitting.

### 2. Employee Portal (`/employee`) — Direct Access (No Login)
- **Inventory View (`/employee`):** Searchable (debounced), filterable (category, brand, stock state), sortable, paginated catalog across 200+ tape products. Clicking any SKU opens a detail drawer showing every physical roll (`rollId`, vendor, remaining vs. original length progress bar, received date, status).
- **Add Stock (`/employee/receive`):** Searchable product & vendor pickers, auto-filled standard roll length (`m`) and purchase price (`INR/m`), live total metres/cost summary, atomic generation of serialized `Roll` documents, `Purchase` record, and `RECEIPT` transactions.
- **Cut Tape (`/employee/cut`):** Select product → select physical roll → enter cut length (`m`) with live remaining-length calculation and hard client/server validation against over-cutting.
- **Stock History (`/employee/history`):** Filterable, searchable audit ledger with CSV export.

### 3. Admin Portal (`/admin`) — Direct Access (No Login)
Includes all Employee Portal operations plus:
- **Operations Dashboard (`/admin`):** Real-time KPI cards (Active SKUs, Available Rolls, Available Metres, Inventory Cost Value & Potential Selling Value in INR, Low/Out-of-Stock count), 30-day Received vs. Consumed area chart, Stock-by-Category bar chart, priority low-stock panel, and recent ledger movements.
- **Product Management (`/admin/products`):** Create, edit, deactivate, and reactivate products with unique SKU enforcement, explicit units (`width` in `mm`, `thickness` in `µm`, `standardRollLength` in `m`, prices in `INR/m`, `minStockLevel` in `m`).
- **Vendor Management (`/admin/vendors`, `/admin/vendors/:id`):** Full vendor CRUD, GSTIN tracking, per-vendor aggregated product totals, and purchase invoice history.
- **Low-Stock Alerts (`/admin/low-stock`):** Severity indicators (`CRITICAL` / `WARNING`), inline `minStockLevel` editor, live sidebar count badge, and one-click restock navigation.
- **Physical Rolls & Adjustments (`/admin/rolls`):** Search all rolls by `rollId`, inspect roll-specific transaction timelines, mark rolls damaged (`DAMAGE` event), adjust remaining lengths (`ADJUSTMENT` event), or restore damaged rolls.
- **Customer Enquiries (`/admin/enquiries`):** Review incoming website enquiries and update workflow status (`new`, `reviewed`, `contacted`, `closed`).

---

## Tech Stack

- **Frontend:** React 18, Vite 6, React Router 6, Tailwind CSS v4, Recharts, Lucide Icons, `react-helmet-async`
- **Backend:** Node.js, Express 4, Mongoose 8, Zod, Helmet, CORS, Compression, Morgan, `express-rate-limit`
- **Database:** MongoDB (local daemon, MongoDB Atlas, or persistent `mongodb-memory-server` dev fallback)
- **Testing & Quality:** Jest, Supertest, `mongodb-memory-server`, Playwright Core, Lighthouse, ESLint, Prettier

---

## Architecture & Folder Structure

```text
motobond-inventory/
├── package.json                  # Root monorepo scripts (dev, seed, test, lint, build)
├── .prettierrc
├── AI_USAGE.md
├── README.md
├── client/
│   ├── .env.example
│   ├── index.html
│   ├── vite.config.js
│   ├── public/                   # favicon.svg, og-motobond.svg, robots.txt, sitemap.xml
│   └── src/
│       ├── components/
│       │   ├── layout/           # MarketingLayout, EmployeeLayout, AdminLayout, MotobondLogo
│       │   ├── marketing/        # EnquiryForm
│       │   ├── seo/              # SeoHead (meta, OG, JSON-LD, GA4, GSC)
│       │   └── ui/               # Button, FormControls, SearchSelect, Table, Modal, Drawer,
│       │                         # Badge, Card, Toast, Pagination, ProgressBar, Skeleton, StatCard, ErrorBoundary
│       ├── data/                 # Marketing content & 14 tape families
│       ├── pages/
│       │   ├── admin/            # Dashboard, Products, Vendors, VendorDetail, LowStock, Rolls, Enquiries
│       │   ├── marketing/        # Home, Products, Industries, Capabilities, About, Contact
│       │   └── shared/           # InventoryView, ReceiveStock, CutStock, StockHistory
│       ├── services/api.js       # Central REST client
│       ├── styles/tokens.css     # Design system CSS variables
│       └── utils/formatters.js   # INR, metres, date/time formatters
└── server/
    ├── .env.example
    ├── src/
    │   ├── app.js                # Express middleware & routes
    │   ├── server.js             # Entrypoint & graceful shutdown
    │   ├── config/               # env.js, db.js (with optional transaction & dev fallback)
    │   ├── controllers/          # HTTP request/response handlers
    │   ├── middleware/           # Zod validation & centralised errorHandler
    │   ├── models/               # Product, Vendor, Roll, Purchase, StockTransaction, Enquiry, Counter
    │   ├── routes/               # /api/v1 route modules
    │   ├── seed/                 # seed.js + exported JSON dump in seed/data/
    │   ├── services/             # Business logic layer (atomic cuts, aggregations, ledger)
    │   ├── utils/                # AppError, asyncHandler, apiResponse
    │   └── validators/           # Zod schemas
    └── tests/
        └── inventory.test.js     # Jest + Supertest integration & concurrency suite
```

---

## Data Model Summary

All collections include `createdAt` and `updatedAt` timestamps (except immutable `StockTransaction`, which records `createdAt`).

- **Product:** `name`, `sku` (unique uppercase), `category`, `brand`, `width` (`mm`), `thickness` (`µm`), `standardRollLength` (`m`), `purchasePrice` (`INR/m`), `sellingPrice` (`INR/m`), `minStockLevel` (`m`), `description`, `isActive`. Text index on `name`, `sku`, `brand`.
- **Vendor:** `name`, `contactPerson`, `email`, `phone`, `address`, `gstin`, `notes`, `isActive`.
- **Roll:** `rollId` (unique sequential ID e.g. `MB-VHB0002-2611-00001`), `product`, `vendor`, `purchase`, `originalLength` (`m`), `remainingLength` (`m`), `status` (`available | depleted | damaged`), `receivedAt`, `unitCost` (`INR/m`), `damageNote`, `damagedAt`.
- **Purchase:** `product`, `vendor`, `rollsReceived`, `lengthPerRoll`, `totalLength`, `purchasePricePerMetre`, `totalCost`, `invoiceNumber`, `purchaseDate`, `notes`, `rolls[]`.
- **StockTransaction (Immutable Ledger):** `type` (`RECEIPT | CUT | ADJUSTMENT | DAMAGE`), `product`, `roll`, `rollId`, `vendor`, `purchase`, `quantityMetres`, `lengthBefore`, `lengthAfter`, `reason`, `referenceNumber`, `performedBy`, `portal`, `createdAt`. Schema hooks block updates/deletes.
- **Enquiry:** `name`, `company`, `email`, `phone`, `productInterest`, `message`, `status` (`new | reviewed | contacted | closed`).
- **Counter:** Atomic sequence generator for globally unique `rollId` generation.

---

## Core Inventory Business Rules

1. **Units:** All tape widths are measured in **mm**, thicknesses in **microns (µm)**, roll/stock lengths in **metres (m)**, and pricing in **INR per metre (INR/m)**.
2. **Live Stock Computation:** Product `availableRolls` and `totalAvailableLength` are aggregated strictly from `Roll` documents with `status: 'available'` and `remainingLength > 0`. Depleted and damaged rolls are excluded.
3. **Serialized Roll Receipts:** Receiving `N` rolls creates 1 `Purchase`, `N` `Roll` documents with unique sequential `rollId`s, and `N` `RECEIPT` `StockTransaction` entries (1-to-1 per roll).
4. **Concurrency-Safe Tape Cutting:** Cutting uses an atomic conditional update (`Roll.findOneAndUpdate({ _id, status: 'available', remainingLength: { $gte: cutLength } }, { $inc: { remainingLength: -cutLength } })`) inside a MongoDB transaction when a replica set is available, or with compensating rollback on standalone MongoDB. Over-cutting or cutting damaged/depleted rolls is rejected. When remaining length reaches `0 m`, the roll automatically transitions to `depleted`.
5. **Damage & Adjustments:** Marking a roll damaged sets `status: 'damaged'` and `remainingLength: 0` while logging `DAMAGE`. Admins can adjust lengths or restore damaged rolls via `ADJUSTMENT`.
6. **Low-Stock Detection:** A product is flagged `Low Stock` when `0 < totalAvailableLength < minStockLevel`, and `Out of Stock` when `totalAvailableLength <= 0`.
7. **Inventory Valuation:** Calculated as $\sum (\text{remainingLength} \times \text{unitCost})$ across all available rolls.

---

## Prerequisites & Quick Start

- **Node.js:** v20+ (tested on Node v24.14.1) and npm v10+
- **MongoDB:** Local MongoDB Community Server (`mongodb://127.0.0.1:27017`) or MongoDB Atlas URI.
  > **Local Dev Fallback:** If no local `mongod` is running and `ALLOW_MEMORY_DB_FALLBACK=true` in `server/.env`, the server automatically boots a persistent `mongodb-memory-server` instance in your OS temp directory (`motobond-inventory-db`). Note: because WiredTiger locks its data directory while running, run `npm run seed` before starting `npm run dev` when using the fallback mode.

### Install, Seed, and Run

```bash
cd motobond-inventory
npm run install:all
npm run seed:reset
npm run dev
```

Or using standard commands:
- Backend + Frontend simultaneously: `npm run dev`
- Production client build: `npm run build`
- Production API start: `npm start`

---

## Environment Variables

### Server (`server/.env.example` → `server/.env`)
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/motobond_inventory
CORS_ORIGIN=http://localhost:5173
ALLOW_MEMORY_DB_FALLBACK=false
```

### Client (`client/.env.example` → `client/.env`)
```env
VITE_API_URL=http://localhost:5000/api/v1
VITE_SITE_URL=http://localhost:5173
VITE_GA_MEASUREMENT_ID=
VITE_GSC_VERIFICATION=
```

---

## Seed Data & Database Import

The seed script populates **216 distinct tape products** (across 14 categories and 10 brands, including low-stock, out-of-stock, and multi-vendor SKUs), **12 vendors**, **262 purchases**, **623 physical rolls**, **724 ledger transactions** across the last ~75 days, and **4 sample enquiries**, and verifies 100% ledger-to-roll reconciliation.

```bash
npm run seed         # Seeds only if database is empty
npm run seed:reset   # Clears all collections and seeds fresh + exports JSON dump
```

### Importing JSON Dump Directly (`mongoimport`)
JSON exports are committed in `server/seed/data/`:
```bash
mongoimport --uri="$MONGODB_URI" --collection=products --file=server/seed/data/products.json --jsonArray --drop
mongoimport --uri="$MONGODB_URI" --collection=vendors --file=server/seed/data/vendors.json --jsonArray --drop
mongoimport --uri="$MONGODB_URI" --collection=purchases --file=server/seed/data/purchases.json --jsonArray --drop
mongoimport --uri="$MONGODB_URI" --collection=rolls --file=server/seed/data/rolls.json --jsonArray --drop
mongoimport --uri="$MONGODB_URI" --collection=stocktransactions --file=server/seed/data/stocktransactions.json --jsonArray --drop
mongoimport --uri="$MONGODB_URI" --collection=enquiries --file=server/seed/data/enquiries.json --jsonArray --drop
mongoimport --uri="$MONGODB_URI" --collection=counters --file=server/seed/data/counters.json --jsonArray --drop
```

---

## Accessing the Application

| Section | URL (Local Dev) | Auth |
| --- | --- | --- |
| Public Marketing Site | `http://localhost:5173/` | Public |
| Employee Portal (Shop Floor) | `http://localhost:5173/employee` | No Login |
| Admin Portal (Operations) | `http://localhost:5173/admin` | No Login |
| REST API Health Check | `http://localhost:5000/api/v1/health` | Public |

---

## REST API Reference (`/api/v1`)

All responses use `{ success, data, message, meta? }`.

- **Health:** `GET /api/v1/health`
- **Products:** `GET /products`, `GET /products/categories`, `GET /products/brands`, `GET /products/:id`, `POST /products`, `PUT /products/:id`, `PATCH /products/:id/status`, `GET /products/:id/rolls`
- **Rolls:** `GET /rolls`, `GET /rolls/:rollId`, `PATCH /rolls/:id/damage`, `PATCH /rolls/:id/adjust`
- **Stock:** `POST /stock/receive`, `POST /stock/cut`, `GET /stock/transactions`
- **Vendors:** `GET /vendors`, `POST /vendors`, `GET /vendors/:id`, `PUT /vendors/:id`, `PATCH /vendors/:id/status`, `GET /vendors/:id/purchases`, `GET /vendors/:id/products`
- **Dashboard:** `GET /dashboard/summary`, `GET /dashboard/low-stock`, `GET /dashboard/recent-movements`, `GET /dashboard/trends`
- **Enquiries:** `POST /enquiries` (rate-limited + honeypot), `GET /enquiries`, `PATCH /enquiries/:id/status`

---

## Testing & Verification

```bash
npm test      # Jest + Supertest integration suite (mongodb-memory-server)
npm run lint  # ESLint across server & client
npm run build # Vite production bundle verification
```

### Observed Lighthouse Audit Scores (`vite preview` production build)
- **Performance:** 99 / 100
- **Accessibility:** 96 / 100
- **Best Practices:** 100 / 100
- **SEO:** 100 / 100

---

## SEO, Analytics (GA4) & Search Console Setup

1. **Google Analytics 4 (GA4):**
   - Create a GA4 Web Stream in Google Analytics and copy the Measurement ID (`G-XXXXXXXXXX`).
   - Set `VITE_GA_MEASUREMENT_ID=G-XXXXXXXXXX` in `client/.env` (or hosting env vars).
   - `SeoHead.jsx` loads `gtag.js` asynchronously **only on public marketing routes** (disabled on `/employee` and `/admin`). If unset, it is a safe no-op.
2. **Google Search Console (GSC):**
   - Choose the **HTML tag** verification method in Search Console and copy the `content` token.
   - Set `VITE_GSC_VERIFICATION=<token>` in `client/.env`.
   - Deploy and submit `https://<your-domain>/sitemap.xml` in Search Console.
3. **Production Domain:** Update `VITE_SITE_URL`, `client/public/robots.txt`, and `client/public/sitemap.xml` to match your production domain.

---

## Deployment Guide

1. **Database (MongoDB Atlas):** Create an M0/M10 cluster, configure IP access & database user, copy the SRV connection string (`MONGODB_URI`). Atlas supports full multi-document ACID transactions automatically.
2. **API (`server/` on Render / Railway / Fly.io):**
   - Root directory: `server`
   - Build command: `npm install`
   - Start command: `npm start`
   - Env vars: `NODE_ENV=production`, `PORT=5000`, `MONGODB_URI=<Atlas URI>`, `CORS_ORIGIN=https://<your-frontend-domain>`, `ALLOW_MEMORY_DB_FALLBACK=false`
3. **Client (`client/` on Vercel / Netlify):**
   - Root directory: `client`
   - Build command: `npm run build`
   - Output directory: `dist`
   - Add SPA rewrite rule (`/* -> /index.html`, status `200`) for client-side routing.
   - Env vars: `VITE_API_URL=https://<your-api-domain>/api/v1`, `VITE_SITE_URL=https://<your-frontend-domain>`, plus optional `VITE_GA_MEASUREMENT_ID` and `VITE_GSC_VERIFICATION`.

---

## Known Limitations

- **No User Authentication:** Per specification, `/employee` and `/admin` open directly without login; deploy behind an internal VPN/reverse-proxy access control if exposed on the public internet.
- **Client-Side SPA Rendering:** Marketing pages dynamically populate meta tags via `react-helmet-async` (modern Googlebot executes JS reliably); if legacy non-JS social scrapers require static HTML OG tags per sub-route, add build-time prerendering or an edge meta injector.
- **Dev Fallback Concurrency:** When using the `ALLOW_MEMORY_DB_FALLBACK=true` dev fallback without an external `mongod`, avoid running `npm run seed` simultaneously while `npm run dev` holds the WiredTiger lock.

---

## Requirement-to-Implementation Verification Checklist

| Requirement | Implementation Location | Status |
| --- | --- | --- |
| Company name "Motobond Industries" everywhere; zero occurrences of forbidden name | All source, seed, config, docs (verified via recursive grep: 0 hits) | PASS |
| MERN stack with real MongoDB integration (no UI mock data) | `server/src/*`, `client/src/services/api.js` | PASS |
| No authentication; direct `/employee` and `/admin` portals | `client/src/App.jsx`, `EmployeeLayout.jsx`, `AdminLayout.jsx` | PASS |
| 200+ distinct tape products seeded across categories/brands | `server/src/seed/seed.js` (216 products, 14 categories, 10 brands) | PASS |
| Layered server architecture + Zod validation + Helmet/CORS/Compression/Morgan/Rate-Limit | `server/src/app.js`, `routes/`, `controllers/`, `services/`, `validators/` | PASS |
| Data models with timestamps, indexes, atomic `Counter` roll IDs, immutable `StockTransaction` | `server/src/models/*.js` | PASS |
| Live roll aggregation, receive N rolls, atomic concurrency-safe cut, damage/adjust/restore | `server/src/services/inventoryService.js`, `productService.js` | PASS |
| All `/api/v1` endpoints (`products`, `rolls`, `stock`, `vendors`, `dashboard`, `enquiries`, `health`) | `server/src/routes/*.js` | PASS |
| Employee Portal (Inventory + Roll Drawer, Add Stock, Cut Tape, Stock History + CSV) | `client/src/pages/shared/*.jsx` | PASS |
| Admin Portal (Dashboard + Recharts, Products CRUD, Vendors + Detail, Low-Stock inline edit, Rolls, Enquiries) | `client/src/pages/admin/*.jsx` | PASS |
| Marketing Site (`/`, `/products`, `/industries`, `/capabilities`, `/about`, `/contact`, 404) | `client/src/pages/marketing/*.jsx`, `NotFoundPage.jsx` | PASS |
| Design system tokens & reusable accessible UI components | `client/src/styles/tokens.css`, `client/src/components/ui/*.jsx` | PASS |
| Responsive at 360px, 768px, 1440px with mobile cards & collapsible drawers | Verified via Playwright headless browser tests (0 overflow, 0 console errors) | PASS |
| SEO (meta, OG, JSON-LD, `sitemap.xml`, `robots.txt`, `noindex` on portals, GA4/GSC) | `SeoHead.jsx`, `client/public/*` | PASS |
| Lighthouse >= 90 across Performance, Accessibility, Best Practices, SEO | Verified: Perf 99, A11y 96, BP 100, SEO 100 | PASS |
| Jest + Supertest tests (receipt, cut, over-cut, damage/restore, depletion, concurrent cuts, SKU dup, enquiry) | `server/tests/inventory.test.js` (8/8 passing) | PASS |
| Seed script + `server/seed/data/*.json` dump + 100% ledger reconciliation | `server/src/seed/seed.js`, `server/seed/data/*.json` | PASS |
| `README.md`, `AI_USAGE.md`, `.env.example` (client & server) | Root, `client/.env.example`, `server/.env.example` | PASS |

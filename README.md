# LUMÉRI Coffee — Specialty Coffee E-Commerce & 3D Experience

**LUMÉRI Coffee** is a full-stack specialty coffee e-commerce web application featuring an interactive 3D coffee pouch experience, bilingual storefront (`EN`/`ID`), editorial catalog, persistent shopping cart, transactional checkout integrated with **Midtrans Snap (Sandbox Mode)**, webhook-verified order status updates, user order history, and a role-protected admin dashboard.

---

## Tech Stack

- **Backend:** PHP 8.2+, Laravel 12, PostgreSQL 17, Midtrans PHP SDK (`midtrans/midtrans-php`)
- **Frontend:** Inertia.js v3, React 19, TypeScript, Vite 7
- **Styling & UI:** Tailwind CSS v4, shadcn/ui, Lucide Icons, Framer Motion
- **State & 3D:** Zustand, Three.js, React Three Fiber v9, Drei v10

---

## Key Features

### Storefront & 3D Experience
- **Interactive 3D Hero:** Procedural 3D LUMÉRI coffee pouch built with Three.js & React Three Fiber (`OrbitControls` 360° drag rotation, hover pop-out, floating animation, `prefers-reduced-motion` support, WebGL fallback, and `React.Suspense` lazy-loading).
- **Bilingual Storefront:** Instant `EN` / `ID` language switcher across storefront, checkout, profile, and payment status/error views.
- **Catalog & Product Detail:** Search (`ILIKE` on PostgreSQL), category filtering by slug, price/name sorting, Laravel pagination, stock indicators, and related products.
- **Newsletter:** Email subscription with duplicate-safe handling and flash feedback.

### Customer Flows (`auth` middleware)
- **Authentication:** Session-based registration (always assigns `customer` role), rate-limited login, and secure logout.
- **Shopping Cart:** Reusable per-user cart (`carts` + `cart_items`) with server-side stock validation and subtotal/shipping calculation.
- **Checkout & Midtrans Snap (Sandbox):** Atomic `DB::transaction()` with `lockForUpdate()`, server-side shipping rules (`config/coffee.php`), order/address snapshots, post-commit Snap Token generation (`MidtransService`), token refresh (`POST /orders/{order}/snap-token`), and SHA-512 verified webhook handling (`POST /webhooks/midtrans`).
- **Orders & Profile:** Paginated order history, order detail payment status tracking (`Pending`, `Paid`, `Expired`, `Failed`, `Refunded`), profile & optional password update.

### Admin Dashboard (`auth` + `admin` middleware)
- **Dashboard Overview:** Total users, products, categories, orders, paid-only revenue, order breakdown by status, and recent orders.
- **Product & Category CRUD:** Safe image upload (`storage/app/public/products`), unique slug resolution, snapshot-safe product deletion (`nullOnDelete`), and category deletion guard when products exist.
- **Order & User Management:** Validated state machine transitions (`OrderStatusService`) with one-time atomic stock restoration on cancellation, and role management protected by a PostgreSQL transaction-level advisory lock (`pg_advisory_xact_lock`) to prevent self-demotion or removing the last admin.

---

## Requirements

- PHP `>= 8.2` (with `pdo_pgsql`, `pgsql`, `mbstring`, `openssl`, `fileinfo` enabled in `php.ini`)
- Composer `>= 2.x`
- Node.js `>= 20.x` & npm `>= 10.x`
- PostgreSQL `17.x`

---

## Setup Instructions

### 1. Install Dependencies
```bash
composer install
npm install
```

### 2. Environment Configuration
Copy `.env.example` to `.env` and generate the application key:
```bash
cp .env.example .env
php artisan key:generate
```

Configure your PostgreSQL connection and Midtrans Sandbox keys in `.env`:
```env
APP_ENV=local
APP_DEBUG=true
APP_URL=http://localhost

DB_CONNECTION=pgsql
DB_HOST=127.0.0.1
DB_PORT=5432
DB_DATABASE=coffee_shop
DB_USERNAME=postgres
DB_PASSWORD=your_postgres_password

MIDTRANS_SERVER_KEY=your_midtrans_sandbox_server_key
MIDTRANS_CLIENT_KEY=your_midtrans_sandbox_client_key
MIDTRANS_IS_PRODUCTION=false
MIDTRANS_IS_SANITIZED=true
MIDTRANS_IS_3DS=true
```
> **Production Note:** Always set `APP_ENV=production` and `APP_DEBUG=false` in production environments, and keep `MIDTRANS_SERVER_KEY` strictly on the backend (never expose it to frontend code or commit `.env` to Git).

### 3. Database Creation, Migrations & Seeding
Create the PostgreSQL databases (development and separate testing database):
```sql
CREATE DATABASE coffee_shop;
CREATE DATABASE coffee_shop_test;
```

Run migrations, seed initial data, and link public storage:
```bash
php artisan migrate
php artisan db:seed
php artisan storage:link
```

---

## Running the Application

Run both the Laravel server and Vite dev server in separate terminals (or via `composer run dev`):
```bash
php artisan serve
npm run dev
```

For production assets:
```bash
npm run build
```

---

## Demo Accounts (`Database\Seeders\UserSeeder`)

Demo accounts are created by `UserSeeder` with hashed passwords for local development and testing only:

| Role | Email | Notes |
|---|---|---|
| Admin | `admin@aureliaroastery.test` | Accesses `/admin` dashboard |
| Customer | `elena@aureliaroastery.test` | Storefront & customer flows |
| Customer | `marcus@aureliaroastery.test` | Storefront & customer flows |

*(Refer to `database/seeders/UserSeeder.php` for local demo passwords; change or remove seeded accounts before any public deployment.)*

---

## Testing & Verification

`phpunit.xml` is configured to run tests against the separate `coffee_shop_test` PostgreSQL database without touching `coffee_shop`:

```bash
# TypeScript type-check
npx tsc --noEmit

# Production Vite build
npm run build

# PHPUnit feature & unit test suite
php artisan test
```

---

## Important Implementation Notes

1. **Midtrans Snap Sandbox & Webhook Verification:** Checkout uses `midtrans_snap` via `MidtransService` (generating Snap tokens after the order database transaction commits). Payment status transitions (`paid`, `pending`, `failed`, `refunded`) rely exclusively on backend-verified Midtrans webhook notifications (`POST /webhooks/midtrans`) with SHA-512 signature checks, gross amount checks, idempotency guards, and one-time atomic stock restoration on cancellation/expiry—never frontend Snap callbacks. When `MIDTRANS_SERVER_KEY` or `MIDTRANS_CLIENT_KEY` is not set in `.env`, the Order Detail page degrades gracefully with clear bilingual feedback and disables Snap payment buttons.
2. **Procedural 3D Coffee Pouch:** The interactive 3D coffee pouch in `resources/js/Components/3d/CoffeeProduct3D.tsx` is constructed procedurally with Three.js geometries and `CanvasTexture` rather than loading an external `.glb`/`.gltf` file. The database `products.model_3d_path` column is ready if custom `.glb` assets are added later under `public/models/`.

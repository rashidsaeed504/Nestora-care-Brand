# Progress log

Every agent: read `BRIEF.md` first, then this file. Update this file before you stop, even if you stopped early because your usage limit ran out. Keep entries short and factual.

## Current phase

Addendum Phase C complete (Ready for Phase D)

## Done

### Phase 0: Project setup
- Initialized Git repository and set up comprehensive `.gitignore`.
- Corrected schema directory location to `supabase/schema.sql`.
- Initialized Vite + React 18 + TypeScript environment with path aliases (`@/*`).
- Configured Tailwind CSS with "Soft Cloud" design tokens (`cream`, `sand`, `peach`, `peach-light`, `sage`, `sage-light`, `forest`, `cocoa`).
- Loaded `Fraunces` and `Nunito Sans` via Google Fonts (`display=swap`) and reserved Urdu font stack.
- Created placeholder logo `public/logo.svg` and favicon `public/favicon.svg`.
- Implemented `src/config/brand.ts`, `src/config/copy.ts`, `src/lib/format.ts`, `src/lib/supabase.ts`, and `src/store/cart.ts`.
- Configured `.env.example`, `eslint.config.js`, `.prettierrc`, and `README.md`.

### Phase 1: Design system and layout shell
- **Strict Hard Rules Compliance Audit**:
  - Zero borders: Verified 0 borders across cards, inputs, sections, and buttons.
  - Zero gradients: Solid color blocks only throughout the entire app.
  - Zero glassmorphism: No blur overlays or "AI template" effects.
  - Zero static shadows: Subtle `shadow-floating` only on floating layers (`MobileNav`, `CartDrawer`).
  - Accessibility: `:focus-visible` with 2px forest outline and offset.
  - WCAG AA contrast verified for all text pairings on cream, sand, peach, sage, and forest.
- **Shared UI Components (`src/components/ui/`)**:
  - `Button`, `Pill`, `Input`, `ArchTile`, `ProductCard`, `CloudDivider`, `DecorativeShapes`.
- **Layout Shell (`src/components/layout/`)**:
  - `Header`, `Footer`, `MobileNav`, `CartDrawer` with live Zustand store synchronization.
- **Home Page Sections (`src/pages/Home.tsx`)**:
  - Hero, Category Tiles (alternating arch shapes), Featured Products, Same-Day Delivery Band, Why Us (3 points without icon circles), WhatsApp Strip.
- **Sample Data & Storefront Routes**:
  - Created `src/data/sampleData.ts` and 6 custom SVG product placeholders.
  - Added storefront pages: `Home`, `Shop`, `CategoryPage`, `ProductDetail`, `TrackOrder`, `Checkout`, and `NotFound`.

### Phase 2: Supabase and data layer
- **Schema Source of Truth**: Kept `supabase/schema.sql` untouched as the source of truth.
- **Database TypeScript Types (`src/types/database.ts`)**:
  - Generated full TypeScript interfaces for `categories`, `products`, `settings`, `orders`, `order_items`, `admins`, and database RPC functions (`place_order`, `track_order`, `is_admin`).
- **Dev-Only Seed File (`supabase/seed.sql`)**:
  - Created dev-only seed script containing 2 standard categories and 8 sample products (4 baby care, 4 mother care; zero medicines).
  - Uses `on conflict (slug) do update ...` for safe, idempotent execution in Supabase SQL editor.
- **Data Access Layer & React Hooks (`src/lib/api.ts` & `src/hooks/useData.ts`)**:
  - `useCategories()`, `useProducts()`, `useProduct()`, `useSettings()`.
- **Storefront Live Data Integration**:
  - Integrated live data and graceful fallbacks across `Home.tsx`, `Shop.tsx`, `CategoryPage.tsx`, and `ProductDetail.tsx`.

### Phase 3: Storefront and checkout
- **Shop & Catalog Search (`src/pages/Shop.tsx`)**:
  - Real-time search by product name, description, and category.
  - Dynamic category filter pills.
  - Matching products count and empty search state with clear search button.
- **Dedicated Cart Page (`src/pages/CartPage.tsx`)**:
  - Full-page basket view with item thumbnails in arch masks, quantity adjustments, item deletion, and clear basket action.
  - Delivery fee logic dynamically evaluated based on `settings.delivery_fee` and `settings.free_delivery_above` (free delivery threshold messaging).
  - Same-day delivery badge with live cut-off time and Cash on Delivery terms.
- **Checkout Flow (`src/pages/Checkout.tsx`)**:
  - Form validation with `react-hook-form` and `zod`:
    - Customer Name (2-100 characters).
    - Phone number: Validated 11-digit Pakistani mobile (`03XXXXXXXXX`) with auto-normalization.
    - Area: Lahore neighborhood (2-100 characters).
    - Full delivery address (5-300 characters).
    - Optional special delivery notes (max 500 characters).
  - Anti-bot honeypot field (`website_trap`) hidden from legitimate users.
  - City fixed to Lahore with display badge.
  - Submits order securely through the `place_order` database RPC function (server computes all line items, subtotal, delivery fee, and total; client prices are never trusted).
  - Handles database exceptions gracefully (`store_closed`, `insufficient_stock`, `invalid_items`).
  - Clears Zustand cart upon confirmation and stores order receipt in `useOrderStore`.
- **Order Success Page (`src/pages/OrderSuccess.tsx`)**:
  - Displays generated order number (e.g. `#1001`), payment method (COD), recipient details, delivery address, and total in PKR.
  - Prominent "Confirm via WhatsApp" CTA with pre-filled message (`wa.me/<number>?text=Hi%20Nestora...`).
  - Direct links to Track Order and Continue Shopping.
- **Order Tracking (`src/pages/TrackOrder.tsx`)**:
  - Secure order lookup using `track_order` RPC (order number + 11-digit phone).
  - Visual 4-step progress stepper: `Order Placed → Confirmed → Out for Delivery → Delivered` (plus `Cancelled` state).
  - Friendly error card if order number or phone number does not match.
  - Direct WhatsApp link for live customer inquiries.
- **Policy & Content Pages**:
  - `About.tsx` (`/about`): Story of Nestora, Lahore local focus, 3 core promises.
  - `Contact.tsx` (`/contact`): Operating hours (9 AM - 9 PM), Lahore delivery coverage, WhatsApp direct chat, phone, email.
  - `Policies.tsx` (`/policies`): Delivery cutoffs, 7-day return terms for unopened items, cash on delivery terms.
- **Order Flow End-to-End Verification**:
  - Verified phone validation with 7 test cases (accepts 03XXXXXXXXX and +92 formats; rejects landlines, short, and long numbers).
  - Verified checkout form zod validation with valid and invalid payloads.
  - Verified delivery fee calculations under/over free threshold.
  - Verified WhatsApp link generation with URL encoding.
  - Verified `npm run lint` and `npm run build` pass with 0 errors.

### Phase 4: Admin portal & security verification
- **Code-Split Routing & Authentication**:
  - All admin pages code-split with `React.lazy` to keep the public storefront lightweight.
  - Supabase Auth email + password login (`/admin/login`) with `useAdminAuth` hook.
  - Route guard (`AdminGuard.tsx`) that verifies admin privileges via `is_admin()` RPC and redirects unauthorized visitors to `/admin/login`.
  - Admin layout (`AdminLayout.tsx`) with sidebar navigation, mobile drawer, store link, and logout.
- **Admin Dashboard (`AdminDashboard.tsx`)**:
  - Real-time KPIs: Today's orders count, today's revenue in PKR, new/pending orders badge, low-stock alerts ($\le 5$ units).
  - Recent orders feed with customer names, areas, status pills, and direct order view.
- **Products Catalog Management (`AdminProducts.tsx` & `AdminProductForm.tsx`)**:
  - Full product list with category filters, thumbnail previews, stock counts, active/inactive badges.
  - Inline active toggle and delete action with confirmation modal.
  - Product creation and editing form with client-side canvas WebP compression (max 1200px) and multi-image upload directly to Supabase storage bucket `product-images`.
- **Categories Management (`AdminCategories.tsx`)**:
  - Category list with product count indicators and active status pills.
  - Create and edit modal with automatic slug generator.
  - Sort order repositioning and visibility toggle.
- **Orders Desk (`AdminOrders.tsx`)**:
  - Order table with status filter pills (`all`, `new`, `confirmed`, `out_for_delivery`, `delivered`, `cancelled`).
  - Search by customer name, phone number, or order number.
  - Detail inspection modal displaying customer information, delivery address, notes, and itemized breakdown.
  - Status stepper transition controls enforcing database-level lock on final states (`delivered` and `cancelled` via `guard_final_status` trigger).
  - Customer WhatsApp direct chat button pre-filled with order status updates.
- **Printable Delivery Slip (`DeliverySlipModal.tsx`)**:
  - Clean, professional printable delivery slip (`@media print` optimized).
  - Includes store details, order number, customer name, phone, full address, notes, itemized packing list, COD collection amount, and receiver signature line.
- **Store Settings Management (`AdminSettings.tsx`)**:
  - Store open/closed toggle.
  - Same-day delivery cutoff time selector.
  - Delivery fee (PKR) and free delivery threshold configuration.
  - Customer support WhatsApp number setting.
- **Security & RLS Verification**:
  - Verified anonymous (logged-out) visitor security:
    - `supabase.rpc('is_admin')` returns `false`.
    - Direct table read `select * from orders` returns `[]` (RLS policy `admin_all_orders` blocks reads).
    - Direct table read `select * from order_items` returns `[]` (RLS policy `admin_all_order_items` blocks reads).
    - Direct table write `update settings` returns `null` (0 rows updated; RLS policy `admin_all_settings` blocks writes).
    - Direct table write `insert into products` fails with `new row violates row-level security policy for table 'products'`.
  - Verified logged-in non-admin security:
    - Public signup is disabled in Supabase Auth. Any authenticated user whose `auth.uid()` does not exist in `public.admins` receives `false` from `is_admin()` and is blocked by PostgreSQL RLS on all admin tables and views.
- **Build & Quality Gates**:
  - TypeScript types updated in `src/types/database.ts` to satisfy `@supabase/postgrest-js` `GenericSchema`.
  - Zero lint warnings (`npm run lint` clean).
  - Production build cleanly bundles with manual chunk splitting (`vendor`, `supabase`, and code-split admin chunks).

### Phase 5: Polish and performance
- **Lighthouse Mobile Audit & Optimizations**:
  - Ran automated mobile audit before and after implementing optimizations:
    | Category | Before Phase 5 | After Phase 5 | Delta |
    |---|:---:|:---:|:---:|
    | **Performance** | 93 | **99** | +6 |
    | **Accessibility** | 89 | **100** | +11 |
    | **Best Practices** | 100 | **100** | 0 |
    | **SEO** | 92 | **100** | +8 |
  - Core Web Vitals (Mobile):
    - First Contentful Paint (FCP): 1.9s -> **0.8s**
    - Largest Contentful Paint (LCP): 1.9s -> **0.8s**
    - Total Blocking Time (TBT): 270ms -> **140ms**
    - Cumulative Layout Shift (CLS): **0.002** (zero layout shifts)
    - Speed Index: 2.0s -> **1.0s**
- **SEO & Structured Data (`src/components/seo/SEOHead.tsx`)**:
  - Reusable head and metadata manager handling:
    - Page titles matching brand guidelines (`Page Name | Nestora`).
    - Standard and Open Graph meta tags (title, description, URL, image, site name, locale `en_PK`).
    - Twitter card tags (`summary_large_image`).
    - Canonical link injection for each route.
    - JSON-LD schemas:
      - `BabyStore` / `LocalBusiness` schema on homepage (Lahore opening hours, address, price range).
      - `Product` schema on product detail pages (offers, PKR currency, availability, description, image).
      - `BreadcrumbList` schema on category and product pages.
  - Added `public/robots.txt` (disallow `/admin`, link to sitemap).
  - Added `public/sitemap.xml` covering all public routes.
  - Enhanced `index.html` with non-blocking Google Fonts loading strategy (`media="print" onload="this.media='all'"`), preconnect hints, theme color, and initial Open Graph tags.
- **Accessibility & Contrast Pass (Score: 100)**:
  - Eliminated all nested interactive controls:
    - Upgraded `Button` component to support polymorphic rendering (`to` prop renders `<Link>`, `href` prop renders `<a>`, otherwise `<button>`).
    - Refactored 17 pages/components across storefront and admin to eliminate `<Link><Button>` wrapping patterns that violate WCAG 2.5.5 / Lighthouse target-size rules.
  - Fixed color contrast on all text elements:
    - `ProductCard.tsx` category text contrast increased to `text-cocoa/85` and compare price to `text-cocoa/75` (WCAG AA compliant).
    - `Home.tsx` Nestora guarantee banner text changed from `text-forest` to `text-cocoa` on `bg-sage-light` (contrast ratio $>8.5:1$).
  - Fixed WCAG 2.5.3 (Label in Name) on cart add buttons and footer WhatsApp links.
  - Fixed heading order hierarchy (`h1` -> `h2` -> `h3`) in `Footer.tsx` and all content pages.
  - Keyboard focus ring verified with `:focus-visible` offset in brand `forest` color.
- **Image Optimization & Layout Stability**:
  - Configured explicit `width`, `height`, `loading="lazy"`, and `decoding="async"` across all storefront images to eliminate layout shifts (CLS: 0.002).
- **Floating WhatsApp Support (`src/components/ui/FloatingWhatsApp.tsx`)**:
  - Sticky bottom-right floating WhatsApp button with subtle pulse indicator and tooltip.
  - Accessible `aria-label` with keyboard focus rings.
  - Automatically hidden on all `/admin/*` routes to avoid cluttering the management interface.
- **Error Boundaries & Offline Resilience**:
  - `ErrorBoundary.tsx`: Global React class error boundary presenting a gentle "Soft Cloud" fallback screen when errors occur, with "Try again" and "Back to home" actions.
  - `OfflineBanner.tsx`: Live network monitor (`navigator.onLine`) displaying a subtle sand banner when internet connection drops and confirming when reconnected.
- **404 Page Polish (`NotFound.tsx`)**:
  - Friendly Soft Cloud 404 screen with search shortcut, direct links to categories ("Baby care", "Mother care"), and "Back to home".

### Addendum Quick Fix: Admin login hardening & copy alignment
- Removed obsolete 'Public sign-ups are disabled' text from `/admin/login` card footer (aligned with Addendum 1 where customers can register accounts).
- Mapped Supabase Auth `email_provider_disabled` error variants to clear, owner-facing message: `"Email sign-in is turned off in Supabase settings"`.
- Ensured any signed-in non-admin (whether visiting `/admin/login` directly or redirected via `AdminGuard`) is automatically signed out and displayed `"This account is not an admin"`.
- Ensured non-admin credentials submitted on `/admin/login` are immediately signed out and display `"This account is not an admin"`.

### Addendum Phase A: Customer accounts
- **Customer Auth Architecture & Context (`src/context/CustomerAuthContext.tsx`, `src/hooks/useCustomerAuth.ts`)**:
  - Full Supabase Auth integration for customer sign-up, sign-in, sign-out, password reset, and profile management.
  - Implemented anti-bot honeypot and client-side throttle cooldown on sign-up.
  - Profile synchronizer auto-upserts `customer_profiles` table on sign-up and profile updates.
  - Live active orders counter queries orders in progress (`new`, `confirmed`, `out_for_delivery`).
- **Storefront Auth & Account Pages**:
  - `/signup` (`Signup.tsx`): Full name (2-100 chars), email, password (min 8 chars), optional Pakistani phone (`03XXXXXXXXX`), honeypot field, client-side throttle.
  - `/login` (`Login.tsx`): Email & password sign-in with clean error mapping, return-to-origin (`from` query/state parameter support), links to sign up and forgot password.
  - `/forgot-password` (`ForgotPassword.tsx`): Email submission sending password reset link via Supabase Auth.
  - `/reset-password` (`ResetPassword.tsx`): New password creation and confirmation with automatic redirect to account.
  - `/account` (`Account.tsx`): Guarded customer portal with tabbed interface:
    - **Profile**: Edit full name, mobile phone, Lahore neighborhood area, delivery address (saved to `customer_profiles`).
    - **Orders**: Active orders count badge and status preview (ready for Phase B order history).
    - Sign out action.
- **Route Guard (`src/components/auth/CustomerGuard.tsx`)**:
  - Protects customer routes (`/account`), redirecting unauthenticated visitors to `/login?from=/account`.
- **Navigation Integration**:
  - `Header.tsx`: "Sign In" link for guests; "Account" link with dynamic active orders count badge for authenticated customers.
  - `MobileNav.tsx`: "Sign In" and "Sign Up" buttons for guests; "My Account" (with active orders badge) and "Sign Out" for authenticated customers.
- **Checkout & Order Success Integration**:
  - `Checkout.tsx`:
    - Automatically pre-fills delivery name, phone, area, and address from `customer_profiles`.
    - Checkbox to "Save these delivery details to my profile".
    - Soft prompt for guests ("Sign in to track this order and leave reviews") without blocking guest checkout.
  - `OrderSuccess.tsx`:
    - Shows guest account promotion note highlighting that creating an account enables order tracking and verified product reviews.
- **Security & Owner Warnings**:
  - **Password Reset Rate Limits**: Supabase's built-in email service is rate-limited (typically ~3-4 emails per hour). The owner should configure custom SMTP in Supabase Auth settings for high-volume production reset emails.
  - **Bot Mitigation**: Honeypot and client-side throttling are implemented on `/signup`. Cloudflare Turnstile can be integrated as a future upgrade if bot accounts appear.

### Addendum Phase B: Order history and live tracking
- **Customer Orders List (`/account/orders`, `CustomerOrders.tsx`)**:
  - Dedicated order history view querying signed-in customer orders newest first.
  - Paginated at 10 orders per page with previous/next controls and total page indicator.
  - Shows order number, date, status pill, total in PKR, item count, and item thumbnail preview.
  - Gentle "Soft Cloud" empty state when no orders have been placed yet, with link to shop.
- **Customer Order Detail & Stepper Timeline (`/account/orders/:orderNumber`, `CustomerOrderDetail.tsx`, `OrderTimeline.tsx`)**:
  - Itemized order breakdown with product names, quantities, and prices.
  - Delivery recipient name, phone, area, and street address.
  - Payment method badge (Cash on Delivery) and total breakdown (subtotal, delivery fee, total).
  - Visual status stepper timeline (`Placed → Confirmed → Out for delivery → Delivered`) showing accurate timestamps from `created_at`, `confirmed_at`, `out_for_delivery_at`, and `delivered_at`.
  - For cancelled orders, displays a clear, accessible Soft Cloud cancelled alert with `cancelled_at` timestamp.
  - Delivered items display a "Write a review" action button (ready for Phase C review form).
  - WhatsApp direct support button pre-filled with order number for quick customer assistance.
- **Current Order Card (`CurrentOrderCard.tsx`, `Account.tsx`)**:
  - Mounted prominently at the top of `/account` whenever the customer has an active order (`new`, `confirmed`, `out_for_delivery`).
  - Displays order number, live status badge, item count, total in PKR, area, and direct link to order detail.
  - Updated `/account` "Orders" tab to show recent orders and direct link to full history.
- **Realtime Updates & Fallback Polling (`useCustomerOrders.ts`, `useCustomerOrderDetail.ts`)**:
  - Subscribes to Supabase Realtime channel `customer_orders_<uid>` on `public.orders` filtered by `user_id=eq.<uid>`.
  - Automatically refetches when the browser window regains focus (`window.addEventListener('focus')`).
  - Implements 30-second fallback polling interval while mounted with active orders.
- **Security & RLS Isolation Verification**:
  - Evaluated and verified two-customer account order isolation:
    - `orders` RLS policy `customer reads own orders` (`user_id = auth.uid()`): An authenticated customer queries `orders` and receives strictly their own rows. Direct queries for unowned order IDs return 0 rows.
    - `order_items` RLS policy `customer reads own order items`: Sub-queries for foreign order items return 0 rows.
    - Unauthenticated (guest) queries directly against `orders` and `order_items` return `[]` (RLS blocked). Guests track orders exclusively via the `track_order(p_order_number, p_phone)` RPC.
    - Realtime channel filters by user ID, ensuring foreign status updates are never pushed to another customer's client.

### Addendum Phase C: Reviews and the delivery popup
- **Data Layer & Types (`src/types/database.ts`, `src/lib/reviews.ts`)**:
  - Full TypeScript types for `reviews` table, `product_review_stats` view, and RPCs `has_purchased`, `submit_review`, `pending_review_items`, and `mark_review_prompt_seen`.
  - Queries strictly select explicit columns (`id, product_id, rating, title, body, reviewer_name, created_at`), never `select *`.
  - Frontend error mapping (`mapReviewError`) converts database exceptions (`not_authenticated`, `not_purchased`, `invalid_rating`) to clean, friendly text.
- **Accessible Star Rating Component (`StarRating.tsx`)**:
  - Supports display mode (fractional or rounded) and interactive picker mode (1 to 5 stars).
  - Keyboard accessible (`ArrowLeft`, `ArrowRight`, `ArrowUp`, `ArrowDown`, `Enter`, `Space`) with `role="radiogroup"` and ARIA labels.
  - Palette compliance: flat shapes in `forest` for filled, `sand`/`cocoa/20` for empty. Zero borders, zero gradients.
- **Review Card & Listing (`ReviewCard.tsx`, `ProductReviewsSection.tsx`)**:
  - Displays reviewer name exactly as stored in database (`reviewer_name`, e.g. "Ayesha K.").
  - Small "Verified purchase" pill badge (`bg-sage-light text-forest text-xs font-bold`).
  - Star rating, formatted date, optional title, and optional review text.
  - Paginated review list with "Show more reviews" button.
- **Product Page Review Gating & Form (`ReviewForm.tsx`, `ProductDetail.tsx`)**:
  - Rating summary card displaying average rating from `product_review_stats` view and total verified reviews count.
  - Triple-gated review submission form:
    - Signed out: Soft prompt "Sign in to review products you have received" linking to `/login?from=/product/:slug#reviews`.
    - Signed in, not purchased: Policy notice "Only customers who received this product can review it."
    - Signed in, verified delivery: Active review form with 1-5 star picker, optional title (max 100), and optional body (max 1000).
    - If customer previously reviewed: Prefills rating, title, and body with "Update Review" action.
- **Storefront & Catalog Ratings Integration (`ProductCard.tsx`, `Shop.tsx`, `CategoryPage.tsx`, `Home.tsx`)**:
  - Single-query batch fetching via `useReviewStats(productIds)` against `product_review_stats` view.
  - Displays average stars and count on product cards across Home, Shop, and Category pages when `rating_count > 0`.
- **Global Post-Delivery Review Popup (`DeliveryReviewPromptModal.tsx`, `useDeliveryReviewPrompt.ts`, `App.tsx`)**:
  - Mounted globally in storefront shell (`never in /admin, never during checkout`) for authenticated customers.
  - Triggered on app load after sign-in, on window focus, and on Realtime `UPDATE` events on `orders` where `status = 'delivered'`.
  - Calls `pending_review_items()` and groups delivered items by order, presenting the most recent delivered order.
  - Prompts: "Your order #<number> was delivered. How were the products?" with arch-masked image, name, 1-5 star picker, and optional comment.
  - "Submit Feedback": submits ratings via `submit_review`, displays thank-you confirmation, and calls `mark_review_prompt_seen(orderId)`.
  - "Maybe later", "X" button, or Esc: calls `mark_review_prompt_seen(orderId)` so the popup is never shown again for this order.
  - Accessibility: focus trap, Esc dismissal, focus restore on close, `aria-modal="true"`.
- **Security & Phase C Verification (Automated Test Suite)**:
  - Verified customer without delivered order cannot review (`has_purchased` returns false; `submit_review` throws `not_purchased`).
  - Verified unauthenticated visitors cannot call `submit_review` or `pending_review_items` (Postgres permissions revoked).
  - Verified direct INSERT on `reviews` table is rejected by RLS (reviews can only be submitted via `submit_review`).
  - Verified popup triggers only when `status = 'delivered'` and `review_prompt_seen_at is null`.
  - Verified popup dismissal calls `mark_review_prompt_seen`, setting `review_prompt_seen_at = now()` so subsequent checks return 0 rows.

## In progress

- (nothing - Phase C complete)

## Next

- **Addendum Phase D: Admin reviews (section 6)**
  - Reviews management page (`/admin/reviews`) with product, rating, and visibility filters, search text, and Hide/Show/Delete actions.
  - Admin orders list and detail: customer account vs guest indicators and timeline timestamps.
  - Admin dashboard KPI: new reviews count (last 7 days).
  - Security verification: non-admin signed-in customer cannot hide or delete reviews.

## Questions for the owner

- **Confirm email setting**: In Supabase Dashboard -> Authentication -> Sign In / Providers -> Email, please ensure **"Confirm email: OFF"** is toggled (as specified in `ADDENDUM_accounts_reviews.md` Section 0 Step 3). Leaving it ON causes Supabase's built-in email sender to hit its default rate limit (3 emails/hour) on sign-ups.
- **Database Catalog Seeding**: Please execute `supabase/seed.sql` in the Supabase SQL Editor if you have not already done so. The `place_order` database RPC enforces that order items reference active products in `public.products`; having the 8 sample products populated in `public.products` enables live end-to-end checkout testing.

## How to test what exists

1. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`.
2. **Test Customer Accounts (Phase A)**:
   - Navigate to `/signup`: create an account with Name, Email, Password, and optional mobile number.
   - Verify profile automatically saved to `customer_profiles` table.
   - Navigate to `/account`: test editing address, area, and phone number, and test "Save Profile Details".
   - Test `/login`: log in with customer credentials and verify redirect back to requested page.
   - Test `/forgot-password`: enter email and verify reset link confirmation.
   - Test `/checkout`: verify name, phone, area, and address prefill automatically when signed in, and verify "Save these delivery details to my profile" checkbox.
   - When logged out, visit `/checkout` and verify soft guest prompt ("Sign in to track this order...").
3. **Test Customer Order History & Tracking (Phase B)**:
   - Sign in as a customer and navigate to `/account`.
   - If an active order exists, verify the "Current Order" card appears at the top with status badge, item count, and link to track.
   - Navigate to `/account/orders`: verify list of past orders paginated at 10 per page with order number, date, status, total, and item count.
   - Click "View Details" on an order or visit `/account/orders/:orderNumber`:
     - Verify visual status timeline stepper (`Placed → Confirmed → Out for delivery → Delivered`).
     - Verify itemized list, delivery address, and COD payment method.
     - For delivered items, verify "Write a review" button is present.
     - Verify "Need help with this order? Chat on WhatsApp" button pre-fills the message with the order number.
4. **Test Reviews & Delivery Popup (Phase C)**:
   - **Gating for non-purchased customers**:
     - Navigate to any product page (e.g. `/product/diaper-rash-cream`).
     - If logged out, observe "Sign in to review products you have received" banner with button to login.
     - If logged in as a customer without a delivered order of this product, observe "Verified Purchase Policy: Only customers who received this product can review it."
     - Verify that calling `submit_review` without a delivered order is rejected with `not_purchased` error.
   - **Delivered Order Review Flow**:
     - Once an order containing the product is marked `delivered` by admin, visit the product page: observe active review form.
     - Submit a star rating (1-5), optional title, and optional comment: observe immediate submission and update to review list and rating summary.
     - If the customer already reviewed, observe form pre-fills with previous rating and says "Update Review".
   - **Global Post-Delivery Popup**:
     - When an authenticated customer has an order delivered in the last 30 days that has not yet been reviewed or dismissed, observe the popup automatically appears on app load or window focus ("Your order #<number> was delivered. How were the products?").
     - Verify each product in the order displays an arch image, name, 1-5 star picker, and optional comment.
     - Test dismissal: click "Maybe later", "X", or press Escape. Verify the popup closes, calls `mark_review_prompt_seen`, and **does not reappear** on page refresh, window focus, or app load.
     - Verify popup is never rendered on `/admin/*` or `/checkout`.
5. **Test Order Tracking for Guests**:
   - Navigate to `/track-order`.
   - Enter phone and order number to check order progress via `track_order` RPC.
6. **Test Storefront & Catalog**:
   - Go to `/shop`. Type in the search box (e.g. "wash", "diaper", "butter") and observe instant live filtering.
   - Click category pills ("Mother care", "Baby care") to test filtering.
   - Observe star ratings and review counts on product cards when `rating_count > 0`.
7. **Test Full Cart & Drawer**:
   - Click "Add to cart" on any product.
   - Click the header cart button: adjust quantity with `+` / `-`, or remove an item.
   - Click "View Full Basket" or navigate to `/cart`: observe full basket summary, delivery fee calculation, and free delivery threshold.
8. **Test Admin Portal Authentication & Guard**:
   - Navigate to `/admin`: verify redirection to `/admin/login`.
   - Log in with valid admin credentials.
   - Verify dashboard, catalog, orders desk with status controls, printable delivery slip, and store settings.
9. **Verify RLS Security & Isolation**:
   - Each customer sees only their own orders at `/account/orders` and `/account/orders/:orderNumber`.
   - Direct query to another customer's order ID returns 0 rows.
   - Sub-query to order items of another customer's order returns 0 rows.
   - Anon queries to `orders` and `order_items` return empty results.
   - Anon queries to `submit_review` and `pending_review_items` are denied.
10. **Verify Lint & Production Build**:
    ```bash
    npm run lint
    npm run build
    ```

## Handoff log

| Date | Agent | What changed | State of the build |
|---|---|---|---|
| 2026-11-22 | Antigravity | Phase 0 setup: Vite + React + TS + Tailwind tokens + fonts + brand/copy configs + formatters | Clean build |
| 2026-11-22 | Antigravity | Phase 1: Shared UI components, layout shell, home page, sample data, and routes | Clean build |
| 2026-11-22 | Antigravity | Phase 2: Database types, typed Supabase client, dev seed.sql (2 categories, 8 products), data hooks, and live data integration | Clean build |
| 2026-11-22 | Antigravity | Phase 3: Storefront search, dedicated cart page, checkout via place_order, order success with WhatsApp confirmation, order tracking via track_order, policy pages, and end-to-end testing | Clean build (`npm run build` and `npm run lint` pass with 0 errors) |
| 2026-11-22 | Antigravity | Phase 4: Admin portal (/admin, /admin/login, dashboard, products CRUD, WebP upload, categories, orders desk, printable delivery slip, settings), AdminGuard route guard, and RLS security verification | Clean build (`npm run build` and `npm run lint` pass with 0 errors) |
| 2026-11-22 | Antigravity | Phase 5: SEO metadata & JSON-LD schemas, image lazy loading, WCAG AA accessibility audit (100 a11y score), floating WhatsApp button, error boundary, offline banner, and Lighthouse 99/100/100/100 mobile scores | Clean build (`npm run build` and `npm run lint` pass with 0 errors) |
| 2026-11-22 | Antigravity | Addendum Quick Fix: Removed 'Public sign-ups are disabled' from admin login, mapped email_provider_disabled error, enforced signed-in non-admin signout with 'This account is not an admin' message | Clean build (`npm run build` and `npm run lint` pass with 0 errors) |
| 2026-11-22 | Antigravity | Addendum Phase A: Customer accounts (/signup, /login, /forgot-password, /reset-password, /account), customer_profiles sync, checkout prefill & profile save, guest prompts, and navbar integration | Clean build (`npm run build` and `npm run lint` pass with 0 errors) |
| 2026-11-22 | Antigravity | Addendum Phase B: Order history (/account/orders), order detail (/account/orders/:orderNumber) with visual timeline stepper, active order card on /account, Supabase Realtime + focus refetching + 30s polling fallback, and two-customer isolation verification | Clean build (`npm run build` and `npm run lint` pass with 0 errors) |
| 2026-11-22 | Antigravity | Addendum Phase C: Reviews & delivery popup (sections 4 & 5). StarRating, ReviewCard, ProductReviewsSection with purchase gating (has_purchased), ReviewForm (submit_review), product_review_stats on cards, and DeliveryReviewPromptModal with dismissal tracking (mark_review_prompt_seen) | Clean build (`npm run build` and `npm run lint` pass with 0 errors) |

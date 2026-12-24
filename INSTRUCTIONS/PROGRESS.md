# Progress log

Every agent: read `BRIEF.md` first, then this file. Update this file before you stop, even if you stopped early because your usage limit ran out. Keep entries short and factual.

## Current phase

Addendum 5 Complete (Phases H & I): Subcategory Tiles (`CategoryTile`, `CloudBase`), Mobile Category Page, Admin Category Image Upload & Responsive QA (0 FAILs, 0 Warnings)

## Done

### Addendum 5: Subcategory Tiles & Mobile Category Page (Phases H & I)
- **Shared Tile Components (`src/components/ui/CloudBase.tsx`, `src/components/ui/CategoryTile.tsx`, `src/index.css`)**:
  - Replaced `ArchTile` with a single shared `CategoryTile` + `CloudBase` implementation matching `INSTRUCTIONS/category-tiles.html` down to exact ratios and CSS values (`aspect-ratio: 3 / 4`, elliptical arch radius `50% 50% 24px 24px / 37.5% 37.5% 24px 24px`, 4-colour cycle `#FBE3D2`, `#D5E0CF`, `#F6CDB5`, `#F0E4D4`, `color-mix(in srgb, var(--tile) 55%, white)` cloud fill, `mix-blend-multiply` bottom-aligned product image, 2-line centered bold cocoa label, 3px forest `:focus-visible`, and `prefers-reduced-motion`-safe 4px hover lift).
  - Flat colours only: verified zero borders, zero gradients, zero shadows, and zero arrow chips.
  - Added `CategoryTileSkeleton` (flat sand arch) to prevent layout shift during loading.
  - Removed obsolete `src/components/ui/ArchTile.tsx` and `src/components/home/EverydayNeedIllustrations.tsx`.
- **Single-Query Image Fallback Chain (`src/lib/api.ts`, `src/hooks/useData.ts`)**:
  - Implemented `getCategoryTileFallbackData()` and `useCategoryTileImages()` issuing ONE extra query per page (`products` where `category_id in (...)`, `is_active = true`, `stock > 0`, newest first).
  - Fallback order: `categories.image_url` -> newest active in-stock product image (including child subcategories for parent tiles) -> crescent-moon + cloud brand illustration (also triggered on image `onError`).
- **Category & Subcategory Page Mobile Upgrade (`src/pages/CategoryPage.tsx`, `src/components/ui/ProductCard.tsx`)**:
  - Single-line breadcrumb `Home / Shop / <current>` with 44px tap targets and ellipsis truncation on long names.
  - Responsive `clamp(1.75rem, 6.5vw, 2.5rem)` heading with `break-words`.
  - Intro line `"Shop {Category} by need"` (hidden when there are no subcategories).
  - Shared `CategoryTile` grid directly under heading (2 cols on phone, 3 at 640px, `auto-fill minmax(10.5rem, 1fr)` at 1024px+).
  - Product grid below: 2 columns on phone (`compactOnMobile` layout in `ProductCard`), 3 at 768px, 4 at 1024px+.
  - Single-row horizontal scroll sibling pills on subcategory pages.
- **Homepage Section 04 Upgrade (`src/components/home/EverydayNeedsSection.tsx`)**:
  - Switched from custom flat illustration tiles to shared `CategoryTile` (2 cols phone, 3 cols desktop) with automatic fallback to categories with the most active products.
- **Admin Category Image Upload (`src/admin/pages/AdminCategories.tsx`, `src/admin/lib/adminApi.ts`)**:
  - Added Image field to the Add/Edit Category form with file picker + drag-and-drop (JPG, PNG, WebP up to 5 MB).
  - Browser-side resize to max 800px WebP (`compressImageToWebP(file, 800)`) and upload to `product-images` bucket under `categories/<categoryId>-<timestamp>.webp`.
  - Live preview rendered with the real `CategoryTile` component; supports unsaved new categories (uploads after row creation) and Remove image (sets `image_url` to `null` and best-effort deletes old storage object after save).
- **Verification**:
  - `npm run lint` and `npm run build` passed with 0 errors.
  - `node scripts/responsive-check.mjs --base http://localhost:5173 --routes "/,/category/baby-care,/category/mother-care,/category/diapers-wipes"` passed with **Total FAIL: 0 | Total Warnings: 0** across 360px, 390px, 768px, 1024px, and 1440px.
  - Reviewed 390px, 768px, and 1440px screenshots side by side against `INSTRUCTIONS/preview-390.png` and `INSTRUCTIONS/preview-1280.png`.

### Addendum 4: Homepage Blueprint (Step 3: Sections 11 to 16)
- **Section 11: Customer Reviews (`src/components/home/CustomerReviewsSection.tsx`)**:
  - Cream background (`bg-cream`) with soft-wave divider.
  - Queries real visible reviews with 4-5 stars and text via `fetchHomepageReviews(6)` in `src/lib/reviews.ts`.
  - Computes summary rating and total count across products via `fetchOverallReviewStats()`.
  - **Strict honest data rule**: Completely auto-hides if fewer than 3 reviews exist. Never shows placeholders.
  - Individual review cards in soft alternating background blocks with star ratings, quotes clamped to 4 lines with "Read more", reviewer names, product links, and "Verified purchase" badges.
  - Horizontal scroll-snap with card peek on phone, 3-column grid on desktop.
- **Section 12: A Note from Nestora (`src/components/home/BrandNoteSection.tsx`)**:
  - Calm, centered section on light peach (`bg-peach-light/40`) with crescent-moon shape.
  - Fraunces serif typography rendering brand promise copy from `homeConfig.brandNote`.
  - Honest sign-off ("The Nestora team") and "Read our story" CTA to `/about`.
- **Section 13: Frequently Asked Questions (`src/components/home/FaqSection.tsx`)**:
  - Accessible accordion using native `<details>` and `<summary>` in soft sand blocks (`bg-sand/70`).
  - Zero borders, zero gradients, 2 columns on desktop, 1 column on phone.
  - Injects Google-compliant `FAQPage` JSON-LD schema generated from `homeConfig.faq.items`.
  - Direct WhatsApp link at the bottom ("Still have a question? Ask on WhatsApp").
- **Section 14: Instagram Feed (`src/components/home/InstagramFeedSection.tsx`)**:
  - Checks `brand.instagramHandle` and `posts.length >= 6`.
  - Zero third-party scripts or iframes. Auto-hides safely until an active Instagram handle and 6 posts exist.
- **Section 15: WhatsApp Support CTA (`src/components/home/WhatsAppSupportSection.tsx`)**:
  - Light sage band (`bg-sage-light/60`) with arch shape and direct customer support copy.
  - Formats phone cleanly as `+92 300 1234567` (using `formatPhoneDisplay`).
  - Primary button in brand forest green ("Chat with us on WhatsApp"), opening `wa.me` with pre-filled message.
- **Section 16: Footer (`src/components/layout/Footer.tsx`)**:
  - Cocoa background (`bg-cocoa text-cream`) with cloud divider above (`#3B2F2A`).
  - 4 responsive columns: Brand (logo, description, Lahore same-day badge, Cash on Delivery mention), Shop (all departments & categories), Help (Track Order, Delivery & Returns, Contact, WhatsApp direct), and Customer Account (My Account, Order History, Reviews, Sign In).
  - Policies row: Delivery and Returns, Privacy Policy, Terms of Service.
  - **Strict rule verified**: Removed all admin links from public footer.
- **Verification**: Clean lint (`npm run lint`) and production build (`npm run build`) pass with 0 errors.

### Addendum 4: Homepage Blueprint (Step 2: Sections 06 to 10)
- **Section 06: A Little Care for Mom Too (`src/components/home/MomCareSection.tsx`)**:
  - Light peach background (`bg-peach-light/50`) with wave divider.
  - Large arch image mask and warm copy ("A little care for mom too / You look after everyone else. Here are gentle essentials crafted just for your comfort and recovery.").
  - Displays 3-4 mother-care products excluding any products already shown in Section 05.
  - Button "Shop Mother Care" linking to `/category/mother-care`.
  - Honest rule: auto-hides completely if fewer than 3 mother-care products remain.
  - Tracks rendered mother-care product IDs to exclude from Section 09.
- **Section 07: The Nestora Promise (`src/components/home/PromiseSection.tsx`)**:
  - Sand background (`bg-sand`) with wave divider.
  - Four soft trust blocks in different arch/blob shapes (`arch-top`, `blob`, `arch-bottom`, `pill`) with alternating soft background colors:
    1. Same-day delivery in Lahore, by our own team.
    2. Cash on Delivery: pay when it arrives.
    3. Gentle everyday essentials: carefully chosen, and we don't sell medicines.
    4. Real help on WhatsApp: talk to a person.
  - Zero icon-circles, zero borders, zero gradients. 4 columns on desktop, 2 columns on phone.
- **Section 08: How Nestora Works (`src/components/home/HowItWorksSection.tsx`)**:
  - Cream background (`bg-cream`) with cloud divider.
  - Four steps with large soft numerals (1 to 4) on colored blobs joined by curved directional shapes:
    1. Choose your essentials: browse mother care and baby care.
    2. Place your order: no payment needed now.
    3. We deliver today: our own team, within Lahore.
    4. Pay on delivery: and tell us how it went.
  - Horizontal 4-column layout on desktop, stacked on mobile.
- **Section 09: Featured Essentials (`src/components/home/FeaturedEssentialsSection.tsx`)**:
  - Light sage background (`bg-sage-light/40`) with cloud divider.
  - Active in-stock products with `is_featured = true`, newest first.
  - **Strict duplicate elimination**: excludes all products shown in Section 05 (Bestsellers) and Section 06 (Mother care).
  - Honest rule: auto-hides completely if fewer than 3 products remain.
  - Horizontal scroll-snap row with card peek on phone, desktop arrow controls, and "View All Products" CTA.
- **Section 10: Same-Day Delivery CTA (`src/components/home/SameDayDeliveryCtaSection.tsx`)**:
  - Forest green block (`bg-forest text-cream`) with decorative cloud and crescent-moon shapes.
  - Headline: "Order today, get it today".
  - Dynamic cutoff messaging: reads `settings.same_day_cutoff` and formats friendly (e.g. `6:00 PM`). Automatically adjusts text based on whether current Lahore time is before or after the daily cutoff.
  - Dynamic delivery fee badge: reads `settings.delivery_fee` and `settings.free_delivery_above` (e.g. `Delivery Rs. 200 · Free delivery above Rs. 2,500`).
  - Secondary peach button on dark ("Shop Now") and "Check Delivery Area" button with toggleable local coverage note.
- **Verification**: Clean build verified (`npm run build` passes with zero errors).

### Addendum 4: Homepage Blueprint (Step 1: Sections 01 to 05)
- **Content Configuration (`src/config/home.ts`)**:
  - Centralized all copy, tile lists, trust points, steps, FAQs, brand notes, Instagram metadata, and footer configurations. Nothing hard-coded in JSX.
  - Integrated dynamic values from `settings` and `brand.ts`.
- **Custom Flat Illustrations (`src/components/home/EverydayNeedIllustrations.tsx`)**:
  - Designed flat SVG vector illustrations matching the brand palette for all 6 everyday needs: Diapers & wipes, Feeding, Bath & skin care, Baby clothing, Maternity care, and Nursing.
- **Section 01: Announcement Bar + Navigation (`src/components/layout/Header.tsx`)**:
  - Forest green background (`bg-forest text-cream`) with "Same-day delivery in Lahore · Cash on Delivery" and dynamic WhatsApp link.
  - Handles `settings.store_open === false` ("We're not taking orders right now").
  - Responsive layout wraps gracefully on mobile without horizontal overflow.
  - Sticky navigation bar with category dropdowns, account badges, search, and cart counter.
- **Section 02: Hero Section (`src/components/home/HeroSection.tsx`)**:
  - Soft peach block with cloud and crescent-moon decorative shapes.
  - Single `h1` "Gentle care for mother and baby" + supporting line + primary CTA ("Shop essentials") + secondary CTA ("Ask on WhatsApp").
  - Trust chips: "Same-day in Lahore", "Cash on Delivery", "Direct Care Team".
  - Arch-masked visual illustration with soft bottom `CloudDivider`.
- **Section 03: Shop by Category (`src/components/home/CategoriesSection.tsx`)**:
  - Cream background, 2 large alternating arch tiles (`arch-top` vs `arch-bottom`) for top-level categories.
  - Soft sand skeleton blocks while loading; auto-hides if error or 0 categories.
- **Section 04: Shop by Everyday Needs (`src/components/home/EverydayNeedsSection.tsx`)**:
  - Light sage section (`bg-sage-light/50`) with wave divider.
  - 6 visual tiles linking to subcategories/categories with custom flat illustrations and mixed shapes (`arch-top`, `blob`, `arch-bottom`, `pill`).
  - Auto-hides if fewer than 3 tiles resolve against active database categories.
  - Responsive grid: 3 columns on desktop, 2 columns on phone.
- **Section 05: Bestsellers (`src/components/home/BestsellersSection.tsx`)**:
  - Connected to `get_bestsellers` RPC via `getHomepageBestsellers(8)` in `src/lib/api.ts`.
  - **Honest title rule**: Displays "Bestsellers" only when $\ge 4$ real sellers returned; otherwise displays "New arrivals" with newest in-stock products.
  - Product cards in arch masks on light-peach blocks with star ratings and quick "Add to cart" that opens drawer and shows "Added".
  - Phone: horizontal scroll-snap row with card peek; Desktop: arrow controls and grid.
  - Tracks rendered product IDs to exclude from Sections 06 and 09.
  - Verified clean TypeScript compilation and production build (`npm run build`).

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

### Addendum Phase D: Admin reviews, orders account indicators & metrics
- **Admin Reviews Management (`AdminReviews.tsx`, `/admin/reviews`)**:
  - Dedicated moderation desk code-split with `React.lazy` under `AdminGuard`.
  - Comprehensive filtering controls:
    - Product filter dropdown (populated from `getAdminProducts`).
    - Star rating filter (All, 5, 4, 3, 2, 1).
    - Store visibility filter (All, Visible on Storefront, Hidden from Storefront).
    - Live search input matching reviewer name, review title, review body, and product title.
  - Review feed displaying product thumbnail in arch mask, reviewer name, "Verified Purchase" badge, star rating, timestamps, title, and body.
  - Moderation actions:
    - **Hide / Show toggle**: Updates `is_visible` via `setReviewVisibility()`. Hidden reviews immediately disappear from public product pages and from the `product_review_stats` view automatically.
    - **Delete action**: Permanently removes review via `deleteAdminReview()` with confirmation modal dialog.
  - Soft Cloud compliance: zero borders, zero gradients, zero static shadows. Solid `bg-sand`, `bg-cream`, and pill buttons.
- **Admin Orders List & Detail Enhancements (`AdminOrders.tsx`)**:
  - Added customer account indicator (`Customer Account` vs `Guest Checkout`) pill badges in orders list items and detail headers based on `user_id`.
  - Added dedicated Status Timestamps card displaying exact timeline times: `Placed`, `Confirmed` (`confirmed_at`), `Out for Delivery` (`out_for_delivery_at`), and `Delivered` / `Cancelled` (`delivered_at` / `cancelled_at`).
- **Admin Dashboard KPI (`AdminDashboard.tsx`, `adminApi.ts`)**:
  - Added "New Reviews (7d)" metric card querying count of reviews submitted in the past 7 days (`gte('created_at', sevenDaysAgoIso)`).
  - Upgraded metrics grid to a responsive 4-card layout on desktop and tablet.
- **Admin Navigation (`AdminLayout.tsx`)**:
  - Added "Reviews" navigation item with `Star` icon in desktop sidebar and mobile navigation drawer.
- **Security Verification (RLS Audit & Security Suite)**:
  - Verified `is_admin()` returns false for unprivileged users.
  - Verified non-admin signed-in customers CANNOT hide reviews: direct `UPDATE` on `public.reviews` is blocked by RLS (0 rows affected; no customer update policy exists).
  - Verified non-admin signed-in customers CANNOT delete reviews belonging to other users: `customer deletes own review` policy strictly restricts deletion to `user_id = auth.uid()`.
  - Verified hidden reviews (`is_visible: false`) are inaccessible to non-admins (`public reads visible reviews` requires `is_visible`).

### Addendum 2 Phase E: Subcategories Architecture
- **Database Model & Types (`003_subcategories_claim_review_center.sql`, `src/types/database.ts`)**:
  - `parent_id` column on `categories` referencing top-level `categories(id)` (`on delete restrict`).
  - Database trigger `guard_category_parent()` enforcing two-level limit (`category_depth`), prohibiting categories with children from becoming subcategories (`category_has_children`), and prohibiting self-parenting (`category_parent_self`).
  - Public visibility policy: `(is_active and public.parent_category_active(parent_id)) or public.is_admin()`, ensuring hiding a parent category automatically hides its subcategories from public storefront.
  - Sibling sort order: `sort_order` is scoped per parent.
- **Admin Categories Desk (`src/admin/pages/AdminCategories.tsx`, `src/admin/lib/adminApi.ts`)**:
  - Top-level categories listed with indented subcategories rendered using solid color blocks (`bg-peach-light/50`, `bg-sand/40`), strictly without lines or borders.
  - Parent rows feature a "+ Sub" action button that pre-selects the parent in the subcategory form.
  - Sibling reordering: Move Up/Down swaps `sort_order` strictly among siblings with the same `parent_id`.
  - Parent Category select: options include "None (Top-Level Category)" plus top-level categories. If an edited category already has children, the select is disabled with explanation: *"This category has subcategories, so it can't become one."*
  - Friendly error mappings: `category_depth`, `category_has_children`, `category_parent_self`, `duplicate slug`, and foreign key delete errors (*"Move or delete its subcategories first."*).
  - Deletion modal: Warns if category has active products that they will become uncategorised.
- **Admin Product Form (`src/admin/pages/AdminProductForm.tsx`)**:
  - Category selector grouped by parent department with subcategories indented (`↳ Subcategory`), allowing selecting either the parent directly or any of its subcategories.
- **Storefront Navigation (`Header.tsx`, `MobileNav.tsx`)**:
  - **Desktop Header**: Top-level departments rendered with floating hover/focus dropdown (`shadow-floating`, `bg-cream`, rounded-2xl, no borders) listing child subcategories and "All [Department]".
  - **Mobile Drawer**: Interactive accordion allowing parents to expand/collapse subcategories with solid pastel blocks.
- **Storefront Pages (`CategoryPage.tsx`, `Shop.tsx`, `ProductDetail.tsx`, `Home.tsx`)**:
  - `/category/:slug` for parent: Breadcrumbs (`Shop › Parent`), subcategory tiles in alternating organic arch shapes (`ArchTile`), and unified product grid showing items from the parent AND all child subcategories (`category_id in (...)`).
  - `/category/:slug` for subcategory: Breadcrumbs (`Shop › Parent › Child`), its specific products, and sibling subcategory soft pills.
  - `/shop`: Grouped department filter pills and expandable subcategory tray. Selecting a parent includes all child products. URL syncs with `?category=slug`.
  - `/product/:slug`: Dynamic breadcrumb displaying `Parent › Subcategory › Product Name`.
  - Home: Category arch tiles display top-level departments only (`!c.parent_id`).
- **Security & RLS Verification (`scripts/verify-phase-e.cjs`)**:
  - Verified `parent_category_active(parent_id)` policy: inactive/hidden parent returns false and hides subcategories on storefront.
  - Verified customer accounts (non-admin) CANNOT insert, update, or delete categories (blocked by RLS, `is_admin() === false`).
  - Verified clean build (`npm run lint` and `npm run build` pass with 0 errors).

### Phase F: Order history and guest order claim (Addendum 2 Section 2)
- **Signed-in Customer Order Flow**:
  - `place_order` database RPC links order with `user_id = auth.uid()`.
  - On successful checkout, dispatches `nestora_order_placed` and refreshes active orders count.
  - Customer order history (`useCustomerOrders`) listens to `nestora_order_placed` and immediately refetches; new orders (status `'new'`) appear immediately without requiring manual reload.
  - `/order-success/:orderNumber` detects authenticated session and renders "View this order" CTA button leading directly to `/account/orders/:orderNumber`.
- **Guest Order Claim System (`src/lib/orderClaims.ts`)**:
  - `place_order` returns `o_claim_token` (single-use 32-character hex token generated via `encode(gen_random_bytes(16), 'hex')` for guest orders, `null` for signed-in).
  - Secret token is safely persisted in browser `localStorage` under `nestora_pending_claims` as `[{ order_number, claim_token }]`.
  - Claim token is strictly never exposed in UI text or URL parameters.
- **Guest Order Success Promotion (`OrderSuccess.tsx`)**:
  - Displays prompt card: "Sign in or create an account to see this order in your history and leave reviews later."
  - Provides "Sign In" and "Create Account" buttons with `?from=/order-success/:orderNumber` query parameter so the user seamlessly returns after authentication.
- **Claim Processing & Soft Cloud Toast (`CustomerAuthContext.tsx` & `src/context/ToastContext.tsx`)**:
  - On session restore (`initAuth`), auth state change (`onAuthStateChange`), login (`signIn`), or signup (`signUp`), calls `claim_order(order_number, claim_token)` for each pending claim.
  - Claim entries are pruned from `localStorage` on `true` (success) or `false` (already claimed or invalid token); retained only on temporary network failure.
  - On any successful claim (`true`), dispatches `nestora_order_claimed`, refreshes active orders, and presents a Soft Cloud floating toast notification: `"Order #<number> was added to your account"`.
- **Two-Account Security Isolation**:
  - Verified database contract: `claim_order` requires `auth.uid() is not null`, validates token length >= 16, updates `user_id = auth.uid()` and immediately clears `claim_token = null`.
  - When a second account attempts to claim the same order using the claim token, the query matches 0 rows (`user_id is null and claim_token = p_claim_token` is false) and returns `false`, preventing unauthorized account association or order theft.
  - Anonymous callers are strictly denied execute permissions on `claim_order` (PostgreSQL error 42501).

### Phase G: Review center in the account (Addendum 2 Section 3)
- **Review Center Page (`/account/reviews`, `src/pages/CustomerReviews.tsx`)**:
  - Gated under `CustomerGuard` for authenticated customers.
  - Linked from account menu with small count badge of reviews waiting.
  - Shared account tab bar (`Profile`, `Orders`, `Reviews`) with active orders and pending reviews badges.
  - **"To review" Tab (`reviewable_items()`)**:
    - Lists every delivered product the customer has not yet reviewed, with no time limit (one row per product).
    - Each row displays: product image in Soft Cloud arch mask (`rounded-b-2xl rounded-t-3xl bg-sage-light p-1`), product name, "Delivered <date> · Order #<number>", and a "Write review" CTA button.
    - Clicking "Write review" opens `WriteReviewModal` for fast in-place review submission via `submit_review`.
    - Upon submission, row moves automatically to "My reviews".
    - Empty state: "You're all caught up".
  - **"My reviews" Tab**:
    - Lists customer's submitted reviews, newest first, with embedded product details (`name, slug, images`).
    - Displays rating stars, submission date, review title and body.
    - If `is_visible` is false, displays "Hidden by the store" notice.
    - Actions:
      - **Edit**: opens `WriteReviewModal` with pre-filled rating, title, and body; calls `submit_review` again (upserts on conflict `(product_id, user_id)`).
      - **Delete**: deletes review via `deleteCustomerReview(id)` (allowed under RLS policy `customer deletes own review` using `user_id = auth.uid()`). Product immediately returns to "To review" list.
    - Empty state: "Your reviews will appear here".
- **Order Detail Page Review Actions (`CustomerOrderDetail.tsx`)**:
  - When order status is `delivered`, queries customer reviews for all delivered items.
  - Items already reviewed display "Reviewed · Edit" button.
  - Unreviewed items display "Write review" button.
  - Directly opens `WriteReviewModal` in-place and re-fetches review state on completion.
- **Delivery Popup Reminder (`DeliveryReviewPromptModal.tsx`)**:
  - Popup updated to explicitly state: "You can review any time from Account → Reviews."
  - Dismissing or choosing "Maybe later" marks prompt seen via `mark_review_prompt_seen` without losing the ability to write reviews later from Account → Reviews (since `reviewable_items()` ignores `review_prompt_seen_at` and the 30-day window).
- **Navigation Badges (`Header.tsx`, `MobileNav.tsx`, `Account.tsx`, `CustomerOrders.tsx`)**:
  - Account menu and tab bars show a count badge of reviews waiting (`pendingReviewsCount`) derived from `reviewable_items()`.
  - Dispatches and listens to `nestora_review_updated` custom event across the application.

## In progress

- (nothing - Addendum 4: Homepage Blueprint complete)

## Next

- Owner setup: Run `supabase/migrations/004_homepage_bestsellers.sql` in the Supabase SQL Editor if not yet executed.
- Review owner open questions below regarding post-cutoff delivery terms, support hours, and Instagram assets.

## Questions for the owner

- **Addendum 4 Open Questions**:
  1. **Post-cutoff orders**: What happens to orders placed after the same-day cut-off? (Currently displays neutral line: *"Orders placed after {cut-off} are scheduled for the next available delivery. We'll confirm on WhatsApp."*).
  2. **Delivery fee and threshold**: Currently configured as Rs. 200 delivery fee and Rs. 2,500 free delivery threshold.
  3. **Return policy & support hours**: Currently links to `/policies` and general WhatsApp support. Confirm exact return terms and customer service hours.
  4. **Instagram Feed**: Once the Nestora Instagram account is live and at least 6 real photos are added to `public/instagram/`, provide the handle and photos to activate Section 14.
  5. **Product Claims**: Confirm any specific quality claims or laboratory testing before enabling them in The Nestora Promise section.
- **Confirm email setting**: In Supabase Dashboard -> Authentication -> Sign In / Providers -> Email, please ensure **"Confirm email: OFF"** is toggled (as specified in `ADDENDUM_accounts_reviews.md` Section 0 Step 3). Leaving it ON causes Supabase's built-in email sender to hit its default rate limit (3 emails/hour) on sign-ups.
- **Database Catalog Seeding**: Please execute `supabase/seed.sql` in the Supabase SQL Editor if you have not already done so. The `place_order` database RPC enforces that order items reference active products in `public.products`; having the 8 sample products populated in `public.products` enables live end-to-end checkout testing.

## How to test what exists

1. **Start Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173`.
2. **Verify 16 Homepage Blueprint Sections (Addendum 4)**:
   - Section 01: Announcement bar (`bg-forest text-cream`) with dynamic WhatsApp link and store-closed notice, sticky navigation with desktop category dropdowns.
   - Section 02: Hero section (`bg-peach`) with Fraunces `h1`, supporting copy, primary CTA to Shop, secondary CTA to WhatsApp, and 3 trust chips.
   - Section 03: Shop by Category (`bg-cream`) with 2 alternating arch tiles (`arch-top` vs `arch-bottom`).
   - Section 04: Shop by Everyday Needs (`bg-sage-light/50`) with 6 custom flat vector illustrations in brand palette and organic shapes.
   - Section 05: Bestsellers / New Arrivals (`bg-cream`) with `get_bestsellers` RPC integration and honest title rule.
   - Section 06: A Little Care for Mom Too (`bg-peach-light/50`) with 3-4 mother-care products excluding any items already shown in Section 05.
   - Section 07: The Nestora Promise (`bg-sand`) with 4 soft trust blocks (no icon circles, no borders).
   - Section 08: How Nestora Works (`bg-cream`) with 4 steps and large soft numerals on blobs joined by directional shapes.
   - Section 09: Featured Essentials (`bg-sage-light/40`) with active in-stock products excluding items from Sections 05 and 06.
   - Section 10: Same-Day Delivery CTA (`bg-forest text-cream`) with cutoff time, dynamic fee text, and delivery area info.
   - Section 11: Customer Reviews (`bg-cream`) with real 4-5 star reviews (auto-hides if < 3 reviews exist).
   - Section 12: A Note from Nestora (`bg-peach-light/40`) with Fraunces serif typography and crescent moon shape.
   - Section 13: Frequently Asked Questions (`bg-sand/40`) with accessible native `<details>` accordions and `FAQPage` JSON-LD schema.
   - Section 14: Instagram Feed (auto-hides until 6 photos & handle configured).
   - Section 15: WhatsApp Support CTA (`bg-sage-light/60`) with formatted phone `+92 300 1234567`.
   - Section 16: Footer (`bg-cocoa text-cream`) with 4 columns, policies links, and no admin links.
3. **Run Automated Responsive QA**:
   ```bash
   node scripts/responsive-check.mjs --base http://localhost:5173 --routes /
   ```
   Verifies 0 FAILs and 0 Warnings across 360px, 390px, 768px, 1024px, and 1440px viewports. Screenshots captured in `qa-report/screens/`.
4. **Test Admin Categories & Subcategories (Phase E)**:
   - Navigate to `/admin/categories` (sign in as admin if needed).
   - Observe top-level categories with subcategories indented using solid color blocks.
   - Click "+ Sub" on a parent category: verify form opens with the parent preselected.
   - Create a subcategory (e.g. "Diapers and wipes" under "Baby care") and verify it appears indented under "Baby care".
   - Test reordering: click up/down arrow on a subcategory; observe it reorders only among siblings with the same parent.
   - Edit a category with subcategories: verify the "Parent Category" select is disabled with explanation.
   - Try to delete a category that has subcategories: verify error "Move or delete its subcategories first."
   - Try to delete a category with products: verify confirmation modal warns that products will become uncategorised.
3. **Test Storefront Desktop Dropdown & Mobile Accordion (Phase E)**:
   - On desktop, hover over top-level categories in the header: verify floating dropdown displays child subcategories without borders or gradients.
   - On mobile viewport (< 768px), open mobile nav drawer: verify top-level categories can expand and collapse subcategories.
4. **Test Category Pages & Shop Filtering (Phase E)**:
   - Navigate to a top-level category (`/category/baby-care`): verify breadcrumb, subcategory arch tiles, and unified product list from both parent and all child subcategories.
   - Navigate to a subcategory (`/category/diapers-wipes`): verify breadcrumb `Shop › Parent › Child` and sibling soft pills.
   - Go to `/shop`: click a parent category pill and verify products include all children and URL updates to `?category=slug`.
5. **Verify Security (Phase E)**:
   - Run verification script:
     ```bash
     node scripts/verify-phase-e.cjs
     ```
   - Confirms hiding a parent hides all its subcategories on the public storefront.
   - Confirms non-admin customers cannot insert, update, or delete categories.
6. **Verify Lint & Production Build**:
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
| 2026-11-22 | Antigravity | Addendum Phase D: Admin reviews management (/admin/reviews) with product, rating, and visibility filters, search, Hide/Show/Delete actions, orders account indicators, timeline timestamps card, dashboard 7d reviews KPI, and non-admin RLS security verification | Clean build (`npm run build` and `npm run lint` pass with 0 errors) |
| 2026-11-22 | Antigravity | Addendum 2 Phase E: Subcategories architecture (admin hierarchy view, color-block indentation, sibling reordering, friendly error mapping, delete warning, grouped product form select, desktop dropdown, mobile accordion, parent/sub category pages, shop filter sync ?category=slug, product breadcrumbs, and storefront hiding & customer RLS security verification) | Clean build (`npm run build` and `npm run lint` pass with 0 errors) |
| 2026-11-22 | Antigravity | Addendum 2 Phase F: Order history immediate appearance for signed-in users, guest order single-use claim token generation via place_order, localStorage claims queue (nestora_pending_claims), success page guest promotion with ?from redirect, auto-claiming on auth restore/login/signup, Soft Cloud floating toast notification, and second-account isolation verification | Clean build (`npm run build` and `npm run lint` pass with 0 errors) |
| 2026-11-22 | Antigravity | Addendum 2 Phase G: Review center (/account/reviews), reviewable_items integration with arch masks, My reviews management with in-place WriteReviewModal, edit review upsert via submit_review, delete review under owner RLS, delivered order item CTAs (Reviewed · Edit / Write review), popup reminder update, and account navigation badges | Clean build (`npm run build` and `npm run lint` pass with 0 errors) |
| 2026-11-23 | Antigravity | Addendum 4 Step 1: Sections 01 to 05 (Announcement Bar + Navigation, Hero Section, Categories Section, Everyday Needs Section with 6 custom flat illustrations, Bestsellers/New Arrivals Section with get_bestsellers RPC and honest title rule) | Clean build (`npm run build` passes with 0 errors) |
| 2026-11-23 | Antigravity | Addendum 4 Step 2: Sections 06 to 10 (Mom Care Section with duplicate prevention, Nestora Promise 4 trust blocks, How It Works 4-step sequence, Featured Essentials with double-exclusion, Same-Day Delivery CTA with dynamic cutoff and fee) | Clean build (`npm run build` passes with 0 errors) |
| 2026-11-23 | Antigravity | Addendum 4 Step 3: Sections 11 to 16 (Customer Reviews with honest hide rule, Note from Nestora with Fraunces serif, FAQ accessible accordion + FAQPage JSON-LD, Instagram Feed auto-hide, WhatsApp Support CTA with formatted phone, Cocoa Footer without admin links) | Clean lint and build (`npm run lint` and `npm run build` pass with 0 errors) |
| 2026-11-23 | Antigravity | Addendum 4 QA Pass: Automated responsive check across 5 viewports (360px, 390px, 768px, 1024px, 1440px) passed with 0 FAILs, 0 Warnings; screenshots at 390px and 768px captured and verified | Clean build & test (0 FAILs, 0 Warnings) |
| 2026-12-20 | Antigravity | Site-wide bugfix & design pass + simplified 6-option navbar (Home, Shop All, Track Order, Search, Cart, Sign In), seamless section dividers, visible cream inputs, honest empty reviews, and zero borders | Clean build & test (0 FAILs, 0 Warnings across 7 routes) |
| 2026-12-20 | Antigravity | Addendum 5 (Phases H & I): Shared CloudBase + CategoryTile replacing ArchTile, single-query image fallback chain, mobile 2-col CategoryPage & ProductCard, Homepage section 04 upgrade, and Admin category 800px WebP image upload with live CategoryTile preview | Clean lint, build & QA (`responsive-check.mjs` 0 FAILs, 0 Warnings across 4 routes × 5 viewports) |

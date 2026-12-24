# Nestora: build brief

Read this file fully before touching any code, then read `PROGRESS.md`. Do only the phase you are asked to do. When you finish (or run out of budget), update `PROGRESS.md` so the next agent can continue without guessing.

## 1. What we are building

An online store for **mother care and baby care** products with its own **admin portal inside the same website**. The owner is building the whole system and will run it with friends.

- Brand name: **Nestora** (working name). It must be changeable from one place. Never hardcode the name, tagline, contact details or logo anywhere except `src/config/brand.ts` and `public/logo.svg`.
- Logo is not designed yet. Use a simple text wordmark in the heading font with a small cloud shape as a placeholder, swappable later by replacing `public/logo.svg`.

### Business rules

- Market: **Lahore only**. **Same-day delivery**, done by the team itself (no courier).
- Payment: **Cash on Delivery only** for now. Structure checkout so online payment (JazzCash, Easypaisa, card) can be added later without rewriting it: keep `payment_method` on orders and put the payment step behind a small abstraction.
- Products: mother care, baby care, diapers, baby milk, gentle skin care. **No medicines** and nothing prescription-only.
- Currency PKR, always shown as `Rs. 1,250`. Customer phone numbers are Pakistani mobiles: `03XXXXXXXXX` (11 digits).
- Most visitors are on phones with average 4G. Design mobile-first and keep pages light.

## 2. Stack

- React + Vite + TypeScript + Tailwind CSS + React Router (no Next.js).
- Supabase: Postgres, Auth, Storage. The database schema is in `supabase/schema.sql` and is the source of truth. Do not invent tables or change security rules without telling the owner.
- Cart state in a small store (Zustand) persisted to localStorage.
- Forms: react-hook-form + zod.
- Deploy: Vercel (static build). Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`. Provide `.env.example`.

Suggested structure:

```
src/
  config/brand.ts        name, tagline, colors, fonts, contact, WhatsApp number
  lib/supabase.ts        client (anon key only)
  lib/format.ts          PKR formatting, phone validation
  store/cart.ts
  components/            shared UI (Button, Pill, ProductCard, ArchTile, CloudDivider, ...)
  pages/                 storefront pages
  admin/                 admin pages and guards
supabase/schema.sql
```

## 3. Design system: "Soft Cloud"

The owner wants a real brand look, **not** the generic AI-template look. Follow these rules strictly.

### Hard rules

- **No borders** on cards, inputs, sections or buttons. Separate things with colour blocks, spacing and shape.
- **No gradients** anywhere (backgrounds, buttons, text, images).
- No glassmorphism, no purple/blue "AI" palettes, no identical grids of outlined cards, no stock icon-in-a-circle feature rows.
- Shadows: none on static elements. A soft, subtle shadow is allowed only on floating layers (cart drawer, toast, dropdown).
- Keyboard focus must stay visible: use `outline` with offset on `:focus-visible` (this is accessibility, not decoration).

### Colour tokens (CSS variables and Tailwind theme)

| Token | Hex | Use |
|---|---|---|
| cream | `#FBF4EA` | page background |
| sand | `#F0E4D4` | secondary blocks, inputs |
| peach | `#F6CDB5` | hero, highlights |
| peach-light | `#FBE3D2` | cards, soft blocks |
| sage | `#A9BFA3` | accents, image masks |
| sage-light | `#D5E0CF` | tiles, soft blocks |
| forest | `#4E6B4F` | primary buttons, links |
| cocoa | `#3B2F2A` | text |

Text on cream, sand, peach and sage-light uses cocoa. Text on forest uses cream. Check contrast (aim for WCAG AA) for every pairing you add.

### Shape language

- Arches (large top radius), soft blobs, clouds, a crescent moon. Big radii everywhere (`rounded-3xl` and up; pills for buttons).
- Section transitions use SVG cloud or wave dividers, never lines.
- Product images sit inside arch or rounded masks on a coloured block.
- Category tiles are tall arches with a product photo and a cloud at the bottom, in alternating flat colours (full spec: ADDENDUM_5_subcategory_tiles.md).

### Typography

- Headings: **Fraunces** (soft, warm serif). Body and UI: **Nunito Sans**. Load via Google Fonts with `display=swap`. Keep font sizes at 14px or above for readable text.
- Reserve a font stack in `brand.ts` so an Urdu font (for example Noto Nastaliq Urdu) can be added later.

### Components

- Buttons: pill. Primary = forest background with cream text. Secondary = peach background with cocoa text.
- Inputs: sand background, no border, `rounded-2xl`, generous padding. Errors in a readable warm red text with an icon, not a red border.
- Product card: peach-light block, arch image mask in sage-light, name, price (`Rs.`), "Add to cart" pill. Show a "Same-day in Lahore" note on the product page.
- Motion: gentle float on decorative cloud shapes, fade-up on scroll. Respect `prefers-reduced-motion`.
- Microcopy: warm and short. Keep all copy in `src/config/copy.ts` so a Roman Urdu or Urdu version can be added later.

## 4. Pages

Storefront: Home, Shop (all products, filter by category, simple search), Category page, Product page, Cart (drawer plus page), Checkout, Order success, Track order (order number + phone), About, Contact, Delivery and Returns policy, 404.

Home sections: hero (peach block with cloud and moon shapes, one clear promise, "Shop now"), category tiles, featured products, "Same-day delivery in Lahore" band, why-us (3 short points, no icon circles), WhatsApp contact strip, footer.

Checkout: name, phone (validated `03XXXXXXXXX`), area (text, Lahore), full address, optional notes. City is fixed to Lahore. Show a clear message that delivery is same-day within Lahore and payment is Cash on Delivery. Show the order cut-off message from `settings.same_day_cutoff` (display only). Submit through the `place_order` database function. Never trust prices sent from the browser.

Order success: order number, summary, and a "Confirm on WhatsApp" link (`https://wa.me/<number>?text=...` prefilled with the order number).

Admin (`/admin`, same site, code-split so it does not weigh down the storefront):
- Login (Supabase Auth email + password). Route guard checks `is_admin()`.
- Dashboard: today's orders, new orders waiting, low-stock products.
- Products: create, edit, hide, delete; multiple images (compress to WebP, max 1200px, before upload to the `product-images` bucket); price, compare-at price, stock, featured flag, category.
- Categories: create, edit, reorder, hide.
- Orders: list with filters, detail view, status flow `new → confirmed → out_for_delivery → delivered`, or `cancelled`. Cancelled and delivered are final. A WhatsApp link to message the customer. A printable delivery slip.
- Settings: store open/closed, same-day cut-off time, delivery fee, free-delivery threshold, WhatsApp number.

## 5. Security rules (non-negotiable)

1. Only the **anon key** is ever used in the browser. The `service_role` key must never appear in the repo, the build or the browser.
2. Row Level Security is enabled on every table (already in `schema.sql`). Customers can read active products and categories and can place orders only through `place_order`. They cannot read or write orders directly.
3. Admin access is decided by the `admins` table through `is_admin()`. Hiding the `/admin` link is not security. The database rules are.
4. Public sign-ups must be disabled in Supabase Auth. Admin users are created manually by the owner.
5. Order totals are computed in the database from real prices. Stock is checked and reduced inside `place_order`. Delivered and cancelled orders are locked by a database trigger (`order_status_final` error), and cancelling an order puts its stock back automatically. The admin UI must not offer status changes on final orders and should show that error politely if it ever appears.
6. Validate all input on the client (zod) and rely on the database constraints as the final check.
7. Add a hidden honeypot field on checkout. Mention Cloudflare Turnstile as a later upgrade if spam orders appear.
8. No secrets in code or commits. `.env` is git-ignored.

## 6. Phases

Work one phase at a time. Each phase ends with a working app that builds without errors, an updated `PROGRESS.md`, and a short list of what to test by hand.

### Phase 0: Project setup
Vite + React + TS + Tailwind, folder structure above, `brand.ts`, `copy.ts`, fonts, colour tokens, `.env.example`, `.gitignore`, ESLint/Prettier, a README with run instructions.
Prompt: *"Read BRIEF.md and PROGRESS.md. Do Phase 0 only. Do not start Phase 1."*

### Phase 1: Design system and layout shell
Tokens in Tailwind theme, shared components (Button, Pill, ArchTile, ProductCard, CloudDivider, Input), header, footer, mobile navigation, Home page using hard-coded sample data. Follow section 3 exactly: no borders, no gradients.
Prompt: *"Read BRIEF.md and PROGRESS.md. Do Phase 1 only. Re-check every component against the Hard rules before you finish."*

### Phase 2: Supabase and data layer
Owner runs `supabase/schema.sql` (see section 7). Agent writes the Supabase client, typed data hooks, a dev-only `seed.sql` with 2 categories and 8 sample products, and replaces sample data on Home with live data.
Prompt: *"Read BRIEF.md and PROGRESS.md. Do Phase 2 only. Do not change schema.sql. If you think it needs a change, write the proposed change in PROGRESS.md under Questions and stop."*

### Phase 3: Storefront and checkout
Shop, category, product pages, search, cart, checkout via `place_order`, success page, track order via `track_order`, policy pages. Empty, loading and error states for everything.
Prompt: *"Read BRIEF.md and PROGRESS.md. Do Phase 3 only. Test the full order flow end to end and list what you tested."*

### Phase 4: Admin portal
Everything under "Admin" in section 4. Code-split from the storefront.
Prompt: *"Read BRIEF.md and PROGRESS.md. Do Phase 4 only. Verify as a logged-out user and as a logged-in non-admin user that admin data cannot be read or changed."*

### Phase 5: Polish and performance
SEO (titles, meta, Open Graph, Product JSON-LD), image lazy loading and sizes, accessibility pass (contrast, labels, focus), Lighthouse mobile run with fixes, WhatsApp floating button, 404 and error boundaries, optional Urdu toggle if the owner asks.
Prompt: *"Read BRIEF.md and PROGRESS.md. Do Phase 5 only. Report Lighthouse mobile scores before and after."*

### Phase 6: Launch
Deploy to Vercel, environment variables, custom domain, final security review against section 5, test orders on a phone, backup notes.
Prompt: *"Read BRIEF.md and PROGRESS.md. Do Phase 6 only and finish with the security checklist from section 5, each item marked pass or fail."*

## 7. Owner setup in Supabase (once)

1. Create a Supabase project. Copy the project URL and anon key into `.env`.
2. SQL Editor: run the whole of `supabase/schema.sql`.
3. Authentication → Providers → Email: turn **off** "Allow new users to sign up".
4. Authentication → Users → Add user (the owner's email and a strong password).
5. SQL Editor: `insert into public.admins (user_id) select id from auth.users where email = 'OWNER_EMAIL';`

## 8. Open decisions (use placeholders, do not block on these)

- Logo and final tagline (placeholder wordmark for now).
- Same-day cut-off time and delivery fee (defaults live in the `settings` table).
- Owner's WhatsApp number (placeholder in `settings`).
- Final domain.
- Whether a Roman Urdu or Urdu version is wanted.

## 9. Rules for every agent

- Read `BRIEF.md` and `PROGRESS.md` first. Do not redo finished work.
- Stay inside the phase you were given. Small, working steps. Commit often with clear messages.
- Never add borders or gradients, even "just a little".
- Never put the brand name, colours or contact details in components. Read them from `brand.ts` and the `settings` table.
- If something here is unclear or you want to deviate, write it in `PROGRESS.md` under Questions and continue with the safest option.
- Before you stop: run the build, update `PROGRESS.md` (Done, In progress, Next, Questions, How to test).

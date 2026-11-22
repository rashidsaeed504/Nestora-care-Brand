# Addendum 1: customer accounts, order tracking, reviews

Agents: read `BRIEF.md`, then this file, then `PROGRESS.md`. **Where this addendum and BRIEF.md disagree, this addendum wins.** The design rules in BRIEF.md section 3 (Soft Cloud: no borders, no gradients) apply to everything below, including the review popup, star ratings and account pages.

## 0. Owner setup (do before any agent work)

1. Supabase → Authentication → Sign In / Providers → **Email: Enabled** (the "Email logins are disabled" error means this is off).
2. Same page: **Allow new users to sign up: ON** (customers now create accounts). Admin safety does not depend on sign-ups: admin access comes only from the `admins` table.
3. **Confirm email: OFF for now.** Supabase's built-in email sender allows only a few emails per hour, so confirmation emails would block real customers. Turn it ON later after adding a custom SMTP provider (and then password reset emails also become reliable).
4. Authentication → URL Configuration: set Site URL to the live domain (or `http://localhost:5173` while developing) and add the same to Redirect URLs.
5. SQL Editor: run `supabase/migrations/002_customer_accounts_reviews.sql` once (after `schema.sql`).

This replaces BRIEF.md section 5 rule 4 and section 7 step 3. The login error text "Public sign-ups are disabled" in the admin portal footer is no longer true and must be removed.

## 1. Decisions

- **Guest checkout stays.** A visitor can order without an account (conversion matters). Orders placed while signed in are linked to the account automatically by `place_order`.
- **Guest orders are not linked to an account later.** Phone numbers are not verified, so matching by phone would let someone claim another person's orders. Guests can still use the Track order page (order number + phone).
- **Only signed-in customers with a delivered order of that product can review it.** This is enforced in the database (`submit_review`), not just in the UI.
- Signed-in customers are not trusted as admins. Every admin screen and action keeps checking `is_admin()`.

## 2. Customer accounts

Routes: `/login`, `/signup`, `/forgot-password`, `/reset-password`, `/account` (guarded).

- Sign up: full name, email, password (min 8 chars), optional Pakistani mobile (`03XXXXXXXXX`). Use Supabase Auth email + password. Save name and phone to `customer_profiles` after sign-up.
- Login, logout, forgot password (`resetPasswordForEmail`; warn the owner in PROGRESS.md that reset emails are rate-limited until custom SMTP is set).
- Header: "Sign in" when signed out; account link plus a small badge showing the number of active orders when signed in.
- `/account` has: **Orders**, **Profile** (name, phone, area, address saved to `customer_profiles`), sign out.
- Checkout: if signed in, prefill from `customer_profiles` and offer "Save these details to my profile". If signed out, show a soft prompt "Sign in to track this order and leave reviews" but do not block checkout.
- Order success page for guests: short note that creating an account lets them track and review future orders.
- Admin login (`/admin/login`) stays separate. After sign-in it checks `is_admin()`. A customer who signs in there sees "This account is not an admin" and is signed out. Map the Supabase error `email_provider_disabled` to a clear message for the owner ("Email sign-in is turned off in Supabase settings").

## 3. Order history and live tracking

- `/account/orders`: the signed-in customer's orders, newest first (`select` from `orders` with `order_items`; RLS returns only their own rows). Show order number, date, status pill, total, item count. Paginate (10 per page).
- `/account/orders/:orderNumber`: detail with items, address, totals, payment method (Cash on Delivery), WhatsApp help link, and a **timeline**: Placed → Confirmed → Out for delivery → Delivered, with the time from `created_at`, `confirmed_at`, `out_for_delivery_at`, `delivered_at`. A cancelled order shows "Cancelled" with `cancelled_at` instead. Delivered items show a "Write a review" button (opens the same review form).
- "Current order" card at the top of `/account` for any order with status `new`, `confirmed` or `out_for_delivery`, linking to its detail page.
- Live updates: subscribe to Supabase Realtime `postgres_changes` on `public.orders` filtered by `user_id=eq.<uid>`; also refetch on window focus. If Realtime is unavailable, poll every 30 seconds while an order is active.
- Guest `/track` page keeps using `track_order(p_order_number, p_phone)`.
- Customers cannot cancel or edit orders in this version.

## 4. Reviews

- Product page: rating summary (average and count from `product_review_stats`), then the review list, newest first (paginate or "show more").
- Review form is shown only when `has_purchased(product_id)` is true. Otherwise show: signed out → "Sign in to review products you have received"; signed in but not purchased → "Only customers who received this product can review it."
- Form: 1 to 5 stars (keyboard accessible), optional title (max 100), optional text (max 1000). Submit with `submit_review`. If the customer already reviewed, prefill and show "Update your review" (same function edits it). One review per customer per product.
- Show reviewer name exactly as stored (`reviewer_name`, already masked like "Ayesha K."). Show a small "Verified purchase" label on every review.
- Product cards and listings show the average stars and count when `rating_count > 0` (fetch `product_review_stats` for the visible product ids in one query).
- Always select explicit columns from `reviews` (`id, product_id, rating, title, body, reviewer_name, created_at`), never `select *`.
- Stars: flat shapes in the palette (forest or peach-dark for filled, sand for empty). No borders, no gradients.

## 5. Review popup after delivery

A global component mounted in the storefront shell (never in `/admin`, never during checkout) for signed-in customers.

When it checks: on app load after sign-in, on window focus, and when the Realtime stream reports one of their orders became `delivered`.

How it works:
1. Call `pending_review_items()`. If it returns rows, group them by `r_order_id` and open the popup for the most recent order.
2. Popup content: "Your order #<number> was delivered. How were the products?" Each product shows its image (`r_image`), name, a star picker and an optional comment.
3. "Submit" sends `submit_review` for every product that has a rating (skip unrated ones), shows a thank-you state, then calls `mark_review_prompt_seen(r_order_id)`.
4. "Maybe later", the close button or Esc calls `mark_review_prompt_seen(r_order_id)` so it does not appear again. The review stays available from the order detail page and the product page.
5. Accessibility: focus trap, Esc closes, restore focus on close, label every control, respect `prefers-reduced-motion`.
6. Design: a floating layer, so a soft shadow is allowed. Peach and cream blocks, arch-shaped product image masks, pill buttons, no borders, no gradients.

The database returns items only for orders delivered in the last 30 days, not yet dismissed, and not yet reviewed, so older orders never trigger a popup.

## 6. Admin additions

- **Reviews** page: all reviews including hidden ones (admins can read them), filter by product, rating and visibility, search text. Actions: Hide or Show (`update reviews set is_visible`), Delete. Hidden reviews disappear from the public page and from the rating average automatically.
- Orders list and detail: show whether the order belongs to an account (customer) or a guest, plus the new timestamps.
- Dashboard: add "new reviews" count (last 7 days).

## 7. Data contract (exact names; do not invent others)

| Name | Kind | Who | What |
|---|---|---|---|
| `orders.user_id` | column | owner of order | set automatically by `place_order` when signed in |
| `orders.confirmed_at`, `out_for_delivery_at`, `delivered_at`, `cancelled_at` | columns | set by trigger | timeline times |
| `orders.review_prompt_seen_at` | column | via RPC only | popup dismissed marker |
| `customer_profiles` | table | the customer (RLS) | `user_id, full_name, phone, area, address` |
| `reviews` | table | public read of visible rows, admin manage | written only through `submit_review` |
| `product_review_stats` | view | public | `product_id, rating_avg, rating_count` |
| `has_purchased(p_product_id uuid)` | rpc → boolean | anon, authenticated | true if this user received the product |
| `submit_review(p_product_id uuid, p_rating int, p_title text, p_body text)` | rpc → uuid | authenticated | create or edit own review; errors `not_authenticated`, `invalid_rating`, `not_purchased` |
| `pending_review_items()` | rpc → rows | authenticated | columns `r_order_id, r_order_number, r_product_id, r_product_name, r_product_slug, r_image, r_delivered_at` |
| `mark_review_prompt_seen(p_order_id uuid)` | rpc → void | authenticated | dismiss the popup for one order |
| `place_order(...)` | rpc | anon, authenticated | unchanged signature; now also records `user_id` |
| `track_order(p_order_number, p_phone)` | rpc | anon, authenticated | unchanged, for guests |

Show friendly messages for the error codes above (for example `not_purchased` → "Only customers who received this product can review it"). Never show raw database errors.

## 8. Security rules added

- Public sign-ups are now on, so being "authenticated" proves nothing. Never gate admin features on being signed in; use `is_admin()`.
- Never send reviewer name, user id, order id or "purchased" flags from the browser. The database decides.
- Do not change `schema.sql` or the migration. If a change is needed, write it under Questions in PROGRESS.md and stop.
- Add a honeypot and basic client-side throttling on sign-up. Mention Cloudflare Turnstile in PROGRESS.md as a later upgrade if fake accounts appear.
- Keep `service_role` out of the browser, repo and `.env`.

## 9. Phases and prompts

Run these after the phase currently in progress finishes. Each one ends with a working build, an updated `PROGRESS.md` and a short manual test list.

### Phase A: Accounts
Section 2 and the admin-login fixes.
Prompt: *"Read BRIEF.md, ADDENDUM_accounts_reviews.md and PROGRESS.md. Do Phase A only (section 2). Do not start orders or reviews."*

### Phase B: Order history and tracking
Section 3, plus prefill from profile at checkout.
Prompt: *"Read BRIEF.md, ADDENDUM_accounts_reviews.md and PROGRESS.md. Do Phase B only (section 3). Test with two customer accounts and confirm each sees only their own orders."*

### Phase C: Reviews and the delivery popup
Sections 4 and 5.
Prompt: *"Read BRIEF.md, ADDENDUM_accounts_reviews.md and PROGRESS.md. Do Phase C only (sections 4 and 5). Test: a customer without a delivered order cannot review; after the admin marks the order delivered the popup appears; closing it does not bring it back."*

### Phase D: Admin reviews
Section 6.
Prompt: *"Read BRIEF.md, ADDENDUM_accounts_reviews.md and PROGRESS.md. Do Phase D only (section 6). Verify a non-admin signed-in customer cannot hide or delete reviews."*

### Quick fix first (can be done right now)
Prompt: *"Read BRIEF.md, ADDENDUM_accounts_reviews.md and PROGRESS.md. Only fix the admin login screen: remove the 'Public sign-ups are disabled' text, map the Supabase error email_provider_disabled to a clear owner-facing message, and make sure a signed-in non-admin is shown 'This account is not an admin' and signed out. Change nothing else."*

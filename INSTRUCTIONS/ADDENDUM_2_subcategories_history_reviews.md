# Addendum 2: subcategories, order history fix, review center

Agents: read `BRIEF.md`, `ADDENDUM_accounts_reviews.md`, this file, then `PROGRESS.md`. Where files disagree, the newer addendum wins. All design rules from BRIEF.md section 3 (Soft Cloud: no borders, no gradients) apply to every screen below.

## 0. Owner setup

Run `supabase/migrations/003_subcategories_claim_review_center.sql` in the Supabase SQL Editor (after 002). Do not re-run 002 afterwards. Agents must not edit the SQL files; if a change is needed, write it under Questions in PROGRESS.md and stop.

## 1. Subcategories

### Rules (enforced by the database)
- Two levels only: category → subcategory. `categories.parent_id` points to a top-level category.
- A subcategory cannot have children. A category that has subcategories cannot become a subcategory. Errors: `category_depth`, `category_has_children`, `category_parent_self`.
- A category with subcategories cannot be deleted (foreign key error). Show: "Move or delete its subcategories first."
- Hiding a parent automatically hides its subcategories from the public (the database policy does this). Admins still see everything.
- A product belongs to one category: either a top-level one or a subcategory (`products.category_id`, unchanged). Hiding a category hides it from navigation only; products stay visible unless hidden individually.
- Slugs stay unique across all categories (URL is `/category/:slug` for both levels).
- `sort_order` is per parent. Reordering swaps `sort_order` only among siblings.

### Admin (the existing Categories page)
- List: each top-level category as a row with its subcategories listed beneath it, indented, using colour blocks instead of lines. Each row keeps the current actions (move up, move down, hide/show, edit) and parents get a "+ Subcategory" action that opens the form with the parent preselected.
- Form: add a **Parent category** select. Options: "None (top-level)" plus top-level categories only. When editing a category that already has subcategories, disable the select and explain why.
- Auto-generate the slug from the name (editable). Map duplicate-slug and the error codes above to friendly messages.
- Product form: category select grouped by parent (for example "Baby care" then its subcategories). Selecting a parent directly is allowed.
- Deleting a category with products: warn that those products become uncategorised.

### Storefront
- Header navigation: top-level categories. Desktop: a dropdown (floating layer, soft shadow allowed) listing subcategories. Mobile menu: accordion. No borders.
- `/category/:slug`:
  - Parent: breadcrumb, subcategory tiles (arch tiles with a product photo and a cloud, see Addendum 5), then products from the parent **and all its subcategories** (`category_id in (parent.id, ...child ids)`).
  - Subcategory: breadcrumb (Shop › Parent › Child), its own products, sibling subcategories as soft pills.
- Shop page filter: grouped list (parent, children underneath); choosing a parent includes all its children. Keep the selected category in the URL (`?category=slug`).
- Product page breadcrumb shows parent › subcategory when applicable.
- Home category tiles show top-level categories only.
- Suggested starter structure (the owner creates these in admin, not in SQL): Baby care → Diapers and wipes, Feeding, Bath and skin care, Baby clothing; Mother care → Maternity care, Skin care, Nursing and feeding.

## 2. Order history must show the order just placed

Cause to expect: orders placed **while signed out** have no account, so they cannot appear in history. Orders placed while signed in are linked automatically.

### Signed-in customer
- `place_order` already links the order to the account. After a successful order, invalidate or refetch the order history, then show the success page with a "View this order" button that opens `/account/orders/:orderNumber`.
- New orders (status `new`) must appear in history immediately, not only after confirmation.

### Guest who signs in or signs up afterwards
`place_order` now also returns `o_claim_token` (a secret for guest orders; `null` when signed in). The change is additive: existing code that reads `o_id`, `o_number`, `o_total` keeps working.

1. On a successful guest order, save `{ order_number, claim_token }` into `localStorage` under `nestora_pending_claims` (an array). Never show the token in the UI or URL.
2. Order success page for guests: "Sign in or create an account to see this order in your history and leave reviews later", with Sign in and Create account buttons that return to the success page.
3. After any login, signup or session restore, for each pending claim call `claim_order(p_order_number, p_claim_token)`. Remove the entry when it returns `true` or `false` (used or invalid). Keep it only if the call failed because of a network error.
4. On any `true`, refresh the order history and show a toast "Order #<number> was added to your account".
5. Guests who never sign in keep using the Track order page.

## 3. Review center in the account (skipping the popup never loses the review)

Route `/account/reviews`, linked from the account menu with a small count badge of reviews waiting.

- **To review** (`reviewable_items()`): every delivered product the customer has not reviewed yet, with no time limit, one row per product. Each row: image in an arch mask, product name, "Delivered <date> · Order #<number>", and a "Write review" button that opens the same review form as the popup (stars, optional title, optional text) via `submit_review`. After submitting, the row moves to My reviews.
- **My reviews**: the customer's own reviews, newest first. Read with `reviews` filtered by `user_id = current user`, embedding the product (`name, slug, images`) and selecting `id, rating, title, body, created_at, is_visible`. Actions: Edit (same form, calls `submit_review` again) and Delete (`delete` on `reviews` by id; the policy allows only the owner). If `is_visible` is false, show a small "Hidden by the store" note.
- Order detail page (`/account/orders/:orderNumber`): each delivered item shows "Write review" or "Reviewed · Edit".
- The delivery popup keeps working as before. Its "Maybe later" and close actions still call `mark_review_prompt_seen`, and the popup now says: "You can review any time from Account → Reviews."
- Empty states: To review empty → "You're all caught up". My reviews empty → "Your reviews will appear here".

## 4. Data contract additions

| Name | Kind | Who | What |
|---|---|---|---|
| `categories.parent_id` | column | public read, admin write | null for top-level categories |
| `parent_category_active(uuid)` | function | used by the policy | agents do not call it |
| `place_order(...)` | rpc | anon, authenticated | now returns `o_id, o_number, o_total, o_claim_token` |
| `claim_order(p_order_number bigint, p_claim_token text)` | rpc → boolean | authenticated | attaches a guest order to the account, works once |
| `reviewable_items()` | rpc → rows | authenticated | same columns as `pending_review_items()`: `r_order_id, r_order_number, r_product_id, r_product_name, r_product_slug, r_image, r_delivered_at`; all delivered, unreviewed products |

Friendly messages for: `category_depth` ("A subcategory can't have its own subcategories"), `category_has_children` ("This category has subcategories, so it can't become one"), `category_parent_self`, `not_authenticated`.

## 5. Security notes

- The claim token is unguessable and single-use. Never log it, put it in a URL, send it to analytics or display it.
- Reviews still come only from `submit_review`. The review center adds no new write path except the customer deleting their own review.
- Do not trust the browser for ownership: order history, to-review lists and reviews are all filtered by the database using the signed-in user.

## 6. Phases and prompts

### Phase E: Subcategories
Section 1 (admin first, then storefront).
Prompt: *"Read BRIEF.md, ADDENDUM_accounts_reviews.md, ADDENDUM_2_subcategories_history_reviews.md and PROGRESS.md. Do Phase E only (section 1). Verify that hiding a parent hides its subcategories on the storefront and that a customer account cannot create or edit categories."*

### Phase F: Order history and guest order claim
Section 2.
Prompt: *"Read BRIEF.md, ADDENDUM_accounts_reviews.md, ADDENDUM_2_subcategories_history_reviews.md and PROGRESS.md. Do Phase F only (section 2). Test both paths: place an order while signed in and see it in history immediately; place a guest order, then sign in and see it appear. Confirm a second account cannot claim it."*

### Phase G: Review center
Section 3.
Prompt: *"Read BRIEF.md, ADDENDUM_accounts_reviews.md, ADDENDUM_2_subcategories_history_reviews.md and PROGRESS.md. Do Phase G only (section 3). Test: deliver an order, skip the popup, then write the review from Account → Reviews; edit it; delete it."*

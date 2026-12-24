# Addendum 4: Homepage blueprint (16 sections)

Agents: read `BRIEF.md`, the earlier addenda, `NESTORA_BRAND_BRIEF.md`, this file, then `PROGRESS.md`. This file replaces the "Home sections" list in BRIEF.md section 4. The Soft Cloud rules (BRIEF.md section 3) apply to every section: **no borders, no gradients**, flat colours, arch / cloud / moon shapes, no icon-in-a-circle rows, no generic AI-template look. Button rules from addendum 3 apply (use the shared `Button`, icon and label side by side).

## 0. Owner setup

Run `supabase/migrations/004_homepage_bestsellers.sql` in the Supabase SQL Editor (after 002 and 003). Do not edit SQL files; if a change is needed, write it under Questions in PROGRESS.md and stop.

## 1. Global rules for the homepage

**Order.** The 16 sections appear exactly in this order, on desktop and mobile.

**Rhythm.** Sections alternate background colours so the page does not feel like one long block: cream `#FBF4EA`, light peach `#FBE3D2`, light sage `#D5E0CF`, sand `#F0E4D4`, with forest `#4E6B4F` and cocoa `#3B2F2A` reserved for the announcement bar, the delivery CTA and the footer. Transitions between sections use SVG cloud, wave or scalloped-arch dividers (use at least three different divider shapes, never lines).

**Headings.** One `h1` (hero). Every other section has an `h2` in Fraunces. Section intro text is one short line.

**Content lives in config, not in components.** Create `src/config/home.ts` (section copy, tile list, trust points, steps, FAQ, brand note, Instagram list) and read the brand name, WhatsApp number, delivery fee, cut-off time and Instagram handle from `brand.ts` and the `settings` table. Nothing is hard-coded in JSX.

**Data and states.** Every data-driven section (3, 4, 5, 6, 9, 11) has a loading skeleton (soft sand blocks, no spinner walls), an error state, and an empty state. When a section has nothing honest to show, **hide it completely** instead of showing placeholders. Fetch all sections' data in parallel. Load sections below the fold lazily (code-split plus intersection observer). Images are WebP, sized, `loading="lazy"` except the hero.

**No duplicate products.** Sections 5, 6 and 9 must not repeat the same product. Fill 5 first, then 6 (mother-care products), then 9, each skipping products already shown above. If a section ends up with fewer than 3 products, hide it.

**No fake content.** Never invent reviews, ratings, sales numbers, customer names, photos of customers, "as seen in", certifications or medical claims. No claims such as "100% original", "dermatologist tested" or "doctor approved" unless the owner confirms them in PROGRESS.md.

**Carousels.** On phones, product rows are horizontal scroll-snap rows with visible peek of the next card and keyboard-operable previous/next buttons on larger screens. They scroll only inside their own container (no page-wide sideways scroll).

**Accessibility and performance.** Visible focus, alt text, `prefers-reduced-motion` respected, 44px tap targets, hero image or illustration must not delay first paint. Target Lighthouse mobile performance of 90 or more. Add `Organization` and `WebSite` JSON-LD to the homepage.

## 2. Sections

### 01. Announcement Bar + Navigation
- **Announcement bar** (forest background, cream text, slim): "Same-day delivery in Lahore · Cash on Delivery" with a "Chat on WhatsApp" link. Text from `home.ts`; the WhatsApp link from `settings.whatsapp_number`. On phones show one short line and let it wrap rather than scroll. If the store is closed (`settings.store_open = false`), the bar says "We're not taking orders right now" instead.
- **Navigation** (cream): logo (placeholder wordmark until the real logo exists), top-level categories with subcategory dropdown on desktop, accordion in the mobile drawer, search, WhatsApp link, account (sign in or account with active-order badge), cart with item count. Sticky on scroll, compact on phones, no borders (separate from content by a colour change).

### 02. Hero Section
- Soft peach block with cloud and crescent-moon shapes and an arch-masked image or illustration.
- `h1` suggestion: "Gentle care for mother and baby". Supporting line: "Same-day delivery in Lahore, delivered by our own team." (Roman Urdu alternative: "Naram care, maa aur baby ke liye.")
- Buttons: primary "Shop essentials" (to Shop), secondary "Ask on WhatsApp".
- A small chip row under the buttons: "Same-day in Lahore", "Cash on Delivery".
- Phone: stacked, heading first, image below, buttons full width. Desktop: two columns.

### 03. Shop by Category
- Two large tiles: Mother care and Baby care (top-level categories from the database, active only, by `sort_order`). If more top-level categories exist later, show them all.
- Each tile: soft colour block with a large arch shape, category name, short line, "Shop" link. One tile arch-up, one arch-down so they do not look identical.
- Data: `categories` where `parent_id is null`.

### 04. Shop by Everyday Needs
- Six visual tiles, each linking to a subcategory (or category). Suggested six, mapped by slug in `home.ts`: Diapers and wipes, Feeding, Bath and skin care, Baby clothing, Maternity care, Nursing and feeding.
- Tiles use the shared `CategoryTile` from Addendum 5 (arch, product photo, cloud, name; flat alternating colours). This replaces the earlier "custom illustration" idea; the flat brand illustration is only the fallback when a subcategory has no image and no product photo yet.
- A tile is shown only if its slug exists and is active. If fewer than 4 tiles resolve, fall back to the subcategories (or categories) with the most active products; if still fewer than 3, hide the section.
- Layout: 3 columns desktop, 2 columns phone.

### 05. Bestsellers
- Data: rpc `get_bestsellers(p_limit)` returns product ids of real sellers in the last 90 days; fetch those products (active, in stock) and keep the returned order.
- **Honest title rule:** use the title "Bestsellers" only when the rpc returns **4 or more** products. Otherwise show the same section titled "New arrivals" with the newest active, in-stock products. Never label unsold products as bestsellers.
- Product cards: arch image mask on a light-peach block, name, price (`Rs.`), average stars and count when it has reviews, **quick "Add to cart"** (adds 1 and opens the cart drawer; shows a small "Added" state). Link on image and name to the product page. Show "Out of stock" instead of the button if stock is 0 (normally filtered out here).
- Up to 8 products. Phone: scroll-snap row. Desktop: 4-column grid or row with arrows.

### 06. A Little Care for Mom Too
- A dedicated mother-care feature block on light peach: a large arch image mask, a warm heading and two lines of copy, and 3 to 4 mother-care product cards (products in the Mother care category or its subcategories, not already shown above), with "Shop mother care" button.
- Suggested copy: "A little care for mom too" / "You look after everyone else. Here are gentle essentials just for you."
- Layout: image and copy on one side, products on the other (desktop); stacked on phones. Hide the section if there are fewer than 3 mother-care products.

### 07. The Nestora Promise
- Four short trust points as soft colour blocks in different arch/blob shapes (no icon circles, no outlined cards). Use only facts the business already stands behind:
  1. **Same-day delivery in Lahore**, by our own team.
  2. **Cash on Delivery**: pay when it arrives.
  3. **Gentle everyday essentials**: carefully chosen, and we don't sell medicines.
  4. **Real help on WhatsApp**: talk to a person.
- Other claims (authentic products, quality checks, easy returns) only after the owner confirms them.
- Sand background. 4 columns desktop, 2 columns phone.

### 08. How Nestora Works
- Four steps with large soft numerals (1 to 4) on blobs, joined by a soft curved shape (not a line border):
  1. **Choose your essentials**: browse mother care and baby care.
  2. **Place your order**: no payment needed now.
  3. **We deliver today**: our own team, within Lahore.
  4. **Pay on delivery**: and tell us how it went.
- Horizontal on desktop, vertical stack on phones.

### 09. Featured Essentials
- Curated products: active, in-stock products with `is_featured = true`, newest first, skipping products already shown in 05 and 06. Up to 8. If there are fewer than 3, hide the section.
- Same product card as section 05, on a light-sage background, with a "View all products" button to Shop.

### 10. Same-Day Delivery CTA
- Forest-green block, cream text, cloud and moon shapes, peach button (secondary style on dark).
- Copy: "Order today, get it today" / "Delivered by our own team anywhere in Lahore. Order before **{cut-off time}** for same-day delivery." The time comes from `settings.same_day_cutoff`, formatted like `6:00 PM`, in Pakistan time.
- Show the delivery fee from settings: "Delivery Rs. {fee}" or "Free delivery above Rs. {threshold}", or "Free delivery" when the fee is 0.
- After the cut-off the text says what the owner confirms (see section 4 open question); until then use the neutral line "Orders placed after {cut-off} are scheduled for the next available delivery. We'll confirm on WhatsApp." and log the question in PROGRESS.md.
- Buttons: "Shop now" and "Check delivery area" (opens a short note: "We currently deliver within Lahore only.").

### 11. Customer Reviews
- Data: `reviews` (visible rows only, rating 4 or 5, with text), newest first, up to 6, embedding the product (`name`, `slug`). Select explicit columns only.
- Each card: stars, short quote (clamped to about 4 lines with "Read more"), reviewer name as stored (for example "Ayesha K."), product name linking to the product, small "Verified purchase" label. Different soft colour per card, no borders.
- Summary above the cards (average and count) computed from the `product_review_stats` view when there are 3 or more reviews.
- **Hide the whole section until at least 3 real reviews with text exist.** Never show sample or placeholder reviews.
- Phone: scroll-snap row. Desktop: 3 columns.

### 12. A Note from Nestora
- Centered, calm section on light peach with a crescent-moon shape. Fraunces for the text. Draft the owner can edit in `home.ts`:
  - "A nest should feel safe. That's what we're building at Nestora: gentle everyday essentials for mothers and babies, chosen with care and delivered the same day, by our own team, anywhere in Lahore."
  - "We're a small team, and every order matters to us."
  - Sign-off: "The Nestora team"
- No invented founder story, names or photos. A link "Read our story" only if an About page exists.

### 13. Frequently Asked Questions
- Accessible accordion (native `details/summary` or proper `aria-expanded`), soft sand blocks, no borders. Two columns on desktop where it fits, one on phones. Also output `FAQPage` JSON-LD from the same data.
- Draft questions (answers from known facts; items marked TBC need the owner):
  1. Do you deliver outside Lahore? "Right now we deliver only within Lahore."
  2. How fast is delivery? "Orders placed before {cut-off} are delivered the same day by our own team." (after cut-off: TBC)
  3. How do I pay? "Cash on Delivery for now. Online payment options are coming later."
  4. Is there a delivery fee? Dynamic from settings.
  5. How do I track my order? "Sign in and open Account → Orders, or use Track order with your order number and mobile number."
  6. Do I need an account to order? "No. You can check out as a guest. An account lets you see past orders, track deliveries and leave reviews."
  7. Who can write a review? "Customers who have received the product."
  8. Are your products safe for babies? "We choose gentle everyday care products and we do not sell medicines. For any medical concern, please ask your doctor."
  9. What is your return policy? TBC. Show a short line and link to the Delivery and Returns page; do not invent terms.
- Link at the bottom: "Still have a question? Ask on WhatsApp."

### 14. Instagram Feed
- A grid of 6 square images (rounded or arch masks, alternating) with the heading "Follow @{handle}" and a button to the Instagram profile.
- Do **not** embed Instagram scripts or iframes (speed and privacy). Use a curated list in `home.ts`: `[{ image, alt, href }]` pointing to real posts, with images stored in `public/instagram/` (WebP, lazy loaded). Links open in a new tab with `rel="noopener noreferrer"`.
- Show the section only when `brand.ts` has an `instagramHandle` and the list has at least 6 images. Until then it is hidden. (No Nestora Instagram handle has been set yet.)
- A feed service can be considered later.

### 15. WhatsApp Support CTA
- Light-sage band with an arch shape and a short line: "Questions? We're a message away." One button "Chat with us on WhatsApp" opening `https://wa.me/<number>?text=Hi Nestora, I need help with...` (number from `settings.whatsapp_number`; display formatted as `+92 300 1234567`, never raw digits). Use brand colours, not WhatsApp green. If no number is set, hide the section and log it in PROGRESS.md.
- Support hours: show only if the owner provides them (TBC).

### 16. Footer
- Cocoa background, cream text, cloud divider above. Columns: Brand (logo, short line, social links when they exist), Shop (categories and subcategories), Help (Track order, Delivery and Returns, FAQ, Contact), Account (Sign in, My orders, Reviews). Contact: WhatsApp number and "Delivering within Lahore". A "Cash on Delivery" mention in plain text. Policies: Delivery and Returns, Privacy, Terms. Copyright line uses the brand name from `brand.ts`.
- Phone: columns collapse into a single column of small accordions or stacked lists. No admin link in the footer.

## 3. Data contract additions

| Name | Kind | Who | What |
|---|---|---|---|
| `get_bestsellers(p_limit int default 8)` | rpc → rows (`product_id uuid`) | anon, authenticated | best sellers of the last 90 days; only really-sold, active, in-stock products; at most 24; no sales numbers |
| `products.is_featured` | column | public read, admin write | drives Featured Essentials |
| `product_review_stats` | view | public | average and count per product |
| `settings.same_day_cutoff`, `delivery_fee`, `free_delivery_above`, `whatsapp_number`, `store_open` | columns | public read | used in the bar, CTA, FAQ and WhatsApp sections |

## 4. Open questions for the owner (use placeholders, log in PROGRESS.md, do not block)

1. What happens to orders placed after the same-day cut-off (next-day delivery?).
2. Delivery fee and free-delivery threshold.
3. Return and exchange policy, and support hours.
4. Contact email and the WhatsApp number.
5. Nestora Instagram handle and the first 6 photos.
6. Any claims about authenticity or product checks that may be shown in The Nestora Promise.
7. Real product photos (until then use illustration-style placeholders in the brand colours).

## 5. Done means

- All 16 sections exist in the given order with the behaviour above, and sections without honest content hide themselves.
- Homepage at 360, 390, 768, 1024 and 1440px passes `node scripts/responsive-check.mjs --base http://localhost:5173 --routes /` with FAIL 0, and screenshots at 390 and 768 reviewed.
- No borders, no gradients, no placeholder reviews, no duplicate products across sections 5, 6 and 9.
- Lighthouse mobile run reported before and after in PROGRESS.md.
- `PROGRESS.md` updated (done, open questions, how to test).

## 6. Prompt

*"Read BRIEF.md, all ADDENDUM files, NESTORA_BRAND_BRIEF.md and PROGRESS.md. Build the homepage exactly as described in ADDENDUM_4_homepage_blueprint.md, in the given section order. Do this in three steps and update PROGRESS.md after each: (1) sections 01 to 05, (2) sections 06 to 10, (3) sections 11 to 16, then run the responsive check and fix every FAIL. Do not change database files or other pages."*

# Addendum 5: subcategory tiles (arch, product photo, cloud) and the mobile category page

Agents: read `BRIEF.md`, the earlier addenda, this file, then `PROGRESS.md`. This is a UI change plus one small admin feature. **No database migration is needed.** Design rules from BRIEF.md (Soft Cloud: no borders, no gradients) still apply.

**Reference implementation:** open `reference/category-tiles.html` in a browser (phone and desktop width) and copy its numbers exactly. It is plain HTML and CSS with six sample tiles, one tile in the "no image" state, and a mock category page around them. It already passes `scripts/responsive-check.mjs` with FAIL 0 and WARN 0 at 360, 390, 768, 1024 and 1440px. The sample images in `reference/img/` are placeholders only; the real app uses real product photos.

## 1. What the owner asked for

On the category page (for example Mother care), the subcategories are flat pastel blocks with an arrow chip in the corner. The owner wants them to look like his second reference image instead: a tall **arch-shaped tile**, a **product image** inside, a **cloud** at the bottom, and the **name** on the cloud. He also wants the phone view to be good.

This addendum **replaces**:
- the tile look in Addendum 2 (subcategory tiles on the category page),
- the "custom flat illustration" tile look in Addendum 4, section 04 (Shop by Everyday Needs),
- the BRIEF.md remark (section 3) that category tiles alternate arch shapes, round top and round bottom. The owner's reference uses the same arch on every tile; variety now comes from the colour cycle. BRIEF.md and Addendum 2 were updated to point here.
- If the project already has an `ArchTile` component (BRIEF.md structure), turn it into `CategoryTile` instead of creating a second one.

It does **not** change the two big top-level tiles in Addendum 4, section 03 (Mother care / Baby care).

## 2. Decision: flat colours, not gradients

The owner's reference image uses soft ombre gradients. BRIEF.md says **no gradients, no borders**, and the owner wrote that rule himself, so the tiles reproduce the same shapes and arrangement in **flat** colours. Do not add gradients, borders, outlines or shadows to the tile. If the owner later says gradients are allowed for these tiles, he will say so in a new addendum.

## 3. Tile anatomy

One shared component, `CategoryTile`, used on the category page, the subcategory page (if it lists children) and homepage section 04. No page may build its own tile.

```
        .--------.        arch top: a true half circle at every width
      /            \
     |   product    |      product image: 70% wide, 57% tall, starts 11% from the top,
     |    photo     |      object-contain, bottom-aligned, sits on the cloud
     |   ~~~~~~~~   |
     |  ( cloud )   |      cloud: flat lighter shade, full width, bottom of the tile
      \__ Diapers __/       label: bold, centred on the cloud, max 2 lines
```

Exact values (from the reference file):

| Part | Rule |
|---|---|
| Tile box | `aspect-ratio: 3 / 4`, `overflow: hidden`, `isolation: isolate`, `position: relative`, block-level link |
| Arch | `border-radius: 50% 50% 24px 24px / 37.5% 37.5% 24px 24px`. Plain `rounded-t-full` is wrong because it shrinks the arch on a tall box; use the elliptical radius above (Tailwind: `rounded-[50%_50%_24px_24px/37.5%_37.5%_24px_24px]`) |
| Tile colour | Flat, cycles by position: light peach `#FBE3D2`, light sage `#D5E0CF`, peach `#F6CDB5`, sand `#F0E4D4` (positions 1, 2, 3, 4, then repeat). Set as a CSS variable on the list item, so the tile and the cloud read the same variable |
| Cloud | Inline SVG, `viewBox="0 0 200 84"`, `width: 100%`, `height: auto`, anchored to the bottom, `z-index: 1`. Fill is a flat lighter shade of the tile colour: `color-mix(in srgb, var(--tile) 55%, white)`. Use this path: `M0 84V46C0 37 7 30 16 30C18 19 28 12 39 14C46 5 59 2 69 8C77 2 91 2 99 10C108 4 123 5 130 14C140 10 152 14 156 23C171 22 182 30 182 42C192 42 200 49 200 58V84Z`. It spans the full width and covers the rounded bottom corners, so no strip of tile colour shows under it |
| Product image | `<img>` absolutely positioned: `left 15%`, `top 11%`, `width 70%`, `height 57%`, `object-fit: contain`, `object-position: center bottom`, `z-index: 2`, `mix-blend-mode: multiply` (Tailwind `mix-blend-multiply`) so a white photo background disappears into the tile colour. `alt=""` because the label already names the category |
| Label | Absolutely positioned over the cloud: `left/right 8%`, `bottom 0`, `height 24%`, flex centred, `font-weight 800`, `font-size: clamp(0.9rem, 3.7vw, 1.05rem)` (never below 14px), `line-height 1.2`, two-line clamp, `overflow-wrap: anywhere`. Cocoa `#3B2F2A` on the light cloud passes AA |
| Whole tile | The whole tile is the link. **No arrow chip, no "Shop" button, no border, no shadow, no gradient** |
| Hover (desktop) | Product image moves up 4px, `transition 0.35s`, only inside `@media (prefers-reduced-motion: no-preference)`. The tile itself does not move or change colour |
| Focus | `:focus-visible` outline 3px forest `#4E6B4F`, offset 3px |
| Press (touch) | `-webkit-tap-highlight-color: transparent`; no sticky hover effects on touch screens |

Do not hand-draw the cloud per tile and do not use an image file for it. It is one small SVG component, `CloudBase`.

## 4. Layout of the tile list

The list is `<ul>` with each tile in an `<li>`.

| Width | Columns | Gap |
|---|---|---|
| Phone (up to 639px) | **always 2**, `repeat(2, minmax(0, 1fr))` | 12px |
| 640 to 1023px | 3 | 16px |
| 1024px and up | `repeat(auto-fill, minmax(10.5rem, 1fr))` inside the normal page container (about 5 to 6 per row) | 20px |

Rules:
- `auto-fill` (not `auto-fit`) on desktop, so a category with only 2 or 3 subcategories keeps normal-sized tiles instead of stretching them.
- Each `<li>` has `min-w-0`. No fixed pixel widths on tiles.
- An odd tile count on phones is fine; the last tile sits left. Do not centre it or stretch it.
- No horizontal scrolling carousel for tiles on phones; they wrap into rows.

## 5. Which image does a tile show

Use this order, per subcategory:

1. `categories.image_url`, if the admin set one.
2. Otherwise the **first image** (`images[0]`) of the **newest active, in-stock product** in that subcategory (`products.category_id = subcategory.id`, `is_active`, `stock > 0`, newest by `created_at`). For a top-level category tile, also look at products in its child subcategories.
3. Otherwise a flat brand illustration (crescent moon plus small cloud, see the "Maternity care" tile in the reference), so no tile is ever empty or broken.

Data fetching: do it with **one extra query per page**, not one per tile. Example: fetch the active in-stock products whose `category_id` is in the list of tile ids, ordered by `created_at desc`, selecting only `category_id` and `images`, then pick the first row per category in code. Tiles must not wait for each other; show the tile with the illustration state while images load (skeleton: flat sand arch, no spinner), and never shift the layout when the image arrives (the box already has its aspect ratio).

If an image fails to load (`onError`), fall back to step 3 for that tile.

## 6. Admin: image for a category or subcategory

On the existing admin Categories page, in the add and edit form (the same form for categories and subcategories), add an **Image** field:

- File picker (and drag and drop on desktop). Accept JPG, PNG and WebP, up to 5 MB.
- In the browser, resize so the longest side is at most 800px and convert to **WebP** (quality about 0.85) before upload. Show "Uploading" and an error state.
- Upload to the existing `product-images` bucket under `categories/<category id>-<timestamp>.webp` (the existing storage policies already allow admin writes to any path in that bucket, no change needed). For a category that is not saved yet, upload after the row is created, or keep the file in memory until save.
- Save the public URL to `categories.image_url`.
- **Live preview** right in the form, rendered with the real `CategoryTile`, so the admin sees exactly how the tile will look, including the colour and the label.
- **Remove image** button: sets `image_url` to null (best effort: also delete the old storage object). The tile then falls back to step 2 of section 5.
- Short hint under the field: "Best: one product on a plain white or light background, cropped close, JPG or PNG."
- On a phone the form is single column and usable with one hand (Addendum 3 rules apply).
- Do not make the image required.

When an admin replaces an existing image, delete the old storage object only after the new URL is saved (best effort, ignore failure).

## 7. Category page on a phone

Apply to the category and subcategory pages (use real slugs when testing):

- Breadcrumb on one line: `Home / Shop / <current>`. The current crumb has `min-w-0`, `truncate` (ellipsis). Links keep a 44px tap height.
- Heading with `clamp()` so a long category name never overflows at 360px; `break-words`.
- The intro line under the heading says **"Shop {Category} by need"** (for example "Shop Mother care by need"). Replace the current "Specialized in Mother care". Hide the line if the category has no subcategories.
- Tile list as in section 4, directly under the heading (no extra card around it).
- Below it, a heading "All {Category} products" and the product grid: **2 columns on phones**, 3 at 768px, 4 at 1024px and up, using the existing product card. Cards use `min-w-0`; names wrap (`break-words`), the "Add to cart" button uses the shared `Button` component.
- If the page has sort or filter controls: they must not wrap into three lines. Either one compact "Sort" control, or a row that scrolls horizontally inside its own container.
- Loading: skeleton tiles (flat sand arches) and skeleton product cards. Empty state: "No products in this category yet" with a button to Shop. A category with no subcategories simply shows the product grid with no tile list.

## 8. Accessibility

- The `<a>` wraps everything and gets the category name as its accessible name (the label text is enough, the image has `alt=""`).
- Colour contrast of the label is AA on all four cloud shades.
- Hover movement only with `prefers-reduced-motion: no-preference`.
- Tab order follows the visual order; focus ring is visible on all four tile colours.

## 9. Owner action items (not for the agents)

- **Fix the test names.** The subcategories in the screenshot are called "Pamper" and "Daiper" and sit under Mother care. They look like test data (and "Daiper" is a typo). Rename or delete them in Admin, Categories. Suggested real structure from the brand brief: *Baby care* → Diapers and wipes, Feeding, Bath and skin care, Baby clothing; *Mother care* → Maternity care, Skin care, Nursing and feeding. Agents must not seed these; the owner creates them so the names are his.
- **Real photos are what make this look right.** The reference image was an AI illustration; the live tile shows whatever product photo you upload, so take clean photos (one product, plain light background, cropped close, good light) or use supplier photos you are allowed to use. White or very pale products will take on a little of the tile colour (because of the multiply blend); that is expected and looks fine.
- Upload one photo per subcategory in Admin, Categories (or just add products with photos and the tile will pick one automatically).

## 10. Done means

1. `CategoryTile` and `CloudBase` exist and are the only tile implementation; the category page, the subcategory page and homepage section 04 all use it. No arrow chip remains anywhere.
2. The tile matches `reference/category-tiles.html` in shape, colour cycle, cloud, image position and label at 360, 390, 768 and 1440px (compare screenshots side by side).
3. Image fallback chain works: category image, then newest product image, then illustration; tested with all three states, plus a broken image URL.
4. Admin image upload, preview and remove work on desktop and on a 390px phone; uploaded files are WebP of at most 800px; `categories.image_url` is saved.
5. Edge cases checked: 1 tile, 2 tiles, 7 tiles, a 40-character category name, no products at all, loading and error states.
6. `node scripts/responsive-check.mjs` on the category routes (a category with subcategories, a subcategory, the homepage) reports **FAIL: 0**; the 390 and 768 screenshots were opened and reviewed.
7. No borders, gradients or shadows on tiles (check the computed styles), and no console errors.
8. `PROGRESS.md` lists the files changed, the routes tested, remaining warnings and the command used.

## 11. Prompt

*"Read BRIEF.md, all addenda up to ADDENDUM_5_subcategory_tiles.md, reference/category-tiles.html and PROGRESS.md. Do Addendum 5 only. Phase H: build the shared CategoryTile and CloudBase components exactly like reference/category-tiles.html (flat colours, no gradients, no borders), use them on the category page, the subcategory page and homepage section 04, implement the image fallback chain with one extra query per page, and fix the phone layout of the category page. Phase I: add the category image upload (resize to WebP of at most 800px, upload to product-images under categories/, save categories.image_url, live preview with the real tile, remove button) to the admin Categories form. Do not change database files. Run scripts/responsive-check.mjs on the category routes and the homepage, review the 390 and 768 screenshots yourself, and repeat until FAIL is 0. Report in PROGRESS.md."*

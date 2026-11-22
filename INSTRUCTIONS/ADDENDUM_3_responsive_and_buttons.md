# Addendum 3: responsive pass and button fix

Agents: read `BRIEF.md`, the earlier addenda, this file, then `PROGRESS.md`. This file is a bug-fix and quality pass. It changes no database logic and no features. Design rules from BRIEF.md section 3 (Soft Cloud: no borders, no gradients) still apply.

## 1. What the owner saw

Four screenshots (mobile width) of the same bug on different buttons:

- "Shop Essentials" has its arrow **below** the text.
- "Ask on WhatsApp" has its icon **above** the text.
- "Chat with Us (923001234567)" has its icon **above** the text.
- "Check Status" (full width) has its icon **above** the text, and its green is slightly different from the other primary buttons.

The owner reports the same kind of layout problem "everywhere" and says the site is not properly responsive.

## 2. Root cause (very likely)

Tailwind's preflight sets `svg, img { display: block }`. If a button or link-styled-as-button is `display: inline-block` (or plain block), a block-level icon always starts its own line, so the icon and label stack. The fix is not per-button tweaks. Buttons must be flex containers.

Also, the slightly different green on "Check Status" means that button is a one-off style, not the shared Button component. One-off buttons are the reason the bug shows up in many places.

## 3. Fix 1: one Button component, used everywhere

Create or repair a single `Button` component and replace **every** hand-styled button and button-like link (`<button>`, `<a>`, router `Link`) in the storefront, account, checkout and admin with it. No page may style its own button.

Requirements:
- Base classes include `inline-flex items-center justify-center gap-2 text-center` and `min-h-11` (44px).
- Icons are always direct flex children and never shrink: `[&>svg]:shrink-0 [&>svg]:size-5` (or the project's icon size token). Never rely on `inline`, `vertical-align` or margins to place an icon.
- Props: `variant` (`primary` forest on cream text, `secondary` peach on cocoa text, `soft` sand on cocoa text), `size`, `fullWidth`, `leadingIcon`, `trailingIcon`, `loading`, and an `as`/`asChild` option so a router `Link` or `<a>` gets exactly the same classes.
- Long labels must be allowed to wrap on small screens. Do **not** use `whitespace-nowrap` on buttons whose text can be long ("Chat with Us (+92 300 1234567)"); use `leading-tight` and let the label wrap while the icon stays beside the first line.
- Colours come only from the design tokens, so all primary buttons are the same green. No borders, no gradients.
- Visible `:focus-visible` outline, and a clear disabled and loading state.
- Phone numbers shown in labels come from the `settings` table or `brand.ts` and are formatted for display (for example `+92 300 1234567`), never as a raw `923001234567`.

Same rule for other icon plus text rows (chips, list rows, nav items, badges): make the container `flex items-center gap-*`.

## 4. Fix 2: responsive rules for the whole site

Design mobile-first. Required behaviour at 360, 390, 768, 1024 and 1440px wide:

- **No horizontal page scroll at any width.** Only a deliberately scrollable inner container (for example a wide admin table) may scroll sideways, and only inside its own box.
- Page container: `mx-auto w-full max-w-* px-4 sm:px-6 lg:px-8`. No fixed pixel widths on layout elements; use `max-w-*`, `w-full`, `min-w-0`.
- Flex and grid children that contain text need `min-w-0`. Use `grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))]` or `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` style grids; never a fixed 3 or 4 columns on a phone.
- Images and media: `max-w-full h-auto`, with `aspect-*` boxes and `object-cover` inside the arch masks so they never stretch or overflow.
- Text: fluid headings with `clamp()` (hero heading must not overflow at 360px), `break-words` on long names, no text smaller than 14px.
- Use `min-h-dvh` instead of `100vh`; respect safe areas (`env(safe-area-inset-*)`) for the sticky header, bottom bars and the WhatsApp floating button.
- Tap targets at least 44x44px on phones, with enough spacing between neighbours.
- Inputs use at least 16px font size on phones (prevents iOS zoom). Forms are single column on phones.
- Header: mobile menu (drawer or accordion) with subcategories; cart drawer width `w-[min(100%,24rem)]`; the WhatsApp floating button must not cover the checkout or "Add to cart" buttons.
- Modals and the review popup: `max-h-[90dvh] overflow-y-auto`, full-width on phones with comfortable padding, close button always reachable.
- Cards and tiles: the arch and blob shapes scale with the container (percent or `aspect-*`, not fixed px heights).
- Admin: sidebar becomes a top bar or drawer on phones. Data tables become stacked cards on phones, or scroll inside their own container. Forms and the category list from the Categories page must be usable one-handed on a phone.
- Check the empty, loading and error states at phone width too.

## 5. Tool: automatic responsive check

`scripts/responsive-check.mjs` opens each route at five widths, saves full-page screenshots and reports:
- horizontal scroll and the elements sticking out,
- **buttons or links whose icon is stacked above or below the label** (exactly the owner's bug),
- text wider than its button,
- tap targets under 40px on phones (warning).

Setup once: `npm i -D playwright && npx playwright install chromium`.

Run (dev server must be running):

```
node scripts/responsive-check.mjs --base http://localhost:5173 --routes /,/shop,/cart,/checkout,/track,/about,/contact,/login,/signup
```

Add every route that exists, including a category page, a subcategory page and a product page (use real slugs from the seed data). For pages behind login (account, orders, reviews, admin) create a Playwright storage state for a test account and pass `--storage-state auth.json`. Never commit that file or real credentials; add it to `.gitignore`.

The script exits with code 1 while any FAIL remains. Output goes to `qa-report/` (`report.md`, `report.json`, `screens/`). Add `qa-report/` and `auth.json` to `.gitignore`. Add an npm script, for example `"qa:responsive": "node scripts/responsive-check.mjs"`.

The script cannot judge looks. After it passes, open the phone (390) and tablet (768) screenshots for every route and fix anything that looks cramped, clipped, overlapping or too small.

## 6. Done means

1. `node scripts/responsive-check.mjs ...` over all routes (storefront, account, checkout, admin) reports **FAIL: 0**.
2. No page defines its own button styles; all buttons use the shared component.
3. Screenshots at 390 and 768 reviewed for every route; the four buttons from section 1 look correct.
4. `PROGRESS.md` lists routes tested, issues found and fixed, remaining warnings, and the command used.

## 7. Prompt

*"Read BRIEF.md, ADDENDUM_accounts_reviews.md, ADDENDUM_2_subcategories_history_reviews.md, ADDENDUM_3_responsive_and_buttons.md and PROGRESS.md. Do the responsive pass only. First fix the Button component and replace every one-off button and button-like link with it. Then install Playwright, run scripts/responsive-check.mjs on every route, fix all FAIL items, review the 390 and 768 screenshots yourself, and repeat until FAIL is 0. Do not change database files or add features. Report the results in PROGRESS.md."*

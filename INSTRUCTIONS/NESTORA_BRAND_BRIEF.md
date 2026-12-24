# Nestora: brand brief

Use this document to brief an AI designer. Everything under sections 1 to 9 can be pasted as is. Section 10 is a ready-made prompt. Section 11 is for the owner only, do not paste it.

Items marked **(decided)** are final. Items marked **(suggested)** are proposals the designer may refine.

---

## 1. Brand in one paragraph

**Nestora** is an online store for mother care and baby care, based in Lahore, Pakistan. The name joins "nest" and "ora": a safe, warm place for a mother and her baby. The brand is built to last for years, so it starts with mother care and baby care and can later grow into skin care, wellness and gifts without changing its name or look. **(decided)**

## 2. What Nestora sells

- Mother care and baby care essentials: diapers, baby milk, baby skin care, mother care and gentle skin care products. **(decided)**
- Only everyday care products. No medicines and nothing prescription-only. **(decided)**
- Planned category structure **(suggested)**: Baby care (Diapers and wipes, Feeding, Bath and skin care, Baby clothing) and Mother care (Maternity care, Skin care, Nursing and feeding).

## 3. Promise and service **(decided)**

- Delivery in Lahore on the **same day**, by Nestora's own team (no courier).
- Payment is **Cash on Delivery** at launch. Online payment (JazzCash, Easypaisa, cards) will be added later, so the design must not look cash-only forever.
- Customers can create an account, see their recent orders, track the current order, and review products they have actually received.

## 4. Audience

- Mothers, expecting mothers and young families in Lahore. Mostly on a phone, often at night or while holding a baby, so everything must be clear at a glance and easy to tap.
- They worry about safety and trust, and they want products delivered fast. They respond to calm, reassuring design, not loud sales banners.
- Comfortable with English and Roman Urdu. Many are first-time online buyers of baby products.

## 5. Brand personality and voice

- **Warm, calm, caring, trustworthy, simple.** Like a kind friend who knows about babies, not a clinic and not a toy shop.
- Premium but friendly. Soft, not childish. Reassuring, not salesy.
- Writing: short, plain sentences, positive and gentle. English first with small Roman Urdu touches where they feel natural. **(suggested)**
- Tagline directions **(suggested, not final)**: "Naram care, maa aur baby ke liye" / "A softer start for mother and baby" / "Gentle care, delivered today".
- Words to use: gentle, safe, soft, home, today, care. Words to avoid: cheap, hurry, hot deal, mega sale, medical claims such as "cures" or "treats".

## 6. Visual identity: "Soft Cloud" **(decided)**

### Idea
A soft, safe nest. Rounded arches, clouds and a crescent moon suggest a mother's embrace and a sleeping baby.

### Colours (flat, solid)

| Name | Hex | Use |
|---|---|---|
| Cream | `#FBF4EA` | page background |
| Sand | `#F0E4D4` | secondary blocks, inputs |
| Soft peach | `#F6CDB5` | hero, highlights |
| Light peach | `#FBE3D2` | cards, soft blocks |
| Sage | `#A9BFA3` | accents, image masks |
| Light sage | `#D5E0CF` | tiles, soft blocks |
| Forest green | `#4E6B4F` | primary buttons, links |
| Cocoa | `#3B2F2A` | text |

Text on cream, sand, peach and light sage is cocoa. Text on forest green is cream. Keep contrast readable (WCAG AA).

### Shapes
Arches, soft blobs, clouds, a crescent moon, large rounded corners, pill-shaped buttons. Sections are separated by cloud or wave shapes and colour blocks, never lines. Category tiles are tall arches holding a product photo, with a small cloud at the bottom carrying the name, in alternating flat colours (peach, sage, sand), so the row feels varied without changing the shape. Product photos sit inside arch or rounded masks on a coloured block.

### Typography
- Headings: **Fraunces**, a soft, warm serif.
- Body and interface: **Nunito Sans**.
- Body text 14px or larger. Leave room to add an Urdu font later.

### Illustration and imagery
Simple flat illustrations in the palette (clouds, moon, nest, leaves). Photos should be bright, natural and uncluttered. No stock-photo clichés.

### Hard rules
- **No borders** on cards, inputs, sections or buttons.
- **No gradients** anywhere.
- No glassmorphism, no heavy shadows (a soft shadow is allowed only on floating layers such as the cart drawer and popups), no purple or blue "AI template" look, no rows of identical outlined cards.
- It must not look like a generic AI-generated website. It should look like a real, designed brand.

## 7. Logo direction

- Wordmark "Nestora" in a soft, warm serif with a rounded feel (similar to Fraunces), cocoa brown.
- A simple symbol that works as a tiny app icon and favicon: a nest or arch shape holding a small crescent moon or cloud. Only the palette colours above.
- Flat vector only: no gradients, outlines, shadows or 3D.
- Needed versions: horizontal (symbol + wordmark), stacked, symbol only, one-colour (cocoa) and a version for dark or forest backgrounds.
- The final logo is still being created. Until then use a text wordmark with a small cloud shape as a placeholder.

## 8. Experience principles

1. **Brand first.** The first screen must show who Nestora is, what it sells and the promise (same-day delivery in Lahore) within a few seconds.
2. **Easy to understand.** Clear categories, clear prices (`Rs. 1,250`), clear "Add to cart". No clutter.
3. **Mobile first.** Designed for phones first, then tablet and desktop. Large tap targets, no sideways scrolling.
4. **Trust everywhere.** Show same-day delivery, Cash on Delivery, WhatsApp support, and real customer reviews (only from people who received the product).
5. **Calm motion.** Gentle floating clouds and fade-ups, respecting reduced-motion settings.

## 9. What the UI covers

- Storefront: home, shop, category and subcategory pages, product page with reviews, cart, checkout (name, mobile number, area, address; Lahore only), order confirmation, track order, about, contact, delivery and returns.
- Customer account: orders, live order tracking with a timeline, profile, reviews to write, and a gentle review popup after an order is delivered.
- Admin portal (inside the same site): dashboard, products, categories and subcategories, orders, reviews, settings. It follows the same brand but is calmer and more functional.
- Signature elements to design once and reuse: the logo, the arch product card, the category tile, the cloud divider, the pill button, the star rating, the order timeline, and the review popup.

## 10. Ready-made prompt

Copy this into the AI designer, followed by the sections above.

```
You are a senior brand and UI designer. Using the Nestora brand brief below, design the brand's UI.

Nestora is an online mother and baby care store in Lahore, Pakistan. Mobile first. Follow the "Soft Cloud" visual identity exactly: the given flat colours, arch, cloud and crescent-moon shapes, Fraunces headings and Nunito Sans body text. Absolutely no borders, no gradients, no glassmorphism and no generic AI-template look.

Deliver:
1. A mobile home page (390px wide) and a desktop home page.
2. A category page with subcategory tiles, and a product page with a review section.
3. Cart and checkout (Cash on Delivery, same-day delivery in Lahore).
4. Customer account: order list, order tracking timeline, and the review popup after delivery.
5. A small component sheet: pill buttons, arch product card, category tile, star rating, input fields, cloud divider.
6. The logo placeholder as a wordmark with a small cloud or moon symbol.

Explain briefly how each design shows the brand's warm, calm, trustworthy personality.
```

---

## 11. Owner notes (do not paste)

- **Name check still pending.** I found no baby or mother care brand called Nestora, but the name sounds close to Nestlé, which sells infant nutrition in Pakistan, and you plan to sell baby milk. Before spending on printing or ads, search the IPO Pakistan trademark records, ask an IP lawyer, and lock the `.pk` / `.com` domain and the Instagram and Facebook handles. Backup names that are less close to Nestlé (not searched yet): Nurora, Lumora, Amora, Nuvia.
- **Logo is not final.** When the logo is ready, replace `public/logo.svg` and update `src/config/brand.ts`. The site is built so name, colours and contact details change in one place.
- Product sourcing and supplier details are internal. Do not put them in public brand material.
- Tagline, WhatsApp number, domain and delivery cut-off time are still open decisions.

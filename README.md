# Nestora

Nestora is an online store for mother care and baby care products in Lahore, featuring same-day local delivery, Cash on Delivery (COD), and an integrated admin portal.

## Tech Stack

- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, React Router
- **Database & Auth**: Supabase (Postgres, Auth, Storage) via `@supabase/supabase-js` (strictly public anon key on frontend)
- **State Management**: Zustand with `localStorage` persistence
- **Forms & Validation**: `react-hook-form` + `zod`
- **Design System**: "Soft Cloud" custom design tokens (no borders, no gradients, arch and cloud shapes, WCAG AA contrast)
- **Deployment**: Vercel (static build)

## Design System: "Soft Cloud"

Strict design rules:
- **No borders** on cards, inputs, sections, or buttons. Contrast and hierarchy are created with color blocks, spacing, and shapes.
- **No gradients** anywhere (solid color blocks only).
- **No static shadows** (subtle shadows permitted only on floating layers like drawers and dropdowns).
- **Colors**:
  - `cream` (`#FBF4EA`): page background
  - `sand` (`#F0E4D4`): secondary blocks, inputs
  - `peach` (`#F6CDB5`): hero, highlights
  - `peach-light` (`#FBE3D2`): cards, soft blocks
  - `sage` (`#A9BFA3`): accents, image masks
  - `sage-light` (`#D5E0CF`): tiles, soft blocks
  - `forest` (`#4E6B4F`): primary buttons, links
  - `cocoa` (`#3B2F2A`): text
- **Typography**:
  - Headings: **Fraunces** (soft serif)
  - Body & UI: **Nunito Sans**
  - Reserved Urdu stack: **Noto Nastaliq Urdu**

## Project Structure

```
nestora/
├── public/
│   ├── favicon.svg          # Cloud brand favicon
│   └── logo.svg             # Placeholder wordmark + cloud logo
├── src/
│   ├── admin/               # Admin portal pages and route guards (Phase 4)
│   ├── components/          # Reusable "Soft Cloud" UI components (Phase 1)
│   ├── config/
│   │   ├── brand.ts         # Brand name, tagline, colors, fonts, contacts
│   │   └── copy.ts          # Centralized UI text & microcopy (Urdu-ready)
│   ├── lib/
│   │   ├── format.ts        # PKR currency formatter (Rs. 1,250), Pakistani phone validator
│   │   └── supabase.ts      # Supabase client (anon key only)
│   ├── pages/               # Storefront pages (Phase 1 & Phase 3)
│   ├── store/
│   │   └── cart.ts          # Zustand cart store with localStorage persistence
│   ├── App.tsx              # Phase verification and root view
│   ├── index.css            # Tailwind directives, CSS variables, base styles
│   └── main.tsx             # React DOM entry
├── supabase/
│   └── schema.sql           # Database schema, RLS policies, place_order RPC
├── .env.example             # Example environment variables
├── BRIEF.md                 # Project brief & requirements
├── PROGRESS.md              # Project progress log across agent handoffs
├── tailwind.config.ts       # Tailwind design tokens and font mappings
└── vite.config.ts           # Vite configuration with @/ path alias
```

## Getting Started

### 1. Prerequisites

- Node.js (v18 or higher recommended; developed on Node v24)
- npm (v9 or higher)

### 2. Installation

```bash
# Clone or navigate to the project directory
cd nestora

# Install dependencies
npm install
```

### 3. Environment Setup

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Add your Supabase project credentials:
```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key-here
```
> **Security Note:** Only the public `anon` key should ever be provided in frontend `.env`. Never expose the `service_role` key.

### 4. Database Setup

1. Create a project in [Supabase](https://supabase.com).
2. Go to the **SQL Editor** in Supabase and execute the entire contents of `supabase/schema.sql`.
3. In **Authentication → Providers → Email**, turn off "Allow new users to sign up".
4. Add an admin user in **Authentication → Users**.
5. Grant admin access via SQL:
   ```sql
   insert into public.admins (user_id) select id from auth.users where email = 'YOUR_ADMIN_EMAIL';
   ```

### 5. Running the Application

```bash
# Start development server
npm run dev

# Type check and build for production
npm run build

# Preview production build
npm run preview

# Lint TypeScript and React code
npm run lint

# Format code with Prettier
npm run format
```

## Rules for Development

- **Single source of truth for brand**: Never hardcode "Nestora", contact numbers, or tagline in components. Always read from `src/config/brand.ts` and `src/config/copy.ts`.
- **Currency formatting**: Always format prices via `formatPKR(price)` from `src/lib/format.ts` to output `Rs. 1,250`.
- **Phone numbers**: All customer phone numbers must be validated 11-digit Pakistani mobile numbers (`03XXXXXXXXX`) via `isValidPakistaniPhone()` or `pakistaniPhoneSchema`.
- **Zero borders / Zero gradients**: Maintain the "Soft Cloud" visual identity strictly.

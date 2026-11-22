-- Nestora: Dev-only seed script
-- Inserts 2 standard categories and 8 sample products (4 Mother care, 4 Baby care)
-- Safe to run multiple times in Supabase SQL editor.

-- =====================================================================
-- 1. Categories (Ensure 2 categories exist with complete descriptions)
-- =====================================================================

insert into public.categories (name, slug, description, sort_order, is_active)
values
  (
    'Mother care',
    'mother-care',
    'Thoughtful essentials for nursing comfort, postpartum healing, and gentle daily maternity care.',
    1,
    true
  ),
  (
    'Baby care',
    'baby-care',
    'Safe, hypoallergenic washes, soothing lotions, pure wipes, and newborn essentials.',
    2,
    true
  )
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  sort_order = excluded.sort_order,
  is_active = excluded.is_active;

-- =====================================================================
-- 2. Products (8 sample products: mother care and baby care only, no medicines)
-- =====================================================================

-- Product 1: Chamomile Baby Wash (Baby care)
insert into public.products (
  category_id, name, slug, description, price, compare_at_price, stock, images, is_active, is_featured
)
select
  c.id,
  'Soothing Chamomile Baby Wash & Shampoo (300ml)',
  'gentle-baby-wash',
  'Tear-free, plant-based cleansing wash with calming chamomile and organic aloe vera.',
  1450.00,
  1750.00,
  24,
  array['/placeholder-baby-wash.svg'],
  true,
  true
from public.categories c where c.slug = 'baby-care'
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  stock = excluded.stock,
  images = excluded.images,
  is_active = excluded.is_active,
  is_featured = excluded.is_featured;

-- Product 2: Newborn Diapers (Baby care)
insert into public.products (
  category_id, name, slug, description, price, compare_at_price, stock, images, is_active, is_featured
)
select
  c.id,
  'Gentle Touch Newborn Diapers (Size 1, 48 Pack)',
  'ultra-dry-diapers-newborn',
  'Cloud-soft waistbands and wetness indicator for zero leaks and happy sleep.',
  2850.00,
  3200.00,
  40,
  array['/placeholder-diapers.svg'],
  true,
  true
from public.categories c where c.slug = 'baby-care'
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  stock = excluded.stock,
  images = excluded.images,
  is_active = excluded.is_active,
  is_featured = excluded.is_featured;

-- Product 3: Oat & Shea Baby Lotion (Baby care)
insert into public.products (
  category_id, name, slug, description, price, compare_at_price, stock, images, is_active, is_featured
)
select
  c.id,
  'Hydrating Oat & Shea Baby Lotion (250ml)',
  'hydrating-oat-lotion',
  'Rich colloidal oatmeal and shea butter to protect baby against dryness and cold winds.',
  1650.00,
  1950.00,
  15,
  array['/placeholder-lotion.svg'],
  true,
  true
from public.categories c where c.slug = 'baby-care'
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  stock = excluded.stock,
  images = excluded.images,
  is_active = excluded.is_active,
  is_featured = excluded.is_featured;

-- Product 4: Bamboo Baby Wipes (Baby care)
insert into public.products (
  category_id, name, slug, description, price, compare_at_price, stock, images, is_active, is_featured
)
select
  c.id,
  '99% Pure Water Bamboo Baby Wipes (3 x 80 Pack)',
  'pure-water-wipes-bundle',
  'Thick, ultra-gentle unscented water wipes formulated for hands, faces, and diaper changes.',
  1150.00,
  1350.00,
  35,
  array['/placeholder-wipes.svg'],
  true,
  true
from public.categories c where c.slug = 'baby-care'
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  stock = excluded.stock,
  images = excluded.images,
  is_active = excluded.is_active,
  is_featured = excluded.is_featured;

-- Product 5: Organic Nipple Butter (Mother care)
insert into public.products (
  category_id, name, slug, description, price, compare_at_price, stock, images, is_active, is_featured
)
select
  c.id,
  'Organic Soothing Nipple Butter (60ml)',
  'organic-nipple-butter',
  '100% certified organic herbal balm for nursing mothers. No petroleum or artificial preservatives.',
  1250.00,
  null,
  18,
  array['/placeholder-nipple-butter.svg'],
  true,
  true
from public.categories c where c.slug = 'mother-care'
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  stock = excluded.stock,
  images = excluded.images,
  is_active = excluded.is_active,
  is_featured = excluded.is_featured;

-- Product 6: Herbal Perineal Spray (Mother care)
insert into public.products (
  category_id, name, slug, description, price, compare_at_price, stock, images, is_active, is_featured
)
select
  c.id,
  'Soothing Herbal Perineal Mist (120ml)',
  'herbal-perineal-spray',
  'Cooling cucumber and organic witch hazel postpartum recovery mist for tender skin after birth.',
  1850.00,
  2100.00,
  14,
  array['/placeholder-lotion.svg'],
  true,
  false
from public.categories c where c.slug = 'mother-care'
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  stock = excluded.stock,
  images = excluded.images,
  is_active = excluded.is_active,
  is_featured = excluded.is_featured;

-- Product 7: Bamboo Breast Pads (Mother care)
insert into public.products (
  category_id, name, slug, description, price, compare_at_price, stock, images, is_active, is_featured
)
select
  c.id,
  'Ultra-Soft Bamboo Washable Breast Pads (6 Pairs)',
  'nursing-comfort-pads',
  'Breathable, leak-proof, multi-layer organic bamboo pads designed for gentle nursing comfort.',
  950.00,
  1200.00,
  25,
  array['/placeholder-wipes.svg'],
  true,
  false
from public.categories c where c.slug = 'mother-care'
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  stock = excluded.stock,
  images = excluded.images,
  is_active = excluded.is_active,
  is_featured = excluded.is_featured;

-- Product 8: Belly Nourishing Oil (Mother care)
insert into public.products (
  category_id, name, slug, description, price, compare_at_price, stock, images, is_active, is_featured
)
select
  c.id,
  'Sweet Almond & Rosehip Belly Oil (100ml)',
  'stretch-mark-nourishing-oil',
  'Cold-pressed vitamin-rich botanicals to deeply hydrate stretching bellies and restore skin elasticity.',
  2250.00,
  null,
  16,
  array['/placeholder-baby-wash.svg'],
  true,
  true
from public.categories c where c.slug = 'mother-care'
on conflict (slug) do update set
  name = excluded.name,
  description = excluded.description,
  price = excluded.price,
  compare_at_price = excluded.compare_at_price,
  stock = excluded.stock,
  images = excluded.images,
  is_active = excluded.is_active,
  is_featured = excluded.is_featured;

-- =====================================================================
-- 3. Settings Update (Defaults for Lahore market)
-- =====================================================================

update public.settings
   set store_open = true,
       same_day_cutoff = '18:00',
       delivery_fee = 150.00,
       free_delivery_above = 3000.00,
       whatsapp_number = '923001234567'
 where id = 1;

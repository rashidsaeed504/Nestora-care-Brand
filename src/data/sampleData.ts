export interface SampleCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  itemCount: number;
  shapeVariant: 'arch-top' | 'arch-bottom';
  bgColor: 'peach-light' | 'sage-light' | 'sand' | 'peach';
  accentColor: string;
  iconName: string;
}

export interface SampleProduct {
  id: string;
  slug: string;
  name: string;
  categorySlug: string;
  categoryName: string;
  description: string;
  price: number;
  compareAtPrice?: number | null;
  stock: number;
  badge?: string;
  imageUrl: string;
  isFeatured: boolean;
}

export const sampleCategories: SampleCategory[] = [
  {
    id: 'cat-1',
    slug: 'diapers-wipes',
    name: 'Diapers & Gentle Wipes',
    description:
      'Ultra-soft, breathable diapering essentials designed for delicate newborn comfort.',
    itemCount: 16,
    shapeVariant: 'arch-top',
    bgColor: 'sage-light',
    accentColor: '#4E6B4F',
    iconName: 'Package',
  },
  {
    id: 'cat-2',
    slug: 'baby-skincare',
    name: 'Baby Skincare & Bath',
    description: 'Hypoallergenic washes, soothing balms, and tear-free daily care.',
    itemCount: 24,
    shapeVariant: 'arch-bottom',
    bgColor: 'peach-light',
    accentColor: '#3B2F2A',
    iconName: 'Sparkles',
  },
  {
    id: 'cat-3',
    slug: 'feeding-nutrition',
    name: 'Baby Feeding & Milk',
    description: 'Authentic formulas, sterilizing accessories, and safe feeding essentials.',
    itemCount: 18,
    shapeVariant: 'arch-top',
    bgColor: 'sand',
    accentColor: '#4E6B4F',
    iconName: 'Milk',
  },
  {
    id: 'cat-4',
    slug: 'mother-care',
    name: 'Maternity & Mother Care',
    description: 'Postpartum recovery, organic nipple care, and gentle essentials for mothers.',
    itemCount: 12,
    shapeVariant: 'arch-bottom',
    bgColor: 'peach',
    accentColor: '#3B2F2A',
    iconName: 'Heart',
  },
];

export const sampleProducts: SampleProduct[] = [
  {
    id: 'prod-1',
    slug: 'gentle-baby-wash',
    name: 'Soothing Chamomile Baby Wash & Shampoo (300ml)',
    categorySlug: 'baby-skincare',
    categoryName: 'Baby Skincare',
    description:
      'Tear-free, plant-based cleansing wash with calming chamomile and organic aloe vera.',
    price: 1450,
    compareAtPrice: 1750,
    stock: 24,
    badge: 'Best Seller',
    imageUrl: '/placeholder-baby-wash.svg',
    isFeatured: true,
  },
  {
    id: 'prod-2',
    slug: 'ultra-dry-diapers-newborn',
    name: 'Gentle Touch Newborn Diapers (Size 1, 48 Pack)',
    categorySlug: 'diapers-wipes',
    categoryName: 'Diapers & Wipes',
    description: 'Cloud-soft waistbands and wetness indicator for zero leaks and happy sleep.',
    price: 2850,
    compareAtPrice: 3200,
    stock: 40,
    badge: 'Essential',
    imageUrl: '/placeholder-diapers.svg',
    isFeatured: true,
  },
  {
    id: 'prod-3',
    slug: 'organic-nipple-butter',
    name: 'Organic Soothing Nipple Butter (60ml)',
    categorySlug: 'mother-care',
    categoryName: 'Mother Care',
    description:
      '100% certified organic herbal balm for nursing mothers. No petroleum or artificial preservatives.',
    price: 1250,
    compareAtPrice: null,
    stock: 18,
    badge: 'Mother Favorite',
    imageUrl: '/placeholder-nipple-butter.svg',
    isFeatured: true,
  },
  {
    id: 'prod-4',
    slug: 'hydrating-oat-lotion',
    name: 'Hydrating Oat & Shea Baby Lotion (250ml)',
    categorySlug: 'baby-skincare',
    categoryName: 'Baby Skincare',
    description:
      'Rich colloidal oatmeal and shea butter to protect baby against dryness and cold winds.',
    price: 1650,
    compareAtPrice: 1950,
    stock: 15,
    badge: 'Gentle',
    imageUrl: '/placeholder-lotion.svg',
    isFeatured: true,
  },
  {
    id: 'prod-5',
    slug: 'pure-water-wipes-bundle',
    name: '99% Pure Water Bamboo Baby Wipes (3 x 80 Pack)',
    categorySlug: 'diapers-wipes',
    categoryName: 'Diapers & Wipes',
    description:
      'Thick, ultra-gentle unscented water wipes formulated for hands, faces, and diaper changes.',
    price: 1150,
    compareAtPrice: 1350,
    stock: 35,
    badge: 'Value Pack',
    imageUrl: '/placeholder-wipes.svg',
    isFeatured: true,
  },
  {
    id: 'prod-6',
    slug: 'stage-1-infant-formula',
    name: 'Stage 1 Gentle Infant Formula (400g)',
    categorySlug: 'feeding-nutrition',
    categoryName: 'Baby Feeding',
    description:
      'Essential vitamins, iron, and DHA for complete infant nutrition from birth to 6 months.',
    price: 2450,
    compareAtPrice: null,
    stock: 12,
    badge: 'Same-Day Delivery',
    imageUrl: '/placeholder-formula.svg',
    isFeatured: true,
  },
];

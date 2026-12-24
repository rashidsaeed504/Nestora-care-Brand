/**
 * src/config/home.ts
 *
 * Single source of truth for all Homepage content, copy, and layout metadata.
 * Complies with ADDENDUM_4_homepage_blueprint.md:
 * - Nothing hard-coded in JSX
 * - Dynamic values read from settings table and brand.ts
 * - Soft Cloud rules (no borders, no gradients, honest copy, no fake reviews)
 */

import { brand } from './brand';

export interface EverydayNeedTileConfig {
  id: string;
  slug: string;
  fallbackSlugs?: string[];
  title: string;
  shortDesc: string;
  shapeVariant: 'arch-top' | 'arch-bottom' | 'blob' | 'pill';
  bgColor: 'peach-light' | 'sage-light' | 'sand' | 'cream';
  illustrationType: 'diapers' | 'feeding' | 'bath' | 'clothing' | 'maternity' | 'nursing';
}

export interface PromisePoint {
  id: string;
  title: string;
  description: string;
  shape: 'arch-top' | 'arch-bottom' | 'blob' | 'pill';
  bgColor: 'sage-light' | 'peach-light' | 'sand' | 'cream';
}

export interface HowItWorksStep {
  step: number;
  title: string;
  description: string;
  bgColor: 'cream' | 'peach-light' | 'sage-light' | 'sand';
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface InstagramPostItem {
  id: string;
  image: string;
  alt: string;
  href: string;
  shapeVariant: 'arch-top' | 'arch-bottom' | 'rounded';
}

export const homeConfig = {
  // 01. Announcement Bar
  announcement: {
    message: 'Same-day delivery in Lahore · Cash on Delivery',
    storeClosedMessage: "We're not taking orders right now",
    whatsappLabel: 'Chat on WhatsApp',
  },

  // 02. Hero Section
  hero: {
    badge: 'Same-Day Delivery in Lahore',
    heading: 'Gentle care for mother and baby',
    headingRomanUrdu: 'Naram care, maa aur baby ke liye',
    subtext: 'Same-day delivery in Lahore, delivered by our own team with Cash on Delivery.',
    primaryCta: 'Shop essentials',
    secondaryCta: 'Ask on WhatsApp',
    chips: [
      { id: 'same-day', label: 'Same-day in Lahore' },
      { id: 'cod', label: 'Cash on Delivery' },
      { id: 'care', label: 'Direct Care Team' },
    ],
  },

  // 03. Shop by Category
  categoriesSection: {
    badge: 'Departments',
    heading: 'Shop by Category',
    subtext: 'Carefully curated essentials for mother and child.',
    ctaText: 'Shop Department',
  },

  // 04. Everyday Needs
  everydayNeeds: {
    badge: 'Daily Essentials',
    heading: 'Shop by Everyday Needs',
    subtext: 'Quickly find what your family needs today across Lahore.',
    tiles: [
      {
        id: 'diapers',
        slug: 'diapers-wipes',
        fallbackSlugs: ['baby-care'],
        title: 'Diapers & Wipes',
        shortDesc: 'Gentle on skin, ultra-absorbent day & night',
        shapeVariant: 'arch-top',
        bgColor: 'sage-light',
        illustrationType: 'diapers',
      },
      {
        id: 'feeding',
        slug: 'feeding-nutrition',
        fallbackSlugs: ['baby-care'],
        title: 'Feeding & Nutrition',
        shortDesc: 'Pure formulas, ergonomic bottles & weaning essentials',
        shapeVariant: 'blob',
        bgColor: 'peach-light',
        illustrationType: 'feeding',
      },
      {
        id: 'bath',
        slug: 'baby-skincare',
        fallbackSlugs: ['gentle-baby-wash', 'baby-care'],
        title: 'Bath & Skin Care',
        shortDesc: 'Tear-free washes, calming lotions & balms',
        shapeVariant: 'arch-bottom',
        bgColor: 'sand',
        illustrationType: 'bath',
      },
      {
        id: 'clothing',
        slug: 'baby-clothing',
        fallbackSlugs: ['baby-care'],
        title: 'Baby Clothing',
        shortDesc: 'Soft breathable cotton rompers & swaddles',
        shapeVariant: 'pill',
        bgColor: 'cream',
        illustrationType: 'clothing',
      },
      {
        id: 'maternity',
        slug: 'mother-care',
        fallbackSlugs: ['mother-care'],
        title: 'Maternity Care',
        shortDesc: 'Comforting balms, belly butter & postpartum relief',
        shapeVariant: 'arch-top',
        bgColor: 'peach-light',
        illustrationType: 'maternity',
      },
      {
        id: 'nursing',
        slug: 'nursing-feeding',
        fallbackSlugs: ['mother-care'],
        title: 'Nursing & Comfort',
        shortDesc: 'Nipple butters, organic nursing pads & teas',
        shapeVariant: 'blob',
        bgColor: 'sage-light',
        illustrationType: 'nursing',
      },
    ] as EverydayNeedTileConfig[],
  },

  // 05. Bestsellers & New Arrivals
  bestsellers: {
    bestsellerBadge: 'Most Loved',
    bestsellerHeading: 'Bestsellers',
    bestsellerSubtext: 'The daily favorites trusted most by Lahore parents this month.',
    newArrivalsBadge: 'Fresh In Store',
    newArrivalsHeading: 'New Arrivals',
    newArrivalsSubtext: 'Gentle, verified essentials freshly stocked in our Lahore inventory.',
    viewAllCta: 'View All Products',
  },

  // 06. A Little Care for Mom Too
  momFeature: {
    badge: 'Maternal Wellness',
    heading: 'A little care for mom too',
    subtext: 'You look after everyone else. Here are gentle essentials crafted just for your comfort and recovery.',
    ctaText: 'Shop Mother Care',
  },

  // 07. The Nestora Promise
  promise: {
    badge: 'Our Commitment',
    heading: 'The Nestora Promise',
    subtext: 'Honest family care without shortcuts, gimmicks, or medicine sales.',
    points: [
      {
        id: 'p1',
        title: 'Same-day delivery in Lahore',
        description: 'Delivered directly by our own trusted team to your doorstep.',
        shape: 'arch-top',
        bgColor: 'sage-light',
      },
      {
        id: 'p2',
        title: 'Cash on Delivery',
        description: 'No prepayment required. Check your package and pay upon arrival.',
        shape: 'blob',
        bgColor: 'peach-light',
      },
      {
        id: 'p3',
        title: 'Gentle everyday essentials',
        description: 'Carefully curated mother and baby goods. We strictly do not sell medicines.',
        shape: 'arch-bottom',
        bgColor: 'sand',
      },
      {
        id: 'p4',
        title: 'Real help on WhatsApp',
        description: 'Talk to a real person from our Lahore care team whenever you have questions.',
        shape: 'pill',
        bgColor: 'cream',
      },
    ] as PromisePoint[],
  },

  // 08. How Nestora Works
  howItWorks: {
    badge: 'Simple & Transparent',
    heading: 'How Nestora Works',
    subtext: 'Simple, direct doorstep ordering designed for busy parents.',
    steps: [
      {
        step: 1,
        title: 'Choose your essentials',
        description: 'Browse curated mother care and baby essentials.',
        bgColor: 'cream',
      },
      {
        step: 2,
        title: 'Place your order',
        description: 'Simple checkout. No online payment needed upfront.',
        bgColor: 'peach-light',
      },
      {
        step: 3,
        title: 'We deliver today',
        description: 'Our own delivery team brings your package anywhere in Lahore.',
        bgColor: 'sage-light',
      },
      {
        step: 4,
        title: 'Pay on delivery',
        description: 'Pay cash at your door and let us know how we did.',
        bgColor: 'sand',
      },
    ] as HowItWorksStep[],
  },

  // 09. Featured Essentials
  featured: {
    badge: 'Curated Selection',
    heading: 'Featured Essentials',
    subtext: 'Thoughtfully selected mother and baby care for everyday health and calm.',
    viewAllCta: 'View All Products',
  },

  // 10. Same-Day Delivery CTA
  deliveryCta: {
    heading: 'Order today, get it today',
    subtextBeforeCutoff: 'Delivered by our own team anywhere in Lahore. Order before {cutoff} for same-day delivery.',
    subtextAfterCutoff: "Orders placed after {cutoff} are scheduled for the next available delivery. We'll confirm on WhatsApp.",
    primaryCta: 'Shop Now',
    secondaryCta: 'Check Delivery Area',
    deliveryAreaNote: 'We currently deliver directly across all Lahore residential and commercial sectors.',
  },

  // 11. Customer Reviews
  reviewsSection: {
    badge: 'Verified Feedback',
    heading: 'Trusted by Lahore Families',
    subtext: 'Real experiences from parents who have received our doorstep deliveries.',
    minReviewsToShow: 3,
  },

  // 12. A Note from Nestora
  brandNote: {
    title: 'A note from Nestora',
    paragraphs: [
      "A nest should feel safe. That's what we're building at Nestora: gentle everyday essentials for mothers and babies, chosen with care and delivered the same day, by our own team, anywhere in Lahore.",
      "We're a small team, and every order matters to us.",
    ],
    signoff: 'The Nestora team',
    aboutCta: 'Read our story',
  },

  // 13. Frequently Asked Questions
  faq: {
    badge: 'Common Questions',
    heading: 'Frequently Asked Questions',
    subtext: 'Clear answers about delivery, payment, and product safety.',
    items: [
      {
        id: 'faq-1',
        question: 'Do you deliver outside Lahore?',
        answer: 'Right now we deliver exclusively within Lahore using our own dedicated team to ensure fast, reliable same-day delivery.',
      },
      {
        id: 'faq-2',
        question: 'How fast is delivery?',
        answer: 'Orders placed before our daily cutoff time are hand-delivered the very same day. Orders placed afterwards are dispatched the next morning.',
      },
      {
        id: 'faq-3',
        question: 'How do I pay?',
        answer: 'We accept Cash on Delivery (COD). You simply pay the delivery rider when your package arrives at your doorstep.',
      },
      {
        id: 'faq-4',
        question: 'Is there a delivery fee?',
        answer: 'Delivery fees are calculated at checkout based on current order value. Free delivery is automatically applied on qualifying order sizes.',
      },
      {
        id: 'faq-5',
        question: 'How do I track my order?',
        answer: 'You can sign in to Account → Orders for live status updates, or use our Track Order page with your order number and mobile phone number.',
      },
      {
        id: 'faq-6',
        question: 'Do I need an account to order?',
        answer: 'No. You can check out as a guest anytime. Creating a free account lets you review past orders, track dispatch progress, and leave verified reviews.',
      },
      {
        id: 'faq-7',
        question: 'Who can write a review?',
        answer: 'Only verified customers who have placed and received a delivered order can submit reviews for products they received.',
      },
      {
        id: 'faq-8',
        question: 'Are your products safe for babies?',
        answer: 'We choose gentle everyday care products and we strictly do not sell medicines. For any medical concern or allergy, please consult your pediatrician.',
      },
      {
        id: 'faq-9',
        question: 'What is your return policy?',
        answer: 'We accept returns on unopened, intact essentials in their original packaging. Please see our Delivery and Returns policy page for full details.',
      },
    ] as FaqItem[],
    whatsappPrompt: 'Still have a question? Ask on WhatsApp',
  },

  // 14. Instagram Feed (curated list, only shown if at least 6 images and handle exists)
  instagram: {
    heading: 'Follow @{handle}',
    subtext: 'Daily moments of calm, baby care tips, and doorstep stories in Lahore.',
    ctaText: 'Visit Instagram Profile',
    posts: [] as InstagramPostItem[],
  },

  // 15. WhatsApp Support CTA
  whatsAppCta: {
    heading: "Questions? We're a message away",
    subtext: 'Need advice on baby sizing, product suitability, or immediate delivery status? Chat with our Lahore care team.',
    buttonText: 'Chat with us on WhatsApp',
  },

  // 16. Footer
  footer: {
    description: `${brand.name} delivers gentle everyday mother and baby care essentials across Lahore with Cash on Delivery and same-day doorstep dispatch.`,
    deliveringText: 'Delivering within Lahore only',
    paymentMention: 'Cash on Delivery (COD) accepted at your door.',
    quickLinksTitle: 'Quick Links',
    shopTitle: 'Shop Departments',
    helpTitle: 'Help & Support',
    accountTitle: 'My Account',
  },
};

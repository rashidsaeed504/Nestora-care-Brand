/**
 * Brand Configuration for Nestora
 *
 * IMPORTANT: Brand name, tagline, contact details, fonts, and colors must NEVER
 * be hardcoded into UI components. Read all brand settings from this file
 * or the database settings table.
 */

export interface BrandConfig {
  name: string;
  tagline: string;
  shortTagline: string;
  description: string;
  logo: {
    src: string;
    alt: string;
    width: number;
    height: number;
  };
  contact: {
    city: string;
    province: string;
    country: string;
    serviceArea: string;
    defaultPhone: string;
    defaultWhatsApp: string; // WhatsApp international format without '+' or spaces, e.g. '923001234567'
    email: string;
  };
  market: {
    targetCity: 'Lahore';
    deliveryType: 'Same-day delivery';
    defaultPaymentMethod: 'cod'; // Cash on Delivery
    supportedPaymentMethods: Array<{
      id: string;
      name: string;
      description: string;
      available: boolean;
    }>;
  };
  currency: {
    code: 'PKR';
    symbol: 'Rs.';
    label: 'Pakistani Rupee';
  };
  colors: {
    cream: string;
    sand: string;
    peach: string;
    peachLight: string;
    sage: string;
    sageLight: string;
    forest: string;
    cocoa: string;
  };
  fonts: {
    heading: string[];
    body: string[];
    urdu: string[];
  };
}

export const brand: BrandConfig = {
  name: 'Nestora',
  tagline: 'Gentle mother & baby care, delivered same-day in Lahore',
  shortTagline: 'Mother & baby care for Lahore',
  description:
    'Thoughtfully curated essentials for mother and baby care, diapers, nutrition, and gentle skin care. Fast, reliable same-day delivery right to your door in Lahore.',
  logo: {
    src: '/logo.svg',
    alt: 'Nestora - Mother & Baby Care',
    width: 240,
    height: 56,
  },
  contact: {
    city: 'Lahore',
    province: 'Punjab',
    country: 'Pakistan',
    serviceArea: 'All residential and commercial sectors in Lahore',
    defaultPhone: '03001234567',
    defaultWhatsApp: '923001234567',
    email: 'hello@nestora.pk',
  },
  market: {
    targetCity: 'Lahore',
    deliveryType: 'Same-day delivery',
    defaultPaymentMethod: 'cod',
    supportedPaymentMethods: [
      {
        id: 'cod',
        name: 'Cash on Delivery',
        description: 'Pay cash when your order arrives at your doorstep.',
        available: true,
      },
      {
        id: 'jazzcash',
        name: 'JazzCash',
        description: 'Direct mobile wallet payment (Coming soon)',
        available: false,
      },
      {
        id: 'easypaisa',
        name: 'Easypaisa',
        description: 'Direct mobile wallet payment (Coming soon)',
        available: false,
      },
      {
        id: 'card',
        name: 'Debit / Credit Card',
        description: 'Visa & Mastercard (Coming soon)',
        available: false,
      },
    ],
  },
  currency: {
    code: 'PKR',
    symbol: 'Rs.',
    label: 'Pakistani Rupee',
  },
  colors: {
    cream: '#FBF4EA',
    sand: '#F0E4D4',
    peach: '#F6CDB5',
    peachLight: '#FBE3D2',
    sage: '#A9BFA3',
    sageLight: '#D5E0CF',
    forest: '#4E6B4F',
    cocoa: '#3B2F2A',
  },
  fonts: {
    heading: ['Fraunces', 'Georgia', 'serif'],
    body: ['Nunito Sans', 'system-ui', 'sans-serif'],
    urdu: ['Noto Nastaliq Urdu', 'serif'],
  },
};

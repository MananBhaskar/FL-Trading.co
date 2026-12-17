// FL Trading.co - Centralized Mock Product Data Store
import { ProductItem } from '@/types/product';

export const MOCK_PRODUCTS: ProductItem[] = [
  {
    id: 'skyfee-starter-kit',
    name: 'Skyfee™ Fresher Activation Starter Kit',
    tagline: '6 Packs × 20 Pads = 120 Total Pads • Lifetime ID Activation',
    category: 'Starter Activation Kit',
    price: 1500,
    mrp: 1500,
    retailMargin: 0,
    bv: 0,
    packCount: 6,
    padCount: 120,
    size: 'XL with Wings (290mm)',
    image: '/skyfee-product.jpg',
    isStarterKit: true,
    badge: 'Official Activation Kit',
    inStock: true,
    stockCount: 1500,
    rating: 4.9,
    reviewsCount: 3842,
    features: [
      'Cotton-Soft Top Layer for delicate skin',
      'Rash-Free Anti-Bacterial Anion Green Strip',
      '24/7 Day & Night Leak-Proof Protection',
      'Advanced Gel Core with Odor Lock',
      'IS 5405:2019 Certified Quality',
      'Instant Lifetime ID Activation'
    ],
    description: 'The official ₹1,500 ID Activation Kit for FL Trading.co associates. Comes with 6 full packs of Skyfee™ Anion Sanitary Pads (20 pads per pack = 120 total pads) to permanently activate your ID for payouts.',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-11-20T10:00:00.000Z'
  },
  {
    id: 'skyfee-single-pack',
    name: 'Skyfee™ Anion Sanitary Pad (Single Pack)',
    tagline: '20 Pads XL with Wings • High-Repeat Monthly Repurchase',
    category: 'Monthly Repurchase',
    price: 250,
    mrp: 250,
    retailMargin: 0,
    bv: 25,
    packCount: 1,
    padCount: 20,
    size: 'XL with Wings (290mm)',
    image: '/skyfee-product.jpg',
    isStarterKit: false,
    badge: 'Monthly Essential',
    inStock: true,
    stockCount: 4200,
    rating: 4.9,
    reviewsCount: 1920,
    features: [
      '20 Super Soft Cotton Pads with Anion Chip',
      '₹250 Single Pack (20 Pads)',
      'Generates ₹8 per pack across 8 generations',
      'Breathable Bottom Layer with Anti-Leak Barrier',
      'Wings for zero side-leakage confidence'
    ],
    description: 'The core repeat-order unit of the FL Trading.co business. Designed for monthly organic repurchase at ₹250 per pack. Generates flat 8% generational repurchase commissions (₹8 per pack) across 8 levels for steady passive residual income.',
    createdAt: '2026-01-01T00:00:00.000Z',
    updatedAt: '2026-11-20T10:00:00.000Z'
  }
];

export const MOCK_PRODUCT_CATEGORIES = [
  'ALL',
  'Starter Activation Kit',
  'Monthly Repurchase'
];

import { Associate, Order, ProductItem, PayoutRequest, TourQualification, TourPackage, FastTrackRewardClaim, PhysicalRewardMilestone, CompanyConfig, ProfileChangeRequest } from '../types';

export const INITIAL_COMPANY_CONFIG: CompanyConfig = {
  name: "SS Healthcare",
  tagline: "Empowering Freshers • Elevating Hygiene",
  productBrand: "Skyfee™",
  gstNumber: "07AAGCS1982Q1Z5",
  cin: "U85100DL2024PTC392811",
  isoNumber: "IS 5405:2019 Certified",
  supportEmail: "support@sshealthcare.in",
  supportPhone: "+91 98765 43210",
  address: "SS Healthcare Towers, Plot 42, Cyber Park, Sector 62, Noida, NCR, India - 201309",
  closingSchedule: "Every Sunday at 12:00 AM (Midnight)",
  withdrawalWindow: "Monday, Tuesday, Wednesday (Direct Bank NEFT/IMPS/UPI)",
  minWithdrawal: 500,
  tdsPercent: 5,
  adminChargePercent: 5,
};

export const INITIAL_PRODUCTS: ProductItem[] = [
  {
    id: "skyfee-starter-kit",
    name: "Skyfee™ Fresher Activation Starter Kit",
    tagline: "4 Packs × 20 Pads = 80 Total Pads • 100 BV Included",
    category: "Starter Activation Kit",
    price: 1100,
    mrp: 1196,
    retailMargin: 96,
    bv: 100,
    packCount: 4,
    padCount: 80,
    size: "XL with Wings (280mm)",
    image: "/skyfee-product.jpg",
    isStarterKit: true,
    badge: "Official Activation Kit",
    inStock: true,
    stockQuantity: 1250,
    rating: 4.9,
    description: "The official ₹1,100 ID Activation Kit for SS Healthcare associates. Comes with 4 full packs of Skyfee™ Anion Sanitary Pads (20 pads per pack = 80 total pads). Delivers immediate retail value (₹1,196 MRP) with ₹96 instant retail margin or 100% natural personal use value.",
    features: [
      "Cotton-Soft Top Layer for delicate skin",
      "Rash-Free Anti-Bacterial Anion Green Strip",
      "24/7 Day & Night Leak-Proof Protection",
      "Advanced Gel Core with Odor Lock",
      "IS 5405:2019 Certified Quality",
      "Includes 100 Business Volume (BV) & Instant ID Activation"
    ]
  },
  {
    id: "skyfee-single-pack",
    name: "Skyfee™ Anion Sanitary Pad (Single Pack)",
    tagline: "20 Pads XL with Wings • High-Repeat Monthly Repurchase",
    category: "Monthly Repurchase",
    price: 270,
    mrp: 299,
    retailMargin: 29,
    bv: 25,
    packCount: 1,
    padCount: 20,
    size: "XL with Wings (280mm)",
    image: "/skyfee-product.jpg",
    isStarterKit: false,
    badge: "Monthly Essential",
    inStock: true,
    stockQuantity: 4800,
    rating: 4.9,
    description: "The core repeat-order unit of the SS Healthcare business. Designed for monthly organic repurchase. Generates flat 8% generational repurchase commissions (₹8 per pack) across 8 levels for steady passive residual income.",
    features: [
      "20 Super Soft Cotton Pads with Anion Chip",
      "₹270 Distributor Price (DP) vs ₹299 MRP",
      "Generates ₹8 per pack across 8 generations",
      "Breathable Bottom Layer with Anti-Leak Barrier",
      "Wings for zero side-leakage confidence"
    ]
  },
  {
    id: "skyfee-family-pack",
    name: "Skyfee™ Family Care Repurchase Combo (8 Packs)",
    tagline: "160 XL Sanitary Pads • 200 BV • Best Value Bundle",
    category: "Value Combos",
    price: 2100,
    mrp: 2392,
    retailMargin: 292,
    bv: 200,
    packCount: 8,
    padCount: 160,
    size: "XL with Wings (280mm)",
    image: "/skyfee-product.jpg",
    isStarterKit: false,
    badge: "Best Value Bundle",
    inStock: true,
    stockQuantity: 820,
    rating: 5.0,
    description: "Ideal for joint families, college hostels, and active community distributors who want maximum BV generation and generous retail profits.",
    features: [
      "8 Full Packs × 20 Pads (160 Pads Total)",
      "High BV generation: 200 Business Volume",
      "Massive ₹292 direct retail savings",
      "Free Eco-Friendly Sanitary Disposal Pouches included",
      "Priority Dispatch with zero shipping charge"
    ]
  },
  {
    id: "skyfee-retailer-crate",
    name: "Skyfee™ Entrepreneur Retailer Box (20 Packs)",
    tagline: "400 XL Sanitary Pads • 500 BV • Direct Distributor Stock",
    category: "Wholesale & Mini-Hub",
    price: 5100,
    mrp: 5980,
    retailMargin: 880,
    bv: 500,
    packCount: 20,
    padCount: 400,
    size: "XL with Wings (280mm)",
    image: "/skyfee-product.jpg",
    isStarterKit: false,
    badge: "Distributor Special",
    inStock: true,
    stockQuantity: 340,
    rating: 4.9,
    description: "Specially curated for ambitious freshers opening campus kiosks, medical store distribution, and local community health supply points.",
    features: [
      "20 Retail Display Packs (400 Pads Total)",
      "500 BV credited directly to associate ID",
      "₹880 Instant Direct Retail Margin",
      "Includes SS Healthcare Marketing Flyers & Standee Kit",
      "Guaranteed express logistics across all pincodes"
    ]
  }
];

export const INITIAL_ASSOCIATES: Associate[] = [];

export const INITIAL_ORDERS: Order[] = [];

export const INITIAL_PAYOUT_REQUESTS: PayoutRequest[] = [];

export const INITIAL_TOUR_PACKAGES: TourPackage[] = [
  {
    id: "pkg-ruby",
    rank: "Ruby",
    destination: "Kasauli & Shimla",
    duration: "2 Nights / 3 Days",
    tourType: "National Hill Retreat",
    teamNeeded: "5 Gold Leaders",
    image: "https://images.unsplash.com/photo-1597074866923-dc0589150358?auto=format&fit=crop&w=800&q=80",
    highlights: ["4-Star Resort Stay", "Heritage Toy Train Ride", "Mall Road Shimla & Sunset Point", "Leadership Gala Dinner"],
    notes: "National Hill Retreat • Criteria: 5 Gold Leaders"
  },
  {
    id: "pkg-platinum",
    rank: "Platinum",
    destination: "Manali & Solang Valley",
    duration: "2 Nights / 3 Days",
    tourType: "Himalayan Adventure",
    teamNeeded: "5 Ruby Leaders",
    image: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80",
    highlights: ["Luxury Riverside Cottage", "Snow Activities at Solang", "Rohtang Pass Excursion", "Bonfire & Music Night"],
    notes: "Himalayan Adventure • Criteria: 5 Ruby Leaders"
  },
  {
    id: "pkg-diamond",
    rank: "Diamond",
    destination: "Goa Beachfront Extravaganza",
    duration: "6 Nights / 7 Days",
    tourType: "Tropical Beach Resort",
    teamNeeded: "5 Platinum Leaders",
    image: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80",
    highlights: ["5-Star Beach Resort", "Private Sunset Yacht Cruise", "All Inclusive Gourmet Dining", "Grand Diamond Felicitation"],
    notes: "Tropical Beach Resort • Criteria: 5 Platinum Leaders"
  },
  {
    id: "pkg-crown",
    rank: "Crown",
    destination: "Singapore & Malaysia Dual Tour",
    duration: "6 Nights / 7 Days",
    tourType: "International Luxury Tour",
    teamNeeded: "5 Diamond Leaders",
    image: "https://images.unsplash.com/photo-1525625293386-3f8f99389edd?auto=format&fit=crop&w=800&q=80",
    highlights: ["Marina Bay Sands Experience", "Universal Studios Singapore", "Kuala Lumpur Petronas Towers & Genting", "Return International Flights Included"],
    notes: "International Luxury Tour • Criteria: 5 Diamond Leaders"
  },
  {
    id: "pkg-king",
    rank: "King",
    destination: "Grand Europe Grandeur",
    duration: "30 Days (1 Month Complete Tour)",
    tourType: "30-Day Pan-Europe Odyssey",
    teamNeeded: "5 Crown Leaders",
    image: "https://images.unsplash.com/photo-1502602898657-3e91760cbb34?auto=format&fit=crop&w=800&q=80",
    highlights: ["Paris, Swiss Alps, Rome, Venice, Amsterdam", "Luxury First-Class Eurail Travel", "Stay in Historic 5-Star Palaces", "Fully Paid Visa, Flights & VIP Host"],
    notes: "30-Day Pan-Europe Odyssey • Criteria: 5 Crown Leaders"
  }
];

export const INITIAL_TOURS: TourQualification[] = [];

export const INITIAL_REWARDS: FastTrackRewardClaim[] = [];

export const INITIAL_REWARD_MILESTONES: PhysicalRewardMilestone[] = [
  {
    id: "prm-1",
    month: "Month 1",
    monthNumber: 1,
    reward: "1 Sanitary Pad Pack (First-Time 5 Directs Bonus Stock)",
    secondaryBonus: "+ 14-Pack Fresher Milestone Bonus",
    category: "Product Stock",
    value: "₹299",
    teamTarget: "5 Active",
    image: "/skyfee-product.jpg"
  },
  {
    id: "prm-2",
    month: "Month 2",
    monthNumber: 2,
    reward: "2 Sanitary Pad Packs Bonus Stock",
    secondaryBonus: "Official Silver Associate Certificate",
    category: "Product Stock",
    value: "₹598",
    teamTarget: "25 Active",
    image: "/skyfee-product.jpg"
  },
  {
    id: "prm-3",
    month: "Month 3",
    monthNumber: 3,
    reward: "Premium Dinner Set (Opale 32-Piece Collection)",
    secondaryBonus: "Stage Recognition at Regional Summit",
    category: "Home & Living",
    value: "₹4,999",
    teamTarget: "125 Active",
    image: "https://images.unsplash.com/photo-1614088445102-17b5f0d5718a?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "prm-4",
    month: "Month 4",
    monthNumber: 4,
    reward: "Convection Microwave Oven (28L Digital)",
    secondaryBonus: "Plus Kasauli & Shimla Luxury Tour",
    category: "Home Appliances",
    value: "₹14,990",
    teamTarget: "625 Active",
    image: "https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "prm-5",
    month: "Month 5",
    monthNumber: 5,
    reward: "Brand-New Smartphone (5G Dual Camera 128GB)",
    secondaryBonus: "Plus Manali 2N/3D Tour",
    category: "Electronics",
    value: "₹24,999",
    teamTarget: "3,125 Active",
    image: "https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "prm-6",
    month: "Month 6",
    monthNumber: 6,
    reward: "Honda Activa Scooter (Brand New On-Road)",
    secondaryBonus: "Plus Goa 6N/7D Holiday",
    category: "Two-Wheeler",
    value: "₹88,000",
    teamTarget: "15,625 Active",
    image: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "prm-7",
    month: "Month 7",
    monthNumber: 7,
    reward: "Maruti Suzuki Swift Car (LXi/VXi Model)",
    secondaryBonus: "Plus Singapore & Malaysia 6N/7D International Trip",
    category: "Four-Wheeler Car",
    value: "₹6,80,000",
    teamTarget: "78,125 Active",
    image: "https://images.unsplash.com/photo-1549399542-7e3f8b79c341?auto=format&fit=crop&w=600&q=80"
  },
  {
    id: "prm-8",
    month: "Month 8",
    monthNumber: 8,
    reward: "BMW Luxury Sedan Car (Fully Company Sponsored)",
    secondaryBonus: "Plus Grand Europe 30-Day Extravaganza",
    category: "Luxury Automobile",
    value: "₹55,00,000",
    teamTarget: "3,90,625 Active",
    image: "https://images.unsplash.com/photo-1555215695-3004980ad54e?auto=format&fit=crop&w=600&q=80"
  }
];

export const INITIAL_PROFILE_REQUESTS: ProfileChangeRequest[] = [];

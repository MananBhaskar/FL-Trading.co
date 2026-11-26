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

export const INITIAL_ASSOCIATES: Associate[] = [
  {
    id: "SSH-849204",
    name: "Pooja Sharma",
    email: "pooja.sharma@example.com",
    phone: "+91 98765 12345",
    gender: "Female",
    rank: "Star",
    sponsorId: "SSH-10001 (Founder Desk)",
    sponsorName: "Rajesh Verma",
    directCount: 5,
    teamSize: 30,
    bvPoints: 500,
    joinedDate: "12 Oct 2024",
    isActivated: true,
    kycStatus: "Verified",
    pan: "ABCPS1234F",
    city: "Chandigarh",
    state: "Punjab",
    activeLegsCount: 5,
    bankDetails: {
      account: "912384729103",
      ifsc: "HDFC0001234",
      bankName: "HDFC Bank",
      holderName: "Pooja Sharma",
      upi: "pooja@okhdfcbank"
    }
  },
  {
    id: "SSH-1011",
    name: "Priya Sharma",
    email: "priya.sharma@example.com",
    phone: "+91 98111 22334",
    gender: "Female",
    rank: "Silver",
    sponsorId: "SSH-849204",
    sponsorName: "Pooja Sharma",
    directCount: 6,
    teamSize: 28,
    bvPoints: 1200,
    joinedDate: "14 Oct 2024",
    isActivated: true,
    kycStatus: "Verified",
    pan: "PRYPS9021K",
    city: "Amritsar",
    state: "Punjab",
    activeLegsCount: 5,
    bankDetails: {
      account: "501004928172",
      ifsc: "ICIC0000492",
      bankName: "ICICI Bank",
      holderName: "Priya Sharma",
      upi: "priya@icici"
    }
  },
  {
    id: "SSH-1012",
    name: "Rohit Bansal",
    email: "rohit.bansal@example.com",
    phone: "+91 98222 33445",
    gender: "Male",
    rank: "Gold",
    sponsorId: "SSH-849204",
    sponsorName: "Pooja Sharma",
    directCount: 5,
    teamSize: 132,
    bvPoints: 3400,
    joinedDate: "15 Oct 2024",
    isActivated: true,
    kycStatus: "Verified",
    pan: "ROHB7721M",
    city: "Ludhiana",
    state: "Punjab",
    activeLegsCount: 5,
    bankDetails: {
      account: "30291827461",
      ifsc: "SBIN0001923",
      bankName: "State Bank of India",
      holderName: "Rohit Bansal",
      upi: "rohit@sbi"
    }
  },
  {
    id: "SSH-1013",
    name: "Ananya Deshmukh",
    email: "ananya.d@example.com",
    phone: "+91 98333 44556",
    gender: "Female",
    rank: "Ruby",
    sponsorId: "SSH-849204",
    sponsorName: "Pooja Sharma",
    directCount: 7,
    teamSize: 640,
    bvPoints: 15400,
    joinedDate: "16 Oct 2024",
    isActivated: true,
    kycStatus: "Verified",
    pan: "ANDP5512L",
    city: "Pune",
    state: "Maharashtra",
    activeLegsCount: 5,
    bankDetails: {
      account: "602938472619",
      ifsc: "MAHB0000341",
      bankName: "Bank of Maharashtra",
      holderName: "Ananya Deshmukh",
      upi: "ananya@okaxis"
    }
  },
  {
    id: "SSH-1014",
    name: "Vikram Malhotra",
    email: "vikram.m@example.com",
    phone: "+91 98444 55667",
    gender: "Male",
    rank: "Star",
    sponsorId: "SSH-849204",
    sponsorName: "Pooja Sharma",
    directCount: 5,
    teamSize: 22,
    bvPoints: 800,
    joinedDate: "18 Oct 2024",
    isActivated: true,
    kycStatus: "Pending",
    pan: "VIKM8892Q",
    city: "Delhi",
    state: "Delhi",
    activeLegsCount: 4,
    bankDetails: {
      account: "1092837465",
      ifsc: "PUNB0192800",
      bankName: "Punjab National Bank",
      holderName: "Vikram Malhotra",
      upi: "vikram@pnb"
    }
  },
  {
    id: "SSH-1015",
    name: "Neha Aggarwal",
    email: "neha.aggarwal@example.com",
    phone: "+91 98555 66778",
    gender: "Female",
    rank: "Star",
    sponsorId: "SSH-849204",
    sponsorName: "Pooja Sharma",
    directCount: 5,
    teamSize: 25,
    bvPoints: 600,
    joinedDate: "19 Oct 2024",
    isActivated: true,
    kycStatus: "Verified",
    pan: "NEHA4431Z",
    city: "Jaipur",
    state: "Rajasthan",
    activeLegsCount: 5,
    bankDetails: {
      account: "2019283746",
      ifsc: "KKBK0000123",
      bankName: "Kotak Mahindra Bank",
      holderName: "Neha Aggarwal",
      upi: "neha@kotak"
    }
  },
  {
    id: "SSH-2089",
    name: "Karan Johal",
    email: "karan.johal@example.com",
    phone: "+91 98666 77889",
    gender: "Male",
    rank: "Registered Associate",
    sponsorId: "SSH-1011",
    sponsorName: "Priya Sharma",
    directCount: 1,
    teamSize: 1,
    bvPoints: 0,
    joinedDate: "20 Nov 2024",
    isActivated: false,
    kycStatus: "Pending",
    pan: "PENDING-KYC",
    city: "Jalandhar",
    state: "Punjab",
    activeLegsCount: 0,
    bankDetails: {
      account: "",
      ifsc: "",
      bankName: "Pending Verification",
      holderName: "Karan Johal"
    }
  },
  {
    id: "SSH-3041",
    name: "Sunita Joshi",
    email: "sunita.joshi@example.com",
    phone: "+91 98777 88990",
    gender: "Female",
    rank: "Star",
    sponsorId: "SSH-1011",
    sponsorName: "Priya Sharma",
    directCount: 5,
    teamSize: 12,
    bvPoints: 400,
    joinedDate: "22 Oct 2024",
    isActivated: true,
    kycStatus: "Verified",
    pan: "SUNJ9921B",
    city: "Dehradun",
    state: "Uttarakhand",
    activeLegsCount: 5,
    bankDetails: {
      account: "49201928374",
      ifsc: "UBIN0549201",
      bankName: "Union Bank of India",
      holderName: "Sunita Joshi",
      upi: "sunita@union"
    }
  }
];

export const INITIAL_ORDERS: Order[] = [
  {
    orderId: "order_U4NydtFROUzOPR",
    invoiceNo: "INV-SSH-2026-65030",
    date: "25 Nov 2026, 04:36 pm",
    items: [
      {
        id: "skyfee-starter-combo",
        name: "Skyfee™ Anion Sanitary Pad (4-Pack Combo)",
        price: 1100,
        quantity: 2,
        bv: 100,
        packCount: 4
      }
    ],
    amount: 2200,
    bv: 200,
    paymentMethod: "Razorpay Secure Checkout (UPI/Card/NetBanking)",
    paymentStatus: "Paid",
    fulfillmentStatus: "Confirmed",
    courierName: "DTDC Express",
    trackingNo: "DTDC176583052IN",
    shippingAddress: {
      name: "Manan Bhaskar",
      phone: "9889889889",
      address: "gbgb",
      city: "Chandigarh",
      state: "Delhi NCR",
      pincode: "121212"
    },
    gstin: "07AAGCS1982Q1Z5",
    taxBreakdown: {
      cgst: 118,
      sgst: 118,
      taxableAmount: 1964
    }
  },
  {
    orderId: "SSH-ORD-2024-9120",
    invoiceNo: "INV-SSH-2024-0491",
    date: "14 Oct 2024, 02:40 PM",
    items: [
      {
        id: "skyfee-starter-kit",
        name: "Skyfee™ Fresher Activation Starter Kit (4 Packs × 20 Pads)",
        price: 1100,
        quantity: 1,
        bv: 100,
        packCount: 4
      }
    ],
    amount: 1100,
    bv: 100,
    paymentMethod: "UPI Instant Settlement",
    paymentStatus: "Paid",
    fulfillmentStatus: "Delivered",
    courierName: "DTDC Express",
    trackingNo: "DTDC8492031IN",
    shippingAddress: {
      name: "Pooja Sharma",
      phone: "+91 98765 12345",
      address: "Flat 402, Green Valley Apts, Sector 18",
      city: "Chandigarh",
      state: "Punjab",
      pincode: "160018"
    },
    gstin: "07AAGCS1982Q1Z5",
    taxBreakdown: {
      cgst: 66,
      sgst: 66,
      taxableAmount: 968
    }
  },
  {
    orderId: "SSH-ORD-2024-9188",
    invoiceNo: "INV-SSH-2024-0512",
    date: "18 Nov 2024, 11:15 AM",
    items: [
      {
        id: "skyfee-family-pack",
        name: "Skyfee™ Family Care Repurchase Combo (8 Packs)",
        price: 2100,
        quantity: 2,
        bv: 400,
        packCount: 16
      }
    ],
    amount: 4200,
    bv: 400,
    paymentMethod: "Net Banking (HDFC)",
    paymentStatus: "Paid",
    fulfillmentStatus: "Shipped",
    courierName: "Delhivery Surface",
    trackingNo: "DEL88291039IN",
    shippingAddress: {
      name: "Rohit Bansal",
      phone: "+91 98222 33445",
      address: "B-24, Model Town Extension",
      city: "Ludhiana",
      state: "Punjab",
      pincode: "141002"
    },
    gstin: "07AAGCS1982Q1Z5",
    taxBreakdown: {
      cgst: 252,
      sgst: 252,
      taxableAmount: 3696
    }
  },
  {
    orderId: "SSH-ORD-2024-9205",
    invoiceNo: "INV-SSH-2024-0544",
    date: "20 Nov 2024, 04:30 PM",
    items: [
      {
        id: "skyfee-retailer-crate",
        name: "Skyfee™ Entrepreneur Retailer Box (20 Packs)",
        price: 5100,
        quantity: 1,
        bv: 500,
        packCount: 20
      }
    ],
    amount: 5100,
    bv: 500,
    paymentMethod: "UPI Instant (PhonePe)",
    paymentStatus: "Paid",
    fulfillmentStatus: "Confirmed",
    courierName: "BlueDart Express",
    trackingNo: "BLU49281092IN",
    shippingAddress: {
      name: "Ananya Deshmukh",
      phone: "+91 98333 44556",
      address: "Plot 12, Baner Road, Near Synergies Park",
      city: "Pune",
      state: "Maharashtra",
      pincode: "411045"
    },
    gstin: "07AAGCS1982Q1Z5",
    taxBreakdown: {
      cgst: 306,
      sgst: 306,
      taxableAmount: 4488
    }
  },
  {
    orderId: "SSH-ORD-2024-9240",
    invoiceNo: "INV-SSH-2024-0589",
    date: "22 Nov 2024, 01:10 PM",
    items: [
      {
        id: "skyfee-single-pack",
        name: "Skyfee™ Anion Sanitary Pad (Single Pack)",
        price: 270,
        quantity: 3,
        bv: 75,
        packCount: 3
      }
    ],
    amount: 810,
    bv: 75,
    paymentMethod: "UPI Instant (Google Pay)",
    paymentStatus: "Paid",
    fulfillmentStatus: "Confirmed",
    courierName: "India Post Speed Post",
    trackingNo: "INP9021948IN",
    shippingAddress: {
      name: "Neha Aggarwal",
      phone: "+91 98555 66778",
      address: "House 102, Mansarovar Sector 5",
      city: "Jaipur",
      state: "Rajasthan",
      pincode: "302020"
    },
    gstin: "07AAGCS1982Q1Z5",
    taxBreakdown: {
      cgst: 48,
      sgst: 48,
      taxableAmount: 714
    }
  }
];

export const INITIAL_PAYOUT_REQUESTS: PayoutRequest[] = [
  {
    id: "TXN-WTH-8821",
    associateId: "SSH-849204",
    associateName: "Pooja Sharma",
    phone: "+91 98765 12345",
    bankDetails: {
      account: "912384729103",
      ifsc: "HDFC0001234",
      bankName: "HDFC Bank",
      holderName: "Pooja Sharma",
      upi: "pooja@okhdfcbank"
    },
    pan: "ABCPS1234F",
    requestDate: "21 Nov 2024, 10:15 AM",
    amount: 8500,
    tdsDeduction: 425,
    adminCharge: 425,
    netPayable: 7650,
    withdrawalMode: "UPI",
    status: "Pending",
    remarks: "Weekly generation bonus settlement"
  },
  {
    id: "TXN-WTH-8740",
    associateId: "SSH-1013",
    associateName: "Ananya Deshmukh",
    phone: "+91 98333 44556",
    bankDetails: {
      account: "602938472619",
      ifsc: "MAHB0000341",
      bankName: "Bank of Maharashtra",
      holderName: "Ananya Deshmukh",
      upi: "ananya@okaxis"
    },
    pan: "ANDP5512L",
    requestDate: "20 Nov 2024, 03:45 PM",
    amount: 25000,
    tdsDeduction: 1250,
    adminCharge: 1250,
    netPayable: 22500,
    withdrawalMode: "NEFT",
    status: "Pending",
    remarks: "Ruby Rank Pool incentive"
  },
  {
    id: "TXN-WTH-8612",
    associateId: "SSH-1012",
    associateName: "Rohit Bansal",
    phone: "+91 98222 33445",
    bankDetails: {
      account: "30291827461",
      ifsc: "SBIN0001923",
      bankName: "State Bank of India",
      holderName: "Rohit Bansal",
      upi: "rohit@sbi"
    },
    pan: "ROHB7721M",
    requestDate: "18 Nov 2024, 11:00 AM",
    amount: 4000,
    tdsDeduction: 200,
    adminCharge: 200,
    netPayable: 3600,
    withdrawalMode: "IMPS",
    status: "Processed",
    utrNumber: "SBIN241118009218",
    processedDate: "19 Nov 2024, 02:30 PM",
    remarks: "Gold Rank generation bonus"
  },
  {
    id: "TXN-WTH-8501",
    associateId: "SSH-1011",
    associateName: "Priya Sharma",
    phone: "+91 98111 22334",
    bankDetails: {
      account: "501004928172",
      ifsc: "ICIC0000492",
      bankName: "ICICI Bank",
      holderName: "Priya Sharma",
      upi: "priya@icici"
    },
    pan: "PRYPS9021K",
    requestDate: "15 Nov 2024, 09:20 AM",
    amount: 2000,
    tdsDeduction: 100,
    adminCharge: 100,
    netPayable: 1800,
    withdrawalMode: "UPI",
    status: "Processed",
    utrNumber: "ICIC24111589102",
    processedDate: "15 Nov 2024, 05:40 PM",
    remarks: "Silver generation bonus"
  }
];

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

export const INITIAL_TOURS: TourQualification[] = [
  {
    id: "TQ-101",
    associateId: "SSH-1013",
    associateName: "Ananya Deshmukh",
    rank: "Ruby",
    destination: "Kasauli & Shimla (2N/3D)",
    duration: "2 Nights / 3 Days",
    qualifiedDate: "16 Nov 2024",
    status: "Confirmed",
    travelVoucherNo: "SSH-TRV-SHM-0042",
    notes: "Assigned Luxury Stay at The Oberoi Cecil Shimla. Zero time expiry."
  },
  {
    id: "TQ-102",
    associateId: "SSH-849204",
    associateName: "Pooja Sharma",
    rank: "Ruby",
    destination: "Kasauli & Shimla (2N/3D)",
    duration: "21 Nov 2024",
    qualifiedDate: "21 Nov 2024",
    status: "Qualified",
    notes: "Fast-track qualification reached after 5th direct completed team volume."
  }
];

export const INITIAL_REWARDS: FastTrackRewardClaim[] = [
  {
    id: "REW-501",
    associateId: "SSH-849204",
    associateName: "Pooja Sharma",
    milestone: "Month 1 (5 Directs)",
    reward: "1 Sanitary Pad Pack (Bonus Stock) + Star Certificate",
    category: "Product Stock",
    value: "₹299",
    status: "Delivered",
    dispatchDate: "16 Oct 2024",
    courierDetails: "Delivered with Activation Kit"
  },
  {
    id: "REW-502",
    associateId: "SSH-1011",
    associateName: "Priya Sharma",
    milestone: "Month 2 (25 Team Persons)",
    reward: "2 Sanitary Pad Packs Bonus Stock + Silver Pin",
    category: "Product Stock",
    value: "₹598",
    status: "Delivered",
    dispatchDate: "28 Oct 2024",
    courierDetails: "DTDC882910IN"
  },
  {
    id: "REW-503",
    associateId: "SSH-1012",
    associateName: "Rohit Bansal",
    milestone: "Month 3 (125 Team Persons)",
    reward: "Opale 32-Piece Premium Dinner Set + Trophy",
    category: "Home & Living",
    value: "₹4,999",
    status: "Dispatched",
    dispatchDate: "19 Nov 2024",
    courierDetails: "Delhivery Fragile Express (DEL49281920IN)"
  },
  {
    id: "REW-504",
    associateId: "SSH-1013",
    associateName: "Ananya Deshmukh",
    milestone: "Month 4 (625 Team Persons)",
    reward: "Convection Microwave Oven (28L Digital)",
    category: "Home Appliances",
    value: "₹14,990",
    status: "Claimed",
    courierDetails: "Ready for warehouse pickup / dispatch"
  }
];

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

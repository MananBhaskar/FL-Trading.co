// SS Healthcare - Product Domain Types

export interface ProductItem {
  id: string;
  dbId?: number | string;
  sku?: string;
  productType?: string;
  name: string;
  tagline: string;
  category: string;
  price: number;
  mrp: number;
  retailMargin?: number;
  bv: number;
  packCount: number;
  padCount: number;
  size: string;
  image: string;
  isStarterKit?: boolean;
  badge?: string;
  inStock: boolean;
  stockCount?: number;
  rating?: number;
  reviewsCount?: number;
  features: string[];
  description: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProductQueryParams {
  category?: string;
  search?: string;
  inStockOnly?: boolean;
  page?: number;
  limit?: number;
}

export interface ProductListResponse {
  success: boolean;
  data?: {
    products: ProductItem[];
    total: number;
    categories: string[];
    starterKit?: ProductItem;
    repurchasePack?: ProductItem;
  };
  error?: string;
}

export interface ProductDetailResponse {
  success: boolean;
  data?: ProductItem;
  error?: string;
}

export interface CreateProductRequest {
  id?: string;
  name: string;
  tagline?: string;
  category: string;
  price: number;
  mrp: number;
  bv: number;
  packCount: number;
  padCount: number;
  size: string;
  image?: string;
  isStarterKit?: boolean;
  badge?: string;
  inStock?: boolean;
  stockCount?: number;
  features?: string[];
  description: string;
}

export interface UpdateProductRequest {
  name?: string;
  tagline?: string;
  category?: string;
  price?: number;
  mrp?: number;
  bv?: number;
  packCount?: number;
  padCount?: number;
  size?: string;
  image?: string;
  isStarterKit?: boolean;
  badge?: string;
  inStock?: boolean;
  stockCount?: number;
  features?: string[];
  description?: string;
}

// Product Live Service Implementation
import { IProductService } from './product.service.interface';
import {
  ProductItem,
  ProductQueryParams,
  ProductListResponse,
  ProductDetailResponse,
  CreateProductRequest,
  UpdateProductRequest,
} from '@/types/product';
import { apiClient } from '../apiClient';
import { extractErrorMessage } from '@/lib/errorUtils';

function resolveProductImage(rawImage?: string): string {
  if (!rawImage || rawImage === '/images/starter-kit.png' || rawImage === '/images/sanitary-pack.png') {
    return '/skyfee-product.jpg';
  }
  return rawImage;
}

export function normalizeProductItem(raw: any): ProductItem {
  const isStarterKit =
    Boolean(raw?.isStarterKit) ||
    raw?.productType === 'ACTIVATION_KIT' ||
    raw?.sku === 'SS-KIT-001' ||
    raw?.id === 'skyfee-starter-kit' ||
    raw?.category === 'Starter Activation Kit' ||
    raw?.category === 'Starter Kit';

  const price = Number(raw?.price ?? raw?.salePrice ?? 0) || 0;
  const mrp = Number(raw?.mrp ?? price) || price;
  const bv = isStarterKit ? 0 : Math.max(0, Number(raw?.bv ?? raw?.defaultBv ?? 0) || 0);
  const packCount = Number(raw?.packCount ?? raw?.packsPerUnit ?? (isStarterKit ? 6 : 1)) || 1;
  const padCount =
    Number(raw?.padCount) ||
    (Number(raw?.padsPerPack) ? Number(raw.padsPerPack) * packCount : isStarterKit ? 120 : 20);

  const rawCategory = raw?.category;
  const category =
    rawCategory === 'Starter Kit'
      ? 'Starter Activation Kit'
      : rawCategory === 'Sanitary Care'
      ? 'Monthly Repurchase'
      : rawCategory || (isStarterKit ? 'Starter Activation Kit' : 'Monthly Repurchase');

  const rawSize = String(raw?.size || '').trim();
  const size = rawSize || '290mm (XL Extra-Long with Wings)';
  const tagline =
    raw?.tagline ||
    (isStarterKit
      ? `${packCount} Packs (${padCount} Pads) • Lifetime ID Activation`
      : `${packCount} Pack (${padCount} Pads) • Distributor Repurchase (${bv} BV)`);

  const parsedDbId =
    raw?.dbId !== undefined && raw?.dbId !== null && String(raw.dbId).trim() !== ''
      ? /^\d+$/.test(String(raw.dbId).trim())
        ? Number(raw.dbId)
        : raw.dbId
      : /^\d+$/.test(String(raw?.id ?? '').trim())
      ? Number(raw.id)
      : undefined;

  return {
    id: String(raw?.id ?? ''),
    dbId: parsedDbId,
    sku: raw?.sku,
    productType: raw?.productType,
    name: raw?.name || raw?.title || 'Skyfee™ Product',
    tagline,
    category,
    price,
    mrp,
    retailMargin: raw?.retailMargin ?? Math.max(0, mrp - price),
    bv,
    packCount,
    padCount,
    size,
    image: resolveProductImage(raw?.image),
    isStarterKit,
    badge: (raw?.badge && raw.badge.toLowerCase() !== 'monthly repurchase')
      ? raw.badge
      : (isStarterKit ? 'Official Activation Kit' : ''),
    inStock: raw?.inStock !== undefined ? Boolean(raw.inStock) : raw?.isActive !== undefined ? Boolean(raw.isActive) : true,
    stockCount: raw?.stockCount ?? raw?.stockQuantity ?? 100,
    rating: raw?.rating ?? 4.9,
    reviewsCount: raw?.reviewsCount ?? 120,
    features: Array.isArray(raw?.features) && raw.features.length > 0
      ? raw.features
      : [
          'Anti-Bacterial Green Anion Strip',
          'Japanese SAP Instant Gel Lock',
          'IS 5405:2019 Certified Cotton-Soft Layer',
        ],
    description:
      raw?.description ||
      `${padCount} total sanitary pads (${packCount} pack${packCount > 1 ? 's' : ''}) with ${bv} BV credit.`,
    createdAt: raw?.createdAt,
    updatedAt: raw?.updatedAt,
  };
}

function buildProductQueryString(params?: ProductQueryParams): string {
  const query = new URLSearchParams();
  if (params?.category && params.category !== 'ALL' && params.category !== 'All') {
    query.append('category', params.category);
  }
  if (params?.search) {
    query.append('search', params.search);
  }
  if (params?.inStockOnly) {
    query.append('inStockOnly', 'true');
  }
  if (params?.page) {
    query.append('page', String(params.page));
  }
  if (params?.limit) {
    query.append('limit', String(params.limit));
  }
  const qs = query.toString();
  return qs ? `?${qs}` : '';
}

function normalizeProductListResponse(res: any, params?: ProductQueryParams): ProductListResponse {
  if (!res?.success) {
    return {
      success: false,
      error: extractErrorMessage(res, 'Failed to load products'),
    };
  }

  const rawList: any[] = Array.isArray(res.data)
    ? res.data
    : Array.isArray(res.data?.products)
    ? res.data.products
    : [];

  let products = rawList.map(normalizeProductItem);

  // Client-side filter fallback if backend endpoint ignores query params
  if (params?.category && params.category !== 'ALL' && params.category !== 'All') {
    const targetCat = params.category.toLowerCase();
    products = products.filter((p) => p.category.toLowerCase() === targetCat);
  }
  if (params?.inStockOnly) {
    products = products.filter((p) => p.inStock);
  }
  if (params?.search) {
    const q = params.search.toLowerCase().trim();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }

  const categoriesSet = new Set<string>(['ALL']);
  products.forEach((p) => {
    if (p.category) categoriesSet.add(p.category);
  });

  const starterKit = products.find((p) => p.isStarterKit) || products[0];
  const repurchasePack = products.find((p) => !p.isStarterKit) || products[1] || products[0];

  return {
    success: true,
    data: {
      products,
      total: Number(res.data?.total ?? products.length),
      categories: Array.isArray(res.data?.categories) ? res.data.categories : Array.from(categoriesSet),
      starterKit,
      repurchasePack,
    },
  };
}

class ProductLiveService implements IProductService {
  async getPublicProducts(params?: ProductQueryParams): Promise<ProductListResponse> {
    const qs = buildProductQueryString(params);
    const res = await apiClient.get<any>(`/api/products${qs}`);
    return normalizeProductListResponse(res, params);
  }

  async getPublicProductById(id: string): Promise<ProductDetailResponse> {
    const res = await apiClient.get<any>(`/api/products/${encodeURIComponent(id)}`);
    if (!res?.success || !res?.data) {
      return { success: false, error: extractErrorMessage(res, 'Product not found') };
    }
    return {
      success: true,
      data: normalizeProductItem(res.data),
    };
  }

  async getProducts(params?: ProductQueryParams): Promise<ProductListResponse> {
    const qs = buildProductQueryString(params);
    const res = await apiClient.get<any>(`/api/member/products${qs}`);
    return normalizeProductListResponse(res, params);
  }

  async getProductById(id: string): Promise<ProductDetailResponse> {
    const res = await apiClient.get<any>(`/api/member/products/${encodeURIComponent(id)}`);
    if (!res?.success || !res?.data) {
      return { success: false, error: extractErrorMessage(res, 'Product not found') };
    }
    return {
      success: true,
      data: normalizeProductItem(res.data),
    };
  }

  async createProduct(data: CreateProductRequest): Promise<ProductDetailResponse> {
    return apiClient.post<ProductDetailResponse>('/api/admin/products', data);
  }

  async updateProduct(id: string, updates: UpdateProductRequest): Promise<ProductDetailResponse> {
    return apiClient.put<ProductDetailResponse>(`/api/admin/products/${encodeURIComponent(id)}`, updates);
  }

  async deleteProduct(id: string): Promise<{ success: boolean; message?: string; error?: string }> {
    return apiClient.delete<{ success: boolean; message?: string; error?: string }>(`/api/admin/products/${encodeURIComponent(id)}`);
  }
}

export const productLiveService = new ProductLiveService();

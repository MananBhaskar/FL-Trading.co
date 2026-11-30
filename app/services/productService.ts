import { ProductItem } from '../types';
import { tourService, resolveTourImageUrl, UploadTourImageResponse } from './tourService';

// Supports relative path /api (via Next.js rewrites) or direct full backend URL
const getApiBase = () => {
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_API_URL || 'http://192.168.1.11:4000';
  }
  return process.env.NEXT_PUBLIC_API_URL || process.env.BACKEND_API_URL || 'http://192.168.1.11:4000';
};

export interface ProductsFilterParams {
  category?: string;
  search?: string;
  inStockOnly?: boolean;
}

export interface ProductsResponse {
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

export interface SingleProductResponse {
  success: boolean;
  message?: string;
  data?: ProductItem;
  error?: string;
}

export interface DeleteProductResponse {
  success: boolean;
  message?: string;
  error?: string;
}

/**
 * Skyfee Products CRUD Service
 * Communicates with backend endpoints:
 * - GET  /api/member/products      (Fetch products list with filters)
 * - GET  /api/member/products/:id  (Fetch single product details)
 * - POST /api/admin/products       (Create new product)
 * - PUT  /api/admin/products/:id   (Update product details / stock toggle)
 * - DELETE /api/admin/products/:id (Delete product)
 */
export const productService = {
  /**
   * 1. GET Products List
   * Endpoint: /api/member/products
   */
  async getProducts(params?: ProductsFilterParams): Promise<ProductsResponse> {
    try {
      const searchParams = new URLSearchParams();
      if (params?.category && params.category !== 'All' && params.category !== 'ALL') {
        searchParams.append('category', params.category);
      }
      if (params?.search) {
        searchParams.append('search', params.search);
      }
      if (params?.inStockOnly) {
        searchParams.append('inStockOnly', 'true');
      }

      const queryString = searchParams.toString();
      const base = getApiBase();
      const url = `${base}/api/member/products${queryString ? `?${queryString}` : ''}`;

      const res = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store',
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with status ${res.status}`);
      }

      const body = await res.json();
      if (body?.data?.products && Array.isArray(body.data.products)) {
        body.data.products = body.data.products.map((p: ProductItem) => ({
          ...p,
          image: resolveTourImageUrl(p.image) || '/skyfee-product.jpg'
        }));
      }
      return body;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[productService.getProducts] Backend fetch failed:', msg);
      return {
        success: false,
        error: msg || 'Failed to fetch products from backend server',
      };
    }
  },

  /**
   * 2. GET Single Product
   * Endpoint: /api/member/products/:id
   */
  async getProductById(id: string): Promise<SingleProductResponse> {
    try {
      const base = getApiBase();
      const url = `${base}/api/member/products/${encodeURIComponent(id)}`;

      const res = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        cache: 'no-store',
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || `Server responded with status ${res.status}`);
      }

      const body = await res.json();
      if (body?.data && typeof body.data === 'object') {
        body.data = {
          ...body.data,
          image: resolveTourImageUrl(body.data.image) || '/skyfee-product.jpg'
        };
      }
      return body;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[productService.getProductById] Failed for ID ${id}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to fetch product details',
      };
    }
  },

  /**
   * 3. POST Create Product
   * Endpoint: /api/admin/products
   */
  async createProduct(product: Partial<ProductItem>): Promise<SingleProductResponse> {
    try {
      const base = getApiBase();
      const url = `${base}/api/admin/products`;

      const payload = {
        name: product.name,
        tagline: product.tagline || '',
        category: product.category || 'Monthly Repurchase',
        price: Number(product.price) || 0,
        mrp: Number(product.mrp) || Number(product.price) || 0,
        bv: Number(product.bv) || 0,
        packCount: Number(product.packCount) || 1,
        totalPack: Number(product.packCount) || 1,
        padCount: Number(product.padCount) || 20,
        size: product.size || 'XL with Wings (280mm)',
        image: product.image || '/skyfee-product.jpg',
        isStarterKit: Boolean(product.isStarterKit),
        badge: product.badge || '',
        inStock: product.inStock !== undefined ? Boolean(product.inStock) : true,
        stockQuantity: Number(product.stockQuantity) || 100,
        description: product.description || '',
        features: Array.isArray(product.features) ? product.features : [],
      };

      const res = await fetch(url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Server responded with status ${res.status}`);
      }

      return data;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn('[productService.createProduct] Failed:', msg);
      return {
        success: false,
        error: msg || 'Failed to create product on backend server',
      };
    }
  },

  /**
   * 4. PUT Update Product & Stock Toggle
   * Endpoint: /api/admin/products/:id
   */
  async updateProduct(id: string, updates: Partial<ProductItem>): Promise<SingleProductResponse> {
    try {
      const base = getApiBase();
      const url = `${base}/api/admin/products/${encodeURIComponent(id)}`;

      const res = await fetch(url, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updates),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Server responded with status ${res.status}`);
      }

      return data;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[productService.updateProduct] Failed for ID ${id}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to update product on backend server',
      };
    }
  },

  /**
   * 5. DELETE Product
   * Endpoint: /api/admin/products/:id
   */
  async deleteProduct(id: string): Promise<DeleteProductResponse> {
    try {
      const base = getApiBase();
      const url = `${base}/api/admin/products/${encodeURIComponent(id)}`;

      const res = await fetch(url, {
        method: 'DELETE',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || `Server responded with status ${res.status}`);
      }

      return data;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.warn(`[productService.deleteProduct] Failed for ID ${id}:`, msg);
      return {
        success: false,
        error: msg || 'Failed to delete product on backend server',
      };
    }
  },

  /**
   * 6. POST Upload Product Image (multipart/form-data)
   * Endpoint: POST /api/admin/upload?type=products
   */
  async uploadProductImage(file: File): Promise<UploadTourImageResponse> {
    return tourService.uploadAdminImage(file, 'products');
  }
};

// Product Mock Service Implementation
import { IProductService } from './product.service.interface';
import { 
  ProductItem, 
  ProductQueryParams, 
  ProductListResponse, 
  ProductDetailResponse, 
  CreateProductRequest, 
  UpdateProductRequest 
} from '@/types/product';
import { MOCK_PRODUCTS, MOCK_PRODUCT_CATEGORIES } from '@/mock/product.mock.data';

class ProductMockService implements IProductService {
  private products: ProductItem[] = [...MOCK_PRODUCTS];

  async getPublicProducts(params?: ProductQueryParams): Promise<ProductListResponse> {
    return this.getProducts(params);
  }

  async getPublicProductById(id: string): Promise<ProductDetailResponse> {
    return this.getProductById(id);
  }

  async getProducts(params?: ProductQueryParams): Promise<ProductListResponse> {
    await new Promise((r) => setTimeout(r, 120));

    let filtered = [...this.products];

    if (params?.category && params.category !== 'ALL' && params.category !== 'All') {
      filtered = filtered.filter(
        (p) => p.category.toLowerCase() === params.category!.toLowerCase()
      );
    }

    if (params?.search) {
      const q = params.search.toLowerCase().trim();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.tagline.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.size.toLowerCase().includes(q)
      );
    }

    if (params?.inStockOnly) {
      filtered = filtered.filter((p) => p.inStock);
    }

    const starterKit = this.products.find((p) => p.isStarterKit) || this.products[0];
    const repurchasePack = this.products.find((p) => p.id === 'skyfee-single-pack') || this.products[1];

    return {
      success: true,
      data: {
        products: filtered,
        total: filtered.length,
        categories: MOCK_PRODUCT_CATEGORIES,
        starterKit,
        repurchasePack,
      },
    };
  }

  async getProductById(id: string): Promise<ProductDetailResponse> {
    await new Promise((r) => setTimeout(r, 80));
    const product = this.products.find((p) => p.id === id);
    if (!product) {
      return { success: false, error: `Product with ID '${id}' not found.` };
    }
    return { success: true, data: { ...product } };
  }

  async createProduct(data: CreateProductRequest): Promise<ProductDetailResponse> {
    await new Promise((r) => setTimeout(r, 150));
    const newId = data.id || `product-${Date.now()}`;
    const newProduct: ProductItem = {
      ...data,
      id: newId,
      tagline: data.tagline || '',
      image: data.image || '/skyfee-product.jpg',
      inStock: data.inStock !== undefined ? data.inStock : true,
      stockCount: data.stockCount || 100,
      features: data.features || [],
      rating: 5.0,
      reviewsCount: 1,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    this.products.unshift(newProduct);
    return { success: true, data: newProduct };
  }

  async updateProduct(id: string, updates: UpdateProductRequest): Promise<ProductDetailResponse> {
    await new Promise((r) => setTimeout(r, 120));
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) {
      return { success: false, error: `Product with ID '${id}' not found.` };
    }

    this.products[index] = {
      ...this.products[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    return { success: true, data: { ...this.products[index] } };
  }

  async deleteProduct(id: string): Promise<{ success: boolean; message?: string; error?: string }> {
    await new Promise((r) => setTimeout(r, 120));
    const index = this.products.findIndex((p) => p.id === id);
    if (index === -1) {
      return { success: false, error: `Product with ID '${id}' not found.` };
    }
    this.products.splice(index, 1);
    return { success: true, message: `Product '${id}' successfully removed.` };
  }
}

export const productMockService = new ProductMockService();

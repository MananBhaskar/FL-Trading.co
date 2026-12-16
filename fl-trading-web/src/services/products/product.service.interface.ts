// Product Service Interface
import { 
  ProductQueryParams, 
  ProductListResponse, 
  ProductDetailResponse, 
  CreateProductRequest, 
  UpdateProductRequest 
} from '@/types/product';

export interface IProductService {
  getPublicProducts(params?: ProductQueryParams): Promise<ProductListResponse>;
  getPublicProductById(id: string): Promise<ProductDetailResponse>;
  getProducts(params?: ProductQueryParams): Promise<ProductListResponse>;
  getProductById(id: string): Promise<ProductDetailResponse>;
  createProduct(data: CreateProductRequest): Promise<ProductDetailResponse>;
  updateProduct(id: string, updates: UpdateProductRequest): Promise<ProductDetailResponse>;
  deleteProduct(id: string): Promise<{ success: boolean; message?: string; error?: string }>;
}

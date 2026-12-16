// Product Service Factory - Mock vs Live Switching
import { IProductService } from './product.service.interface';
import { productMockService } from './product.mock';
import { productLiveService } from './product.live';
import { apiClient } from '../apiClient';

const isMockMode = (): boolean => apiClient.isMockMode();

export const productService: IProductService = {
  getPublicProducts: (params) => (isMockMode() ? productMockService.getPublicProducts(params) : productLiveService.getPublicProducts(params)),
  getPublicProductById: (id) => (isMockMode() ? productMockService.getPublicProductById(id) : productLiveService.getPublicProductById(id)),
  getProducts: (params) => (isMockMode() ? productMockService.getProducts(params) : productLiveService.getProducts(params)),
  getProductById: (id) => (isMockMode() ? productMockService.getProductById(id) : productLiveService.getProductById(id)),
  createProduct: (data) => (isMockMode() ? productMockService.createProduct(data) : productLiveService.createProduct(data)),
  updateProduct: (id, updates) => (isMockMode() ? productMockService.updateProduct(id, updates) : productLiveService.updateProduct(id, updates)),
  deleteProduct: (id) => (isMockMode() ? productMockService.deleteProduct(id) : productLiveService.deleteProduct(id)),
};

export * from './product.service.interface';
export { productMockService, productLiveService };

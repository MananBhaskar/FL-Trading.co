// Order Service Factory - Mock vs Live Switching
import { IOrderService } from './order.service.interface';
import { orderMockService } from './order.mock';
import { orderLiveService } from './order.live';
import { apiClient } from '../apiClient';

const isMockMode = (): boolean => apiClient.isMockMode();

export const orderService: IOrderService = {
  getOrders: (memberId) => (isMockMode() ? orderMockService.getOrders(memberId) : orderLiveService.getOrders(memberId)),
  getOrderById: (orderId) => (isMockMode() ? orderMockService.getOrderById(orderId) : orderLiveService.getOrderById(orderId)),
  getInvoice: (orderId) => (isMockMode() ? orderMockService.getInvoice(orderId) : orderLiveService.getInvoice(orderId)),
  reorder: (orderId) => (isMockMode() ? orderMockService.reorder(orderId) : orderLiveService.reorder(orderId)),
  createOrder: (orderData) => (isMockMode() ? orderMockService.createOrder(orderData) : orderLiveService.createOrder(orderData)),
  createRazorpayOrder: (payload) => (isMockMode() ? orderMockService.createRazorpayOrder(payload) : orderLiveService.createRazorpayOrder(payload)),
  verifyRazorpayOrder: (payload) => (isMockMode() ? orderMockService.verifyRazorpayOrder(payload) : orderLiveService.verifyRazorpayOrder(payload)),
};

export * from './order.service.interface';
export { orderMockService, orderLiveService };

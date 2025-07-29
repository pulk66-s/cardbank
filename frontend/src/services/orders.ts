import api from './api';
import type { Order, CreateOrderData } from '../types';

export const orderService = {
  async createOrder(data: CreateOrderData): Promise<Order> {
    const response = await api.post('/orders', data);
    return response.data;
  },

  async getMyOrders(): Promise<Order[]> {
    const response = await api.get('/orders');
    return response.data;
  },

  async getOrder(orderId: number): Promise<Order> {
    const response = await api.get(`/orders/${orderId}`);
    return response.data;
  },

  async cancelOrder(orderId: number): Promise<Order> {
    const response = await api.put(`/orders/${orderId}/cancel`);
    return response.data;
  },

  // Admin only
  async getAllOrders(): Promise<Order[]> {
    const response = await api.get('/orders/all');
    return response.data;
  },

  async updateOrderStatus(orderId: number, status: string): Promise<Order> {
    const response = await api.put(`/orders/${orderId}/status`, { status });
    return response.data;
  },

  async updatePaymentStatus(orderId: number, paymentStatus: string, transactionId?: string): Promise<Order> {
    const response = await api.put(`/orders/${orderId}/payment-status`, {
      paymentStatus,
      paymentTransactionId: transactionId,
    });
    return response.data;
  },
};

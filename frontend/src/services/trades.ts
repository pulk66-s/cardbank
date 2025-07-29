import api from './api';
import type { Trade, CreateTradeData } from '../types';

export const tradeService = {
  async getTrades(filters?: {
    status?: string;
    isPublic?: boolean;
    page?: number;
    limit?: number;
  }): Promise<Trade[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.isPublic !== undefined) params.append('isPublic', filters.isPublic.toString());
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await api.get(`/trades?${params}`);
    return response.data;
  },

  async getPublicTrades(filters?: {
    status?: string;
    page?: number;
    limit?: number;
  }): Promise<Trade[]> {
    const params = new URLSearchParams();
    if (filters?.status) params.append('status', filters.status);
    if (filters?.page) params.append('page', filters.page.toString());
    if (filters?.limit) params.append('limit', filters.limit.toString());

    const response = await api.get(`/trades/public?${params}`);
    console.log('Public trades response:', response.data.trades);
    return response.data.trades;
  },

  async getMyTrades(): Promise<Trade[]> {
    const response = await api.get('/trades/my-trades');
    return response.data;
  },

  async getTrade(tradeId: number): Promise<Trade> {
    const response = await api.get(`/trades/${tradeId}`);
    return response.data;
  },

  async createTrade(data: CreateTradeData): Promise<Trade> {
    const response = await api.post('/trades', data);
    return response.data;
  },

  async updateTrade(tradeId: number, data: Partial<CreateTradeData>): Promise<Trade> {
    const response = await api.patch(`/trades/${tradeId}`, data);
    return response.data;
  },

  async acceptTrade(tradeId: number): Promise<Trade> {
    const response = await api.post(`/trades/${tradeId}/accept`);
    return response.data;
  },

  async completeTrade(tradeId: number): Promise<Trade> {
    const response = await api.post(`/trades/${tradeId}/complete`);
    return response.data;
  },

  async cancelTrade(tradeId: number): Promise<Trade> {
    const response = await api.post(`/trades/${tradeId}/cancel`);
    return response.data;
  },

  async deleteTrade(tradeId: number): Promise<void> {
    await api.delete(`/trades/${tradeId}`);
  },
};

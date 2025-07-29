import api from './api';
import type { Card } from '../types';

export const cardService = {
  async getCards(): Promise<Card[]> {
    const response = await api.get('/cards');
    return response.data;
  },

  async getCardsForSale(): Promise<Card[]> {
    const response = await api.get('/cards/for-sale');
    console.log('Fetched cards for sale:', response.data);
    return response.data;
  },

  async getAvailableCards(): Promise<Card[]> {
    const response = await api.get('/cards/available');
    return response.data;
  },

  async getMyCards(): Promise<Card[]> {
    const response = await api.get('/cards/my-cards');
    return response.data;
  },

  async toggleCardForSale(cardId: number): Promise<Card> {
    const response = await api.patch(`/cards/${cardId}/toggle-sale`);
    return response.data;
  },

  async createCard(cardData: Partial<Card>): Promise<Card> {
    const response = await api.post('/cards', cardData);
    return response.data;
  },

  async updateCard(cardId: number, cardData: Partial<Card>): Promise<Card> {
    const response = await api.patch(`/cards/${cardId}`, cardData);
    return response.data;
  },

  async deleteCard(cardId: number): Promise<void> {
    await api.delete(`/cards/${cardId}`);
  },
};

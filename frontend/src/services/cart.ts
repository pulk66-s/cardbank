import api from './api';
import type { Cart, AddToCartData, UpdateCartItemData } from '../types';

export const cartService = {
  async getCart(): Promise<Cart> {
    const response = await api.get('/cart');
    return response.data;
  },

  async addToCart(data: AddToCartData): Promise<void> {
    await api.post('/cart/add', data);
  },

  async updateCartItem(cartItemId: number, data: UpdateCartItemData): Promise<void> {
    await api.put(`/cart/items/${cartItemId}`, data);
  },

  async removeFromCart(cartItemId: number): Promise<void> {
    await api.delete(`/cart/items/${cartItemId}`);
  },

  async clearCart(): Promise<void> {
    await api.delete('/cart/clear');
  },

  async getCartCount(): Promise<number> {
    const response = await api.get('/cart/count');
    return response.data.count;
  },
};

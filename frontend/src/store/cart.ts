import { create } from 'zustand';
import type { Cart } from '../types';

interface CartState {
  cart: Cart | null;
  cartCount: number;
  setCart: (cart: Cart | null) => void;
  setCartCount: (count: number) => void;
  clearCart: () => void;
}

export const useCartStore = create<CartState>()((set) => ({
  cart: null,
  cartCount: 0,
  setCart: (cart: Cart | null) => set({ cart }),
  setCartCount: (count: number) => set({ cartCount: count }),
  clearCart: () => set({ cart: null, cartCount: 0 }),
}));

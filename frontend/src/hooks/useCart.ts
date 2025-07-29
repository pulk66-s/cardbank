import { useEffect } from 'react';
import { useQuery } from 'react-query';
import { cartService } from '../services/cart';
import { useCartStore } from '../store/cart';
import { useAuthStore } from '../store/auth';

export const useCart = () => {
  const { isAuthenticated } = useAuthStore();
  const { setCartCount, setCart } = useCartStore();

  const cartQuery = useQuery('cart', cartService.getCart, {
    enabled: isAuthenticated,
    onSuccess: (data) => {
      setCart(data);
      setCartCount(data.items.reduce((sum, item) => sum + item.quantity, 0));
    },
  });

  const countQuery = useQuery('cartCount', cartService.getCartCount, {
    enabled: isAuthenticated,
    onSuccess: (count) => {
      setCartCount(count);
    },
  });

  useEffect(() => {
    if (!isAuthenticated) {
      setCart(null);
      setCartCount(0);
    }
  }, [isAuthenticated, setCart, setCartCount]);

  return {
    cart: cartQuery.data,
    cartCount: countQuery.data || 0,
    isLoading: cartQuery.isLoading || countQuery.isLoading,
    refetch: () => {
      cartQuery.refetch();
      countQuery.refetch();
    },
  };
};

import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Button,
  Divider,
  Chip,
  CircularProgress,
} from '@mui/material';
import { Delete, Add, Remove, ShoppingCart } from '@mui/icons-material';
import { useQuery, useMutation, useQueryClient } from 'react-query';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import { cartService } from '../services/cart';
import { useCartStore } from '../store/cart';

const CartPage: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { setCartCount } = useCartStore();

  const { data: cart, isLoading } = useQuery('cart', cartService.getCart);

  const removeItemMutation = useMutation(cartService.removeFromCart, {
    onSuccess: () => {
      queryClient.invalidateQueries('cart');
      updateCartCount();
      toast.success('Item removed from cart');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to remove item');
    },
  });

  const updateItemMutation = useMutation(
    ({ cartItemId, data }: { cartItemId: number; data: any }) =>
      cartService.updateCartItem(cartItemId, data),
    {
      onSuccess: () => {
        queryClient.invalidateQueries('cart');
        updateCartCount();
      },
      onError: (error: any) => {
        toast.error(error.response?.data?.message || 'Failed to update item');
      },
    }
  );

  const clearCartMutation = useMutation(cartService.clearCart, {
    onSuccess: () => {
      queryClient.invalidateQueries('cart');
      setCartCount(0);
      toast.success('Cart cleared');
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Failed to clear cart');
    },
  });

  const updateCartCount = async () => {
    try {
      const count = await cartService.getCartCount();
      setCartCount(count);
    } catch (error) {
      console.error('Failed to update cart count');
    }
  };

  const handleQuantityChange = (cartItemId: number, currentQuantity: number, change: number) => {
    const newQuantity = currentQuantity + change;
    if (newQuantity < 1) return;

    updateItemMutation.mutate({
      cartItemId,
      data: { quantity: newQuantity },
    });
  };

  const handleCheckout = () => {
    navigate('/orders/create', { state: { cart } });
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <Box sx={{ textAlign: 'center', py: 8 }}>
        <ShoppingCart sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h5" gutterBottom>
          Your cart is empty
        </Typography>
        <Typography variant="body1" color="text.secondary" gutterBottom>
          Add some cards from the marketplace to get started
        </Typography>
        <Button
          variant="contained"
          onClick={() => navigate('/marketplace')}
          sx={{ mt: 2 }}
        >
          Browse Marketplace
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Shopping Cart
      </Typography>

      <Card>
        <CardContent>
          <List>
            {cart.items.map((item, index) => (
              <React.Fragment key={item.id}>
                <ListItem>
                  <ListItemText
                    primary={item.card.name}
                    secondary={
                      <Box>
                        <Typography variant="body2" color="text.secondary">
                          ${item.pricePerItem.toFixed(2)} each
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                          {item.card.rarity && (
                            <Chip label={item.card.rarity} size="small" />
                          )}
                          {item.card.condition && (
                            <Chip label={item.card.condition} size="small" variant="outlined" />
                          )}
                        </Box>
                      </Box>
                    }
                  />
                  <ListItemSecondaryAction>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <IconButton
                        size="small"
                        onClick={() => handleQuantityChange(item.id, item.quantity, -1)}
                        disabled={updateItemMutation.isLoading}
                      >
                        <Remove />
                      </IconButton>
                      <Typography variant="body1" sx={{ minWidth: 20, textAlign: 'center' }}>
                        {item.quantity}
                      </Typography>
                      <IconButton
                        size="small"
                        onClick={() => handleQuantityChange(item.id, item.quantity, 1)}
                        disabled={updateItemMutation.isLoading}
                      >
                        <Add />
                      </IconButton>
                      <Typography variant="body1" sx={{ minWidth: 60, textAlign: 'right' }}>
                        ${item.totalPrice.toFixed(2)}
                      </Typography>
                      <IconButton
                        edge="end"
                        onClick={() => removeItemMutation.mutate(item.id)}
                        disabled={removeItemMutation.isLoading}
                        color="error"
                      >
                        <Delete />
                      </IconButton>
                    </Box>
                  </ListItemSecondaryAction>
                </ListItem>
                {index < cart.items.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>

          <Divider sx={{ my: 2 }} />

          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="h6">
              Total: ${cart.totalAmount.toFixed(2)}
            </Typography>
            <Box sx={{ display: 'flex', gap: 1 }}>
              <Button
                variant="outlined"
                color="error"
                onClick={() => clearCartMutation.mutate()}
                disabled={clearCartMutation.isLoading}
              >
                Clear Cart
              </Button>
              <Button
                variant="contained"
                onClick={handleCheckout}
                size="large"
              >
                Proceed to Checkout
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};

export default CartPage;

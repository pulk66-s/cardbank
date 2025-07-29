export interface User {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  roles: string[];
  permissions?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  access_token: string;
  user: User;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterData {
  email: string;
  firstName: string;
  lastName: string;
  password: string;
}

export interface Card {
  id: number;
  name: string;
  description?: string;
  value?: number;
  rarity?: string;
  set?: string;
  imageUrl?: string;
  condition?: string;
  quantity: number;
  forSale: boolean;
  notes?: string;
  owner: User;
  ownerId: number;
  createdAt: string;
  updatedAt: string;
}

export interface CartItem {
  id: number;
  cartId: number;
  cardId: number;
  quantity: number;
  pricePerItem: number;
  totalPrice: number;
  card: Card;
  createdAt: string;
  updatedAt: string;
}

export interface Cart {
  id: number;
  userId: number;
  status: 'active' | 'abandoned' | 'completed';
  totalAmount: number;
  items: CartItem[];
  createdAt: string;
  updatedAt: string;
}

export interface OrderItem {
  id: number;
  orderId: number;
  cardId?: number;
  quantity: number;
  pricePerItem: number;
  totalPrice: number;
  cardName: string;
  cardDescription?: string;
  card?: Card;
  createdAt: string;
  updatedAt: string;
}

export interface Order {
  id: number;
  orderNumber: string;
  userId: number;
  status: 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
  paymentStatus: 'pending' | 'paid' | 'failed' | 'refunded';
  totalAmount: number;
  shippingCost?: number;
  taxAmount?: number;
  shippingAddress: string;
  billingAddress: string;
  paymentMethod: string;
  paymentTransactionId?: string;
  notes?: string;
  items: OrderItem[];
  user: User;
  createdAt: string;
  updatedAt: string;
}

export interface TradeItem {
  id: number;
  type: 'OFFERING' | 'WANTING';
  quantity: number;
  tradeId: number;
  cardId: number;
  card: Card;
  createdAt: string;
  updatedAt: string;
}

export interface Trade {
  id: number;
  title: string;
  description?: string;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'CANCELLED' | 'COMPLETED';
  isPublic: boolean;
  createdBy: User;
  createdById: number;
  acceptedBy?: User;
  acceptedById?: number;
  tradeItems: TradeItem[];
  createdAt: string;
  updatedAt: string;
  acceptedAt?: string;
  completedAt?: string;
}

export interface CreateTradeData {
  title: string;
  description?: string;
  isPublic: boolean;
  tradeItems: {
    type: 'OFFERING' | 'WANTING';
    cardId: number;
    quantity: number;
  }[];
}

export interface CreateOrderData {
  shippingAddress: string;
  billingAddress: string;
  paymentMethod: string;
  notes?: string;
}

export interface AddToCartData {
  cardId: number;
  quantity: number;
}

export interface UpdateCartItemData {
  quantity: number;
}

# Shopping Cart System

This document describes the shopping cart system that allows users to purchase cards from other users.

## Features

### Cart Management
- Add cards to cart
- Update cart item quantities
- Remove items from cart
- Clear entire cart
- View cart contents and total

### Order Processing
- Convert cart to order
- Track order status
- Payment status tracking
- Order history

### Card Marketplace
- Browse cards for sale
- Filter available cards
- Toggle cards for sale (owners only)

## API Endpoints

### Cart Endpoints

#### Get Cart
```
GET /cart
Authorization: Bearer <token>
```

#### Add to Cart
```
POST /cart/add
Authorization: Bearer <token>
Content-Type: application/json

{
  "cardId": 1,
  "quantity": 2
}
```

#### Update Cart Item
```
PUT /cart/items/:cartItemId
Authorization: Bearer <token>
Content-Type: application/json

{
  "quantity": 3
}
```

#### Remove from Cart
```
DELETE /cart/items/:cartItemId
Authorization: Bearer <token>
```

#### Clear Cart
```
DELETE /cart/clear
Authorization: Bearer <token>
```

#### Get Cart Item Count
```
GET /cart/count
Authorization: Bearer <token>
```

### Order Endpoints

#### Create Order from Cart
```
POST /orders
Authorization: Bearer <token>
Content-Type: application/json

{
  "shippingAddress": "123 Main St, City, State 12345",
  "billingAddress": "123 Main St, City, State 12345",
  "paymentMethod": "Credit Card",
  "notes": "Please handle with care"
}
```

#### Get User Orders
```
GET /orders
Authorization: Bearer <token>
```

#### Get Specific Order
```
GET /orders/:orderId
Authorization: Bearer <token>
```

#### Cancel Order
```
PUT /orders/:orderId/cancel
Authorization: Bearer <token>
```

#### Update Order Status (Admin)
```
PUT /orders/:orderId/status
Authorization: Bearer <token>
Content-Type: application/json

{
  "status": "shipped"
}
```

#### Update Payment Status (Admin)
```
PUT /orders/:orderId/payment-status
Authorization: Bearer <token>
Content-Type: application/json

{
  "paymentStatus": "paid",
  "paymentTransactionId": "txn_123456789"
}
```

### Card Marketplace Endpoints

#### Get Cards for Sale
```
GET /cards/for-sale
```

#### Get Available Cards
```
GET /cards/available
```

#### Toggle Card for Sale (Owner only)
```
PATCH /cards/:cardId/toggle-sale
Authorization: Bearer <token>
```

## Database Schema

### Carts Table
- `id` - Primary key
- `userId` - Foreign key to users table
- `status` - Enum: active, abandoned, completed
- `totalAmount` - Decimal total of all cart items
- `createdAt`, `updatedAt` - Timestamps

### Cart Items Table
- `id` - Primary key
- `cartId` - Foreign key to carts table
- `cardId` - Foreign key to cards table
- `quantity` - Number of cards
- `pricePerItem` - Price per individual card
- `totalPrice` - Total price for this item (quantity × pricePerItem)
- `createdAt`, `updatedAt` - Timestamps

### Orders Table
- `id` - Primary key
- `orderNumber` - Unique order identifier
- `userId` - Foreign key to users table
- `status` - Enum: pending, processing, shipped, delivered, cancelled, refunded
- `paymentStatus` - Enum: pending, paid, failed, refunded
- `totalAmount` - Total order amount
- `shippingCost`, `taxAmount` - Additional costs
- `shippingAddress`, `billingAddress` - Address information
- `paymentMethod`, `paymentTransactionId` - Payment details
- `notes` - Order notes
- `createdAt`, `updatedAt` - Timestamps

### Order Items Table
- `id` - Primary key
- `orderId` - Foreign key to orders table
- `cardId` - Foreign key to cards table (nullable)
- `quantity` - Number of cards ordered
- `pricePerItem` - Price per card at time of order
- `totalPrice` - Total price for this item
- `cardName`, `cardDescription`, etc. - Snapshot of card details at time of order
- `createdAt`, `updatedAt` - Timestamps

## Sample Data

The seeder creates sample users and cards for testing:

### Sample Users
- `seller@example.com` / `password123` - Has cards for sale
- `buyer@example.com` / `password123` - Can purchase cards

### Sample Cards for Sale
- Black Lotus ($25,000)
- Lightning Bolt ($15.50)
- Mox Ruby ($8,000)
- Ancestral Recall ($12,000)
- Giant Growth ($5.00)

## Usage Flow

1. **Browse Marketplace**: Use `/cards/for-sale` to see available cards
2. **Add to Cart**: POST to `/cart/add` with cardId and quantity
3. **Review Cart**: GET `/cart` to see cart contents
4. **Checkout**: POST to `/orders` to convert cart to order
5. **Track Order**: Use `/orders` endpoints to view order status

## Security Features

- JWT authentication required for all cart/order operations
- Users can only access their own carts and orders
- Card ownership verification for sale toggles
- Inventory checking to prevent overselling
- Order cancellation only allowed for pending orders

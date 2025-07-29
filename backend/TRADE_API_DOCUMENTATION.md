# Trade System API Documentation

## Overview

The Trade System allows users to create trade offers where they can:
- Specify cards they want to offer (from their collection)
- Specify cards they want to receive in exchange
- Accept trades from other users
- Complete trades to transfer card ownership

## Trade Flow

1. **Create Trade**: User creates a trade offer specifying cards to offer and cards wanted
2. **Browse Trades**: Other users can browse available trades
3. **Accept Trade**: Another user can accept the trade if they have the wanted cards
4. **Complete Trade**: Either party can complete the trade to transfer the cards

## Entities

### Trade
- `id`: Unique identifier
- `title`: Trade title/description
- `description`: Optional detailed description
- `status`: PENDING, ACCEPTED, REJECTED, CANCELLED, COMPLETED
- `createdBy`: User who created the trade
- `acceptedBy`: User who accepted the trade (null until accepted)
- `isPublic`: Whether the trade is visible to all users
- `tradeItems`: Array of cards being offered/wanted
- `createdAt`, `updatedAt`, `acceptedAt`, `completedAt`: Timestamps

### TradeItem
- `id`: Unique identifier
- `type`: OFFERING or WANTING
- `quantity`: Number of cards
- `trade`: Reference to the trade
- `card`: Reference to the card

## API Endpoints

### Create Trade
```
POST /trades
Authorization: Bearer <token>

Body:
{
  "title": "Looking for Charizard",
  "description": "Trading my rare Blastoise for a Charizard",
  "isPublic": true,
  "tradeItems": [
    {
      "type": "OFFERING",
      "cardId": 123,
      "quantity": 1
    },
    {
      "type": "WANTING", 
      "cardId": 456,
      "quantity": 1
    }
  ]
}
```

### Get All Trades
```
GET /trades?status=PENDING&isPublic=true&page=1&limit=10
```

### Get My Trades
```
GET /trades/my-trades
Authorization: Bearer <token>
```

### Get Trade Details
```
GET /trades/:id
```

### Update Trade
```
PATCH /trades/:id
Authorization: Bearer <token>

Body:
{
  "title": "Updated title",
  "description": "Updated description",
  "isPublic": false
}
```

### Accept Trade
```
POST /trades/:id/accept
Authorization: Bearer <token>
```

### Complete Trade
```
POST /trades/:id/complete
Authorization: Bearer <token>
```

### Cancel Trade
```
POST /trades/:id/cancel
Authorization: Bearer <token>
```

### Delete Trade
```
DELETE /trades/:id
Authorization: Bearer <token>
```

## Business Rules

1. **Card Ownership**: Users can only offer cards they own
2. **Quantity Validation**: Users must have sufficient quantity of cards they're offering
3. **Trade Acceptance**: Users cannot accept their own trades
4. **Card Requirements**: Accepting user must have all the cards marked as "WANTING"
5. **Status Transitions**: 
   - PENDING → ACCEPTED (when someone accepts)
   - ACCEPTED → COMPLETED (when trade is finalized)
   - PENDING → CANCELLED (by creator only)
6. **Card Transfer**: On completion, cards are automatically transferred between users
7. **Permissions**: Only trade creator can update/cancel/delete their trades

## Trade States

- **PENDING**: Trade is open and waiting for someone to accept
- **ACCEPTED**: Someone has accepted the trade, pending completion
- **COMPLETED**: Trade is finished and cards have been transferred
- **CANCELLED**: Trade was cancelled by the creator
- **REJECTED**: Trade was rejected (for future use)

## Example Trade Creation

```javascript
// User A wants to trade their Blastoise for a Charizard
{
  "title": "Blastoise for Charizard Trade",
  "description": "Trading my mint condition Blastoise for any Charizard",
  "isPublic": true,
  "tradeItems": [
    {
      "type": "OFFERING",     // User A is offering
      "cardId": 123,          // Blastoise card ID
      "quantity": 1
    },
    {
      "type": "WANTING",      // User A wants
      "cardId": 456,          // Charizard card ID  
      "quantity": 1
    }
  ]
}
```

When User B (who has a Charizard) accepts this trade:
1. System validates User B owns Charizard
2. Trade status changes to ACCEPTED
3. Either user can complete the trade
4. On completion: User A gets the Charizard, User B gets the Blastoise

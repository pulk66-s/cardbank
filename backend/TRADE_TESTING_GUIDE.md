# Trade System Usage Examples

## Testing the Trade System

Here are some examples of how to test the trade system once it's deployed:

### 1. Create a Trade

```bash
# First, login to get a JWT token
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'

# Create a trade (use the JWT token from login)
curl -X POST http://localhost:3000/trades \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -d '{
    "title": "Trading Charizard for Blastoise",
    "description": "Looking to trade my rare Charizard for a Blastoise in good condition",
    "isPublic": true,
    "tradeItems": [
      {
        "type": "OFFERING",
        "cardId": 1,
        "quantity": 1
      },
      {
        "type": "WANTING",
        "cardId": 2,
        "quantity": 1
      }
    ]
  }'
```

### 2. Browse Available Trades

```bash
# Get all public trades
curl http://localhost:3000/trades?isPublic=true&status=pending

# Get trades with pagination
curl http://localhost:3000/trades?page=1&limit=5
```

### 3. Accept a Trade

```bash
# Accept trade with ID 1
curl -X POST http://localhost:3000/trades/1/accept \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 4. Complete a Trade

```bash
# Complete trade with ID 1
curl -X POST http://localhost:3000/trades/1/complete \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### 5. View My Trades

```bash
# Get my own trades
curl http://localhost:3000/trades/my-trades \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Trade Flow Example

1. **User A** creates a trade offering their Charizard (cardId: 1) for a Blastoise (cardId: 2)
2. **User B** (who owns a Blastoise) sees the trade and accepts it
3. **Either user** can complete the trade
4. **System automatically transfers** the cards:
   - User A gets the Blastoise
   - User B gets the Charizard

## Business Logic Validations

The system validates:
- ✅ User can only offer cards they own
- ✅ User has sufficient quantity of offered cards
- ✅ Users cannot accept their own trades
- ✅ Accepting user must own all wanted cards
- ✅ Only trade creators can update/cancel their trades
- ✅ Cards are automatically transferred on completion

## Trade States

- **PENDING**: Trade is open for acceptance
- **ACCEPTED**: Someone accepted, waiting for completion
- **COMPLETED**: Trade finished, cards transferred
- **CANCELLED**: Trade was cancelled by creator

## Error Handling

The API returns appropriate error codes:
- `400`: Bad request (validation errors, insufficient cards, etc.)
- `401`: Unauthorized (missing/invalid token)
- `403`: Forbidden (trying to access others' trades)
- `404`: Trade not found

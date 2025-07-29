import React, { useState } from 'react';
import {
  Grid,
  Card as MuiCard,
  CardContent,
  CardMedia,
  Typography,
  Button,
  Box,
  Chip,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  CircularProgress,
  Tabs,
  Tab,
} from '@mui/material';
import { ShoppingCart, Visibility, SwapHoriz, Person } from '@mui/icons-material';
import { useQuery } from 'react-query';
import toast from 'react-hot-toast';
import { cardService } from '../services/cards';
import { cartService } from '../services/cart';
import { tradeService } from '../services/trades';
import { useAuthStore } from '../store/auth';
import { useCartStore } from '../store/cart';
import type { Card, Trade } from '../types';

const MarketplacePage: React.FC = () => {
  const { isAuthenticated } = useAuthStore();
  const { setCartCount } = useCartStore();
  const [activeTab, setActiveTab] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState('name');
  const [filterRarity, setFilterRarity] = useState('');
  const [tradeStatus, setTradeStatus] = useState('pending');

  const { data: cards = [], isLoading: cardsLoading } = useQuery(
    'cardsForSale',
    cardService.getCardsForSale
  );

  const { data: trades = [], isLoading: tradesLoading } = useQuery(
    ['publicTrades', tradeStatus],
    () => tradeService.getPublicTrades({ status: tradeStatus })
  );

  const filteredCards = cards
    .filter((card: Card) => {
      const matchesSearch = card.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           card.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesRarity = !filterRarity || card.rarity === filterRarity;
      return matchesSearch && matchesRarity;
    })
    .sort((a: Card, b: Card) => {
      switch (sortBy) {
        case 'name':
          return a.name.localeCompare(b.name);
        case 'price-low':
          return (a.value || 0) - (b.value || 0);
        case 'price-high':
          return (b.value || 0) - (a.value || 0);
        case 'rarity':
          return (a.rarity || '').localeCompare(b.rarity || '');
        default:
          return 0;
      }
    });

  const filteredTrades = trades
    .filter((trade: Trade) => {
      const matchesSearch = trade.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           trade.description?.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesSearch;
    })
    .sort((a: Trade, b: Trade) => {
      switch (sortBy) {
        case 'name':
          return a.title.localeCompare(b.title);
        case 'date':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        default:
          return 0;
      }
    });

  const handleAddToCart = async (cardId: number) => {
    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      return;
    }

    try {
      await cartService.addToCart({ cardId, quantity: 1 });
      const count = await cartService.getCartCount();
      setCartCount(count);
      toast.success('Card added to cart!');
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add card to cart');
    }
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const rarities = [...new Set(cards.map((card: Card) => card.rarity).filter(Boolean))];
  const isLoading = cardsLoading || tradesLoading;

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Marketplace
      </Typography>
      <Typography variant="body1" color="text.secondary" gutterBottom sx={{ mb: 3 }}>
        Discover cards for sale and trade offers from our community
      </Typography>

      {/* Tabs */}
      <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
        <Tabs value={activeTab} onChange={handleTabChange} aria-label="marketplace tabs">
          <Tab label="Cards for Sale" />
          <Tab label="Trade Offers" />
        </Tabs>
      </Box>

      {/* Filters */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} md={4}>
          <TextField
            fullWidth
            label={activeTab === 0 ? "Search cards..." : "Search trades..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </Grid>
        <Grid item xs={12} md={3}>
          <FormControl fullWidth>
            <InputLabel>Sort by</InputLabel>
            <Select
              value={sortBy}
              label="Sort by"
              onChange={(e) => setSortBy(e.target.value)}
            >
              <MenuItem value="name">{activeTab === 0 ? 'Name' : 'Title'}</MenuItem>
              {activeTab === 0 && (
                <>
                  <MenuItem value="price-low">Price: Low to High</MenuItem>
                  <MenuItem value="price-high">Price: High to Low</MenuItem>
                  <MenuItem value="rarity">Rarity</MenuItem>
                </>
              )}
              {activeTab === 1 && (
                <MenuItem value="date">Date Created</MenuItem>
              )}
            </Select>
          </FormControl>
        </Grid>
        {activeTab === 0 && (
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Filter by Rarity</InputLabel>
              <Select
                value={filterRarity}
                label="Filter by Rarity"
                onChange={(e) => setFilterRarity(e.target.value)}
              >
                <MenuItem value="">All Rarities</MenuItem>
                {rarities.map((rarity) => (
                  <MenuItem key={rarity} value={rarity}>
                    {rarity}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        )}
        {activeTab === 1 && (
          <Grid item xs={12} md={3}>
            <FormControl fullWidth>
              <InputLabel>Trade Status</InputLabel>
              <Select
                value={tradeStatus}
                label="Trade Status"
                onChange={(e) => setTradeStatus(e.target.value)}
              >
                <MenuItem value="PENDING">Available</MenuItem>
                <MenuItem value="ACCEPTED">Accepted</MenuItem>
                <MenuItem value="COMPLETED">Completed</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        )}
      </Grid>

      {isLoading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', p: 4 }}>
          <CircularProgress />
        </Box>
      ) : (
        <>
          {/* Cards Tab */}
          {activeTab === 0 && (
            <Grid container spacing={3}>
              {filteredCards.map((card: Card) => (
                <Grid item xs={12} sm={6} md={4} lg={3} key={card.id}>
                  <MuiCard sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    {card.imageUrl && (
                      <CardMedia
                        component="img"
                        height="200"
                        image={card.imageUrl}
                        alt={card.name}
                        sx={{ objectFit: 'contain' }}
                      />
                    )}

                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" gutterBottom noWrap>
                        {card.name}
                      </Typography>
                      
                      {card.description && (
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {card.description.length > 100
                            ? `${card.description.substring(0, 100)}...`
                            : card.description}
                        </Typography>
                      )}

                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                        {card.rarity && (
                          <Chip label={card.rarity} size="small" color="primary" />
                        )}
                        {card.set && (
                          <Chip label={card.set} size="small" variant="outlined" />
                        )}
                        {card.condition && (
                          <Chip label={card.condition} size="small" color="secondary" />
                        )}
                      </Box>

                      <Typography variant="h6" color="primary" gutterBottom>
                        ${card.value ? (+card.value).toFixed(2) : 'N/A'}
                      </Typography>

                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Quantity: {card.quantity}
                      </Typography>

                      <Typography variant="body2" color="text.secondary">
                        Seller: {card.owner.firstName} {card.owner.lastName}
                      </Typography>
                    </CardContent>

                    <Box sx={{ p: 2, pt: 0 }}>
                      <Button
                        fullWidth
                        variant="contained"
                        startIcon={<ShoppingCart />}
                        onClick={() => handleAddToCart(card.id)}
                        disabled={card.quantity === 0}
                      >
                        {card.quantity === 0 ? 'Out of Stock' : 'Add to Cart'}
                      </Button>
                    </Box>
                  </MuiCard>
                </Grid>
              ))}
            </Grid>
          )}

          {/* Trades Tab */}
          {activeTab === 1 && (
            <Grid container spacing={3}>
              {filteredTrades.map((trade: Trade) => (
                <Grid item xs={12} sm={6} md={4} key={trade.id}>
                  <MuiCard sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <CardContent sx={{ flexGrow: 1 }}>
                      <Typography variant="h6" gutterBottom>
                        {trade.title}
                      </Typography>
                      
                      {trade.description && (
                        <Typography variant="body2" color="text.secondary" gutterBottom>
                          {trade.description.length > 150
                            ? `${trade.description.substring(0, 150)}...`
                            : trade.description}
                        </Typography>
                      )}

                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
                        <Chip 
                          label={trade.status} 
                          size="small" 
                          color={trade.status === 'PENDING' ? 'success' : 'default'}
                        />
                        {trade.isPublic && (
                          <Chip label="Public" size="small" variant="outlined" />
                        )}
                      </Box>

                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        <Person sx={{ fontSize: 16, mr: 0.5 }} />
                        Created by: {trade.createdBy.firstName} {trade.createdBy.lastName}
                      </Typography>

                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        Created: {new Date(trade.createdAt).toLocaleDateString()}
                      </Typography>

                      {trade.tradeItems && trade.tradeItems.length > 0 && (
                        <Box sx={{ mt: 2 }}>
                          <Typography variant="body2" color="text.secondary">
                            Cards involved: {trade.tradeItems.length}
                          </Typography>
                        </Box>
                      )}
                    </CardContent>

                    <Box sx={{ p: 2, pt: 0 }}>
                      <Button
                        fullWidth
                        variant="outlined"
                        startIcon={<SwapHoriz />}
                        disabled={!isAuthenticated || trade.status !== 'PENDING'}
                      >
                        {!isAuthenticated ? 'Login to Trade' : 
                         trade.status !== 'PENDING' ? 'Trade Unavailable' : 'View Trade'}
                      </Button>
                    </Box>
                  </MuiCard>
                </Grid>
              ))}
            </Grid>
          )}
        </>
      )}

      {/* Empty states */}
      {activeTab === 0 && filteredCards.length === 0 && !isLoading && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <Visibility sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            No cards found matching your criteria
          </Typography>
        </Box>
      )}

      {activeTab === 1 && filteredTrades.length === 0 && !isLoading && (
        <Box sx={{ textAlign: 'center', py: 8 }}>
          <SwapHoriz sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" color="text.secondary">
            No trade offers found matching your criteria
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default MarketplacePage;

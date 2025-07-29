import React from 'react';
import { Typography, Box, Grid, Card, CardContent, Button } from '@mui/material';
import { Link } from 'react-router-dom';
import { Store, TrendingUp, People } from '@mui/icons-material';

const HomePage: React.FC = () => {
  return (
    <Box>
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography variant="h2" component="h1" gutterBottom>
          Welcome to CardBank
        </Typography>
        <Typography variant="h5" color="text.secondary" gutterBottom>
          Your premier destination for trading and collecting cards
        </Typography>
        <Button
          variant="contained"
          size="large"
          component={Link}
          to="/marketplace"
          sx={{ mt: 2 }}
        >
          Explore Marketplace
        </Button>
      </Box>

      <Grid container spacing={4}>
        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <Store sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" gutterBottom>
                Marketplace
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Buy and sell cards from our extensive marketplace with verified sellers and competitive prices.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <TrendingUp sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" gutterBottom>
                Trading System
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Create and participate in card trades with other collectors. Find the perfect cards for your collection.
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={4}>
          <Card sx={{ height: '100%' }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <People sx={{ fontSize: 48, color: 'primary.main', mb: 2 }} />
              <Typography variant="h5" gutterBottom>
                Community
              </Typography>
              <Typography variant="body1" color="text.secondary">
                Join a thriving community of collectors and traders. Share your passion and discover rare finds.
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default HomePage;

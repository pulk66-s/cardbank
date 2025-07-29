import React from 'react';
import { Grid, Card, CardContent, Typography, Button, Box } from '@mui/material';
import { Link } from 'react-router-dom';
import { 
  Dashboard as DashboardIcon,
  Store,
  SwapHoriz,
  Inventory,
  ShoppingCart,
  Receipt 
} from '@mui/icons-material';
import { useAuthStore } from '../store/auth';

const DashboardPage: React.FC = () => {
  const { user } = useAuthStore();

  const menuItems = [
    {
      title: 'My Cards',
      description: 'Manage your card collection',
      icon: <Inventory sx={{ fontSize: 48 }} />,
      link: '/my-cards',
      color: 'primary.main',
    },
    {
      title: 'Marketplace',
      description: 'Browse and buy cards',
      icon: <Store sx={{ fontSize: 48 }} />,
      link: '/marketplace',
      color: 'secondary.main',
    },
    {
      title: 'Trading',
      description: 'Create and manage trades',
      icon: <SwapHoriz sx={{ fontSize: 48 }} />,
      link: '/trades',
      color: 'success.main',
    },
    {
      title: 'Shopping Cart',
      description: 'View your cart and checkout',
      icon: <ShoppingCart sx={{ fontSize: 48 }} />,
      link: '/cart',
      color: 'warning.main',
    },
    {
      title: 'Orders',
      description: 'Track your orders',
      icon: <Receipt sx={{ fontSize: 48 }} />,
      link: '/orders',
      color: 'info.main',
    },
  ];

  return (
    <Box>
      <Typography variant="h3" gutterBottom>
        Welcome back, {user?.firstName}!
      </Typography>
      <Typography variant="h6" color="text.secondary" gutterBottom sx={{ mb: 4 }}>
        What would you like to do today?
      </Typography>

      <Grid container spacing={3}>
        {menuItems.map((item, index) => (
          <Grid item xs={12} md={6} lg={4} key={index}>
            <Card 
              sx={{ 
                height: '100%',
                transition: 'transform 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                },
                cursor: 'pointer',
              }}
              component={Link}
              to={item.link}
              style={{ textDecoration: 'none' }}
            >
              <CardContent sx={{ textAlign: 'center', p: 3 }}>
                <Box sx={{ color: item.color, mb: 2 }}>
                  {item.icon}
                </Box>
                <Typography variant="h5" gutterBottom>
                  {item.title}
                </Typography>
                <Typography variant="body1" color="text.secondary">
                  {item.description}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {user?.roles.includes('admin') && (
        <Box sx={{ mt: 4 }}>
          <Typography variant="h5" gutterBottom>
            Admin Tools
          </Typography>
          <Card sx={{ maxWidth: 300 }}>
            <CardContent sx={{ textAlign: 'center' }}>
              <DashboardIcon sx={{ fontSize: 48, color: 'error.main', mb: 2 }} />
              <Typography variant="h6" gutterBottom>
                Admin Dashboard
              </Typography>
              <Button
                variant="contained"
                color="error"
                component={Link}
                to="/admin"
              >
                Access Admin Panel
              </Button>
            </CardContent>
          </Card>
        </Box>
      )}
    </Box>
  );
};

export default DashboardPage;

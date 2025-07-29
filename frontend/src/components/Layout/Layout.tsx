import React from 'react';
import { AppBar, Toolbar, Typography, Button, Box, Badge, IconButton } from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, AccountCircle, Dashboard, Store, Person } from '@mui/icons-material';
import { useAuthStore } from '../../store/auth';
import { useCartStore } from '../../store/cart';

interface LayoutProps {
  children: React.ReactNode;
}

const Layout: React.FC<LayoutProps> = ({ children }) => {
  const { isAuthenticated, user, clearAuth } = useAuthStore();
  const { cartCount } = useCartStore();
  const navigate = useNavigate();

  const handleLogout = () => {
    clearAuth();
    navigate('/');
  };

  return (
    <>
      <AppBar position="sticky">
        <Toolbar>
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            <Link to="/" style={{ color: 'inherit', textDecoration: 'none' }}>
              CardBank
            </Link>
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Button
              color="inherit"
              component={Link}
              to="/marketplace"
              startIcon={<Store />}
            >
              Marketplace
            </Button>

            {isAuthenticated ? (
              <>
                <Button
                  color="inherit"
                  component={Link}
                  to="/dashboard"
                  startIcon={<Dashboard />}
                >
                  Dashboard
                </Button>

                <IconButton
                  color="inherit"
                  component={Link}
                  to="/cart"
                >
                  <Badge badgeContent={cartCount} color="secondary">
                    <ShoppingCart />
                  </Badge>
                </IconButton>

                <Button
                  color="inherit"
                  component={Link}
                  to="/profile"
                  startIcon={<Person />}
                >
                  {user?.firstName}
                </Button>

                {user?.roles.includes('admin') && (
                  <Button
                    color="inherit"
                    component={Link}
                    to="/admin"
                    startIcon={<AccountCircle />}
                  >
                    Admin
                  </Button>
                )}

                <Button color="inherit" onClick={handleLogout}>
                  Logout
                </Button>
              </>
            ) : (
              <>
                <Button color="inherit" component={Link} to="/login">
                  Login
                </Button>
                <Button color="inherit" component={Link} to="/register">
                  Register
                </Button>
              </>
            )}
          </Box>
        </Toolbar>
      </AppBar>
      {children}
    </>
  );
};

export default Layout;

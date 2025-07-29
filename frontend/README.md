# CardBank Frontend

A modern React TypeScript frontend for the CardBank application that provides a comprehensive trading card marketplace with authentication, shopping cart, trading system, and admin features.

## Features

### 🔐 Authentication System
- User registration and login
- JWT-based authentication
- Role-based access control (Admin, Moderator, User)
- Protected routes and navigation

### 🛒 Shopping Cart & Orders
- Add cards to shopping cart
- Manage cart items (quantity, removal)
- Checkout process
- Order tracking and history
- Real-time cart count updates

### 🏪 Marketplace
- Browse cards for sale
- Search and filter functionality
- Sort by price, name, rarity
- Card details with images
- Seller information

### 🔄 Trading System
- Create trade offers
- Browse available trades
- Accept and manage trades
- Trade history and status tracking
- Card-for-card exchanges

### 📱 Card Management
- View personal card collection
- Toggle cards for sale
- Add new cards to collection
- Edit card details
- Manage inventory

### 👑 Admin Features
- Admin dashboard
- User management
- Order management
- System administration tools

## Tech Stack

- **React 18** - Modern React with hooks
- **TypeScript** - Type-safe development
- **Material-UI (MUI)** - Modern component library
- **React Router** - Client-side routing
- **React Query** - Server state management
- **Zustand** - Client state management
- **React Hook Form** - Form handling
- **Yup** - Form validation
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **Vite** - Fast build tool and dev server

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Backend server running on http://localhost:3000

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The frontend will start on http://localhost:3001

### Environment Variables

Create a `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:3000
```

## Project Structure

```
src/
├── components/         # Reusable UI components
│   └── Layout/        # App layout components
├── hooks/             # Custom React hooks
├── pages/             # Page components
├── services/          # API service functions
├── store/             # Zustand state stores
├── types/             # TypeScript type definitions
├── App.tsx            # Main app component
└── main.tsx           # App entry point
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run preview` - Preview production build
- `npm run lint` - Run ESLint

## Features Implementation Status

### ✅ Completed
- Basic app structure and routing
- Authentication (login/register)
- Layout with navigation
- Dashboard with feature overview
- Marketplace with card browsing
- Shopping cart functionality
- Material-UI theming and styling
- State management setup
- API service layer
- TypeScript type definitions

### 🚧 In Progress
- Order management
- Trading system
- Card collection management
- Admin dashboard
- User profile management

### 📋 Planned
- Real-time notifications
- Image upload for cards
- Advanced search and filters
- Mobile responsiveness optimization
- Performance optimizations
- Unit and integration tests

## API Integration

The frontend integrates with the backend API for:

- **Authentication**: Login, register, JWT token management
- **Cards**: CRUD operations, marketplace listings
- **Cart**: Add/remove items, quantity updates
- **Orders**: Create orders, track status
- **Trades**: Create, accept, complete trades
- **Users**: Profile management, admin functions

## State Management

### Authentication State (Zustand)
- User information
- JWT token
- Authentication status
- Login/logout actions

### Cart State (Zustand)
- Current cart data
- Cart item count
- Cart operations

### Server State (React Query)
- API data caching
- Loading states
- Error handling
- Background refetching

## Navigation Structure

```
├── Home (/)
├── Marketplace (/marketplace)
├── Login (/login)
├── Register (/register)
└── Protected Routes (requires authentication)
    ├── Dashboard (/dashboard)
    ├── My Cards (/my-cards)
    ├── Shopping Cart (/cart)
    ├── Orders (/orders)
    ├── Trades (/trades)
    ├── Profile (/profile)
    └── Admin (/admin) - Admin only
```

## Development Guidelines

### Code Style
- Use TypeScript for all components
- Follow React best practices
- Use functional components with hooks
- Implement proper error handling
- Add loading states for async operations

### Component Structure
- Keep components small and focused
- Use custom hooks for complex logic
- Implement proper TypeScript types
- Handle loading and error states
- Use Material-UI components consistently

### State Management
- Use Zustand for client state
- Use React Query for server state
- Keep state as local as possible
- Implement proper error boundaries

## Contributing

1. Follow the existing code style
2. Add TypeScript types for new features
3. Test your changes thoroughly
4. Update documentation as needed
5. Ensure all features work with the backend API

## Related

- [Backend API Documentation](../backend/API_DOCUMENTATION.md)
- [Trade System Documentation](../backend/TRADE_API_DOCUMENTATION.md)
- [Cart System Documentation](../CART_SYSTEM_README.md)

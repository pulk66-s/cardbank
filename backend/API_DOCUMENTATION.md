# CardBank Backend

A NestJS backend application with user authentication and role-based permissions system.

## Features

- ✅ User registration and login
- ✅ JWT-based authentication
- ✅ Role-based access control (RBAC)
- ✅ Permission-based authorization
- ✅ MySQL database integration with TypeORM
- ✅ Input validation
- ✅ Password hashing with bcrypt

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- MySQL database
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up your environment variables:
```bash
cp .env.example .env
# Edit .env with your database credentials
```

3. Create a MySQL database named `cardbank`

4. Start the development server:
```bash
npm run start:dev
```

The server will start on http://localhost:3000

## API Endpoints

### Authentication

#### Register
```
POST /auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "firstName": "John",
  "lastName": "Doe",
  "password": "password123"
}
```

#### Login
```
POST /auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

Response:
```json
{
  "access_token": "jwt-token-here",
  "user": {
    "id": 1,
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "roles": ["user"]
  }
}
```

### Protected Routes

All routes below require the `Authorization: Bearer <token>` header.

#### Get User Profile
```
GET /users/profile
Authorization: Bearer <token>
```

#### Admin Only Route
```
GET /users/admin-only
Authorization: Bearer <token>
```
Requires: `admin` role

#### Permission-based Route
```
GET /users/read-users
Authorization: Bearer <token>
```
Requires: `read:users` permission

## Default Roles and Permissions

### Roles
- **admin**: Full system access
- **moderator**: Limited admin access
- **user**: Basic user access

### Permissions
- `read:users` - Read user data
- `write:users` - Create and update users
- `delete:users` - Delete users
- `read:cards` - Read card data
- `write:cards` - Create and update cards
- `delete:cards` - Delete cards
- `admin:all` - Full admin access

## Role-Permission Mapping

- **admin**: All permissions
- **moderator**: `read:users`, `read:cards`, `write:cards`
- **user**: `read:cards`

## Using Guards and Decorators

### Role-based Protection
```typescript
@Get('admin-data')
@UseGuards(AuthGuard('jwt'), RolesGuard)
@Roles('admin')
getAdminData() {
  return { message: 'Admin only data' };
}
```

### Permission-based Protection
```typescript
@Get('user-data')
@UseGuards(AuthGuard('jwt'), PermissionsGuard)
@Permissions('read:users')
getUserData() {
  return { message: 'User data' };
}
```

### Get Current User
```typescript
@Get('profile')
@UseGuards(AuthGuard('jwt'))
getProfile(@GetUser() user: User) {
  return user;
}
```

## Database Schema

The application automatically creates the following tables:
- `users` - User accounts
- `roles` - User roles
- `permissions` - System permissions
- `user_roles` - Many-to-many relationship between users and roles
- `role_permissions` - Many-to-many relationship between roles and permissions

## Environment Variables

```env
# Database Configuration
DB_TYPE=mysql
DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=password
DB_DATABASE=cardbank

# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production

# Application Configuration
PORT=3000
NODE_ENV=development
```

## Development

```bash
# Development mode
npm run start:dev

# Production mode
npm run start:prod

# Run tests
npm run test

# Run e2e tests
npm run test:e2e
```

## Testing the API

You can test the API using curl, Postman, or any other HTTP client:

1. **Register a user:**
```bash
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "firstName": "Test",
    "lastName": "User",
    "password": "password123"
  }'
```

2. **Login:**
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

3. **Access protected route:**
```bash
curl -X GET http://localhost:3000/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

# CardBank Docker Setup

This repository contains Docker configuration for the CardBank application, including the NestJS backend and MySQL database.

## Prerequisites

- Docker (version 20.x or higher)
- Docker Compose (version 2.x or higher)

## Quick Start

### For Development

1. **Clone the repository and navigate to the project directory:**
```bash
git clone <your-repo-url>
cd cardbank
```

2. **Start the development environment:**
```bash
docker-compose -f docker-compose.dev.yml up --build
```

3. **Access the services:**
   - Backend API: http://localhost:3000
   - phpMyAdmin: http://localhost:8080
   - MySQL: localhost:3306

### For Production

1. **Start the production environment:**
```bash
docker-compose up --build -d
```

2. **Access the services:**
   - Backend API: http://localhost:3000
   - phpMyAdmin: http://localhost:8080

## Services Overview

### 🐳 MySQL Database (`mysql`)
- **Image:** mysql:8.0
- **Port:** 3306
- **Database:** cardbank
- **User:** cardbank_user
- **Password:** cardbank_password
- **Root Password:** rootpassword

### 🚀 NestJS Backend (`backend` / `backend-dev`)
- **Port:** 3000
- **Debug Port:** 9229 (development only)
- **Environment:** Configurable via environment variables

### 🔧 phpMyAdmin (`phpmyadmin`)
- **Port:** 8080
- **Purpose:** Database management interface

## Environment Variables

The backend service uses the following environment variables:

```env
NODE_ENV=development|production
DB_TYPE=mysql
DB_HOST=mysql
DB_PORT=3306
DB_USERNAME=cardbank_user
DB_PASSWORD=cardbank_password
DB_DATABASE=cardbank
JWT_SECRET=your-secret-key
PORT=3000
```

## Docker Commands

### Development Commands

```bash
# Start development environment
docker-compose -f docker-compose.dev.yml up

# Start in background
docker-compose -f docker-compose.dev.yml up -d

# Build and start
docker-compose -f docker-compose.dev.yml up --build

# Stop services
docker-compose -f docker-compose.dev.yml down

# View logs
docker-compose -f docker-compose.dev.yml logs backend-dev

# Follow logs
docker-compose -f docker-compose.dev.yml logs -f backend-dev
```

### Production Commands

```bash
# Start production environment
docker-compose up

# Start in background
docker-compose up -d

# Build and start
docker-compose up --build

# Stop services
docker-compose down

# View logs
docker-compose logs backend

# Follow logs
docker-compose logs -f backend
```

### Utility Commands

```bash
# Execute shell in backend container
docker-compose exec backend sh

# Execute shell in MySQL container
docker-compose exec mysql bash

# Run MySQL commands
docker-compose exec mysql mysql -u cardbank_user -p cardbank

# View running containers
docker ps

# Remove all containers and volumes
docker-compose down -v

# Remove everything including images
docker-compose down -v --rmi all
```

## Database Management

### Using phpMyAdmin
1. Open http://localhost:8080
2. Login with:
   - Server: mysql
   - Username: cardbank_user
   - Password: cardbank_password

### Using Command Line
```bash
# Connect to MySQL
docker-compose exec mysql mysql -u cardbank_user -p cardbank

# Backup database
docker-compose exec mysql mysqldump -u cardbank_user -p cardbank > backup.sql

# Restore database
docker-compose exec -T mysql mysql -u cardbank_user -p cardbank < backup.sql
```

## Development Workflow

1. **Start the development environment:**
```bash
docker-compose -f docker-compose.dev.yml up
```

2. **Make changes to your code** - the development container has hot reload enabled

3. **View logs to debug:**
```bash
docker-compose -f docker-compose.dev.yml logs -f backend-dev
```

4. **Access the database via phpMyAdmin:**
   - URL: http://localhost:8080
   - Login: cardbank_user / cardbank_password

## API Testing

Once the services are running, you can test the API:

### Register a new user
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

### Login
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "password123"
  }'
```

### Access protected route
```bash
curl -X GET http://localhost:3000/users/profile \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

## Troubleshooting

### Common Issues

1. **Port already in use:**
   - Change the port mapping in docker-compose.yml
   - Stop other services using the same ports

2. **Database connection fails:**
   - Ensure MySQL container is healthy: `docker-compose ps`
   - Check backend logs: `docker-compose logs backend`

3. **Permission denied errors:**
   - On Linux/Mac, you might need to adjust file permissions
   - Run: `sudo chown -R $USER:$USER .`

4. **Container won't start:**
   - Check logs: `docker-compose logs [service-name]`
   - Rebuild: `docker-compose up --build`

### Reset Everything

If you encounter persistent issues:

```bash
# Stop and remove everything
docker-compose down -v --rmi all

# Remove all unused Docker resources
docker system prune -a

# Start fresh
docker-compose up --build
```

## File Structure

```
cardbank/
├── docker-compose.yml          # Production setup
├── docker-compose.dev.yml      # Development setup
├── backend/
│   ├── Dockerfile              # Production Dockerfile
│   ├── Dockerfile.dev          # Development Dockerfile
│   ├── .dockerignore          # Docker ignore file
│   ├── .env.example           # Environment variables template
│   └── .env.docker            # Docker environment variables
├── mysql/
│   └── init/
│       └── 01-init.sql        # Database initialization
└── README.md                  # This file
```

## Security Notes

- The default passwords are for development only
- Change all passwords in production
- Use environment files or Docker secrets for sensitive data
- Never commit real credentials to version control

## Performance Tips

- Use `.dockerignore` to exclude unnecessary files
- Multi-stage builds reduce image size
- Use volume mounts for development hot reload
- Enable Docker BuildKit for faster builds

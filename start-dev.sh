#!/bin/bash

# CardBank Development Startup Script

echo "🚀 Starting CardBank Development Environment"
echo "==========================================="

# Check if Docker is running
if ! docker info > /dev/null 2>&1; then
    echo "❌ Docker is not running. Please start Docker first."
    exit 1
fi

# Check if Docker Compose is available
if ! command -v docker-compose &> /dev/null; then
    echo "❌ Docker Compose not found. Please install Docker Compose."
    exit 1
fi

echo "✅ Docker is running"

# Start the development environment
echo "🔧 Starting development containers..."
docker-compose -f docker-compose.dev.yml up --build

echo "🎉 Development environment started!"
echo ""
echo "📍 Available services:"
echo "   - Backend API: http://localhost:3000"
echo "   - Health Check: http://localhost:3000/health"
echo "   - phpMyAdmin: http://localhost:8080"
echo "   - MySQL: localhost:3306"
echo ""
echo "🔑 Database credentials:"
echo "   - Username: cardbank_user"
echo "   - Password: cardbank_password"
echo "   - Database: cardbank"
echo ""
echo "📚 API Documentation: /backend/API_DOCUMENTATION.md"
echo ""
echo "🛑 To stop: Ctrl+C or 'docker-compose -f docker-compose.dev.yml down'"

# CardBank Docker Management

.PHONY: help build up down logs clean test

# Default target
help:
	@echo "CardBank Docker Commands:"
	@echo "  make build       - Build all containers"
	@echo "  make up          - Start production environment"
	@echo "  make up-dev      - Start development environment"
	@echo "  make down        - Stop all services"
	@echo "  make logs        - View logs"
	@echo "  make logs-dev    - View development logs"
	@echo "  make clean       - Remove containers and volumes"
	@echo "  make reset       - Reset everything (use with caution)"
	@echo "  make test        - Test API endpoints"
	@echo "  make db          - Connect to database"
	@echo "  make phpmyadmin  - Open phpMyAdmin"

# Production commands
build:
	docker-compose build

up:
	docker-compose up -d

down:
	docker-compose down

logs:
	docker-compose logs -f

# Development commands
up-dev:
	docker-compose -f docker-compose.dev.yml up

up-dev-d:
	docker-compose -f docker-compose.dev.yml up -d

logs-dev:
	docker-compose -f docker-compose.dev.yml logs -f backend-dev

down-dev:
	docker-compose -f docker-compose.dev.yml down

# Database commands
db:
	docker-compose exec mysql mysql -u cardbank_user -p cardbank

db-root:
	docker-compose exec mysql mysql -u root -p

# Utility commands
clean:
	docker-compose down -v

reset:
	docker-compose down -v --rmi all
	docker system prune -f

phpmyadmin:
	@echo "Opening phpMyAdmin at http://localhost:8080"
	@echo "Login: cardbank_user / cardbank_password"

# Testing commands
test:
	@echo "Testing API endpoints..."
	@echo "1. Health check:"
	@curl -s http://localhost:3000 || echo "Backend not running"
	@echo "\n2. Register test user:"
	@curl -s -X POST http://localhost:3000/auth/register \
		-H "Content-Type: application/json" \
		-d '{"email":"test@example.com","firstName":"Test","lastName":"User","password":"password123"}' \
		| jq '.' || echo "Registration failed"

# Shell access
shell-backend:
	docker-compose exec backend sh

shell-backend-dev:
	docker-compose -f docker-compose.dev.yml exec backend-dev sh

shell-mysql:
	docker-compose exec mysql bash

# Backup and restore
backup:
	docker-compose exec mysql mysqldump -u cardbank_user -p cardbank > backup-$(shell date +%Y%m%d-%H%M%S).sql

restore:
	@read -p "Enter backup file path: " file; \
	docker-compose exec -T mysql mysql -u cardbank_user -p cardbank < $$file

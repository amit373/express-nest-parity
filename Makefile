# Express Nest Parity Makefile

.PHONY: help install dev build test test-watch test-cov lint lint-fix migrate migrate-gen seed docker-up docker-down docker-up-db kill-port

# Display help
help:
	@echo "Express Nest Parity Makefile"
	@echo "=============================="
	@echo "install     - Install dependencies"
	@echo "dev         - Start development server"
	@echo "build       - Build the application"
	@echo "start       - Start the built application"
	@echo "test        - Run tests"
	@echo "test-watch  - Run tests in watch mode"
	@echo "test-cov    - Run tests with coverage"
	@echo "lint        - Lint the code"
	@echo "lint-fix    - Fix linting issues"
	@echo "migrate     - Run database migrations"
	@echo "migrate-gen - Generate a new migration"
	@echo "seed        - Seed the database"
	@echo "docker-up   - Start all services in Docker (app + database)"
	@echo "docker-down - Stop all Docker services"
	@echo "docker-up-db - Start only database in Docker (used by 'make dev')"
	@echo "clean       - Clean build artifacts"
	@echo "format      - Format code with Prettier"

# Install dependencies
install:
	npm install

# Kill process on port 3001
kill-port:
	@echo "Killing any process on port 3001..."
	@-lsof -ti:3001 | xargs kill -9 2>/dev/null || true
	@sleep 2
	@if lsof -ti:3001 > /dev/null 2>&1; then \
		echo "Warning: Port 3001 is still in use. Trying force kill..."; \
		lsof -ti:3001 | xargs kill -9 2>/dev/null || true; \
		sleep 1; \
	fi
	@if lsof -ti:3001 > /dev/null 2>&1; then \
		echo "Error: Port 3001 is still in use. Please manually kill the process."; \
		lsof -ti:3001; \
		exit 1; \
	else \
		echo "Port 3001 is now free"; \
	fi

# Start development server (database in Docker, API on host)
dev: docker-up-db kill-port
	@echo "Waiting for database to be ready..."
	@until docker-compose exec postgres pg_isready > /dev/null 2>&1; do \
		sleep 2; \
	done
	@echo "Database is ready"
	@echo "Starting development server on host (port 3001)..."
	@echo "Note: Database runs in Docker, API runs directly on host"
	@PORT=3001 DB_HOST=localhost DB_PORT=5433 DB_USERNAME=postgres DB_PASSWORD=postgres DB_NAME=express_nest_parity npm run start:dev

# Start only database in Docker (used by 'make dev')
docker-up-db:
	@echo "Starting database container only..."
	docker-compose up -d postgres

# Build the application
build:
	npm run build

# Start the built application
start:
	npm run start

# Run tests
test:
	npm run test

test-watch:
	npm run test:watch

test-cov:
	npm run test:cov

# Lint the code
lint:
	npm run lint

lint-fix:
	npm run lint:fix

# Run database migrations
migrate:
	npm run migration:run

migrate-gen:
	npm run migration:generate

# Seed the database
seed:
	npm run seed

# Docker commands - start everything (app + database) in Docker
docker-up:
	@echo "Starting all services in Docker (app + database)..."
	docker-compose up -d

docker-down:
	docker-compose down

# Clean build artifacts
clean:
	npm run clean

# Format code with Prettier
format:
	npm run format

# Generate API documentation
docs:
	npm run docs

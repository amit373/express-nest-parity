# Express Nest Parity

A NestJS-like backend system built with pure Express.js + TypeScript. This project replicates the NestJS architecture and developer experience using only Express.js, TypeScript, and custom implementations of core NestJS features.

## Features

### ✅ Currently Implemented

- **NestJS-like Architecture**: Modules, Controllers, Services with full decorator support
- **Dependency Injection**: Custom DI container with full constructor injection and module-based registration
- **Request-scoped Context**: AsyncLocalStorage-based request context management
- **ExecutionContext Abstraction**: Unified context for REST, GraphQL, gRPC, and WebSocket protocols
- **Routing System**: Automatic route registration with handler wrapping
- **Guards**: Full guard system with `@UseGuards()` decorator support (class and method level)
- **Interceptors**: Full interceptor system with `@UseInterceptors()` decorator support (class and method level)
- **Pipes**: Full pipe system with `@UsePipes()` decorator support, including ValidationPipe
- **Parameter Decorators**: `@Body()`, `@Param()`, `@Query()`, `@CurrentUser()`, and custom parameter decorators
- **Swagger Documentation**: Complete OpenAPI spec generation with Swagger UI
- **Logger Service**: Winston-based logging with request correlation
- **Exception Filter**: Global exception handling with standardized responses
- **Multiple API Protocols**: REST API, GraphQL, gRPC, and WebSocket support
- **Database Integration**: PostgreSQL with TypeORM, migrations, and seeders
- **Authentication & Authorization**: JWT-based auth with guards, roles, and permissions
- **DevOps Ready**: Docker, Docker Compose, and Makefile for easy deployment
- **Testing**: Jest unit and integration tests

### 📋 Available Decorators

- **Module Decorators**: `@Module()` - Define modules with providers, controllers, and imports
- **Controller Decorators**: `@Controller()` - Define REST controllers
- **Route Decorators**: `@Get()`, `@Post()`, `@Put()`, `@Delete()` - Define HTTP routes
- **Parameter Decorators**: `@Body()`, `@Param()`, `@Query()`, `@CurrentUser()` - Extract request data
- **Guard Decorators**: `@UseGuards()` - Apply authentication/authorization guards
- **Interceptor Decorators**: `@UseInterceptors()` - Apply request/response interceptors
- **Pipe Decorators**: `@UsePipes()` - Apply validation and transformation pipes
- **Authorization Decorators**: `@Roles()`, `@Permissions()`, `@Public()` - Fine-grained access control
- **HTTP Code Decorators**: `@HttpCode()` - Set custom status codes
- **Service Decorators**: `@Injectable()`, `@Inject()` - Dependency injection

## Tech Stack

- **Backend**: Express.js + TypeScript
- **Database**: PostgreSQL + TypeORM
- **APIs**: REST, GraphQL, gRPC, WebSocket
- **Testing**: Jest
- **Logging**: Winston with custom formats
- **DevOps**: Docker, Docker Compose, Makefile

## Project Structure

```
src/
├── common/                 # Shared utilities and decorators
│   ├── decorators/         # Custom decorators (Module, Controller, Injectable, etc.)
│   ├── di/                 # Dependency injection container
│   ├── dto/                # Data transfer objects
│   ├── execution-context/  # ExecutionContext abstraction
│   ├── filters/            # Exception filters
│   ├── guards/             # Route guards
│   ├── interceptors/       # Request interceptors
│   ├── logger/             # Logging service
│   └── pipes/              # Input validation pipes
├── config/                 # Configuration module
├── database/               # Database entities and configuration
├── graphql/                # GraphQL resolvers
├── grpc/                   # gRPC services
├── modules/                # Feature modules (students, courses, etc.)
├── websocket/              # WebSocket gateways
└── tests/                  # Test files
```

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Docker and Docker Compose (for containerized deployment)
- PostgreSQL (if running locally without Docker)

## Installation

### Quick Setup with Docker (Recommended)

```bash
# Clone the repository
git clone https://github.com/amit373/express-nest-parity
cd express-nest-parity

# Build and start the application
make docker-up
# or
docker-compose up -d
```

### Local Development Setup

```bash
# Clone the repository
git clone https://github.com/amit373/express-nest-parity
cd express-nest-parity

# Install dependencies
make install
# or
npm install

# Set up environment variables
cp .env.example .env
# Edit .env with your configuration

# Run the application in development mode
make dev
# or
npm run start:dev
```

### Environment Variables

Create a `.env` file in the root directory with the following variables:

```env
# Application
PORT=3001
NODE_ENV=development

# Database (for local development, Docker uses port 5433)
DB_HOST=localhost
DB_PORT=5433
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_NAME=express_nest_parity

# JWT
JWT_SECRET=your-super-secret-jwt-key
JWT_EXPIRES_IN=1d

# CORS
CORS_ORIGIN=*
CORS_CREDENTIALS=true

# Rate Limiting
RATE_LIMIT_MAX=100
```

## Running the Application

### Development

```bash
# Start in development mode with hot reload
make dev

# Or directly with npm
npm run start:dev
```

### Production

```bash
# Build the application
make build

# Start the built application
make start

# Or combine both
npm run start:prod
```

## API Documentation

- **REST API**: Available at `http://localhost:3001/api-docs` (Swagger UI)
- **GraphQL**: Available at `http://localhost:3001/graphql` (GraphQL Playground)
- **gRPC**: Available at `localhost:50051` (use grpcurl or BloomRPC for testing)
- **WebSocket**: Available at `ws://localhost:3001` (Socket.io)

## Available Commands

### Using Makefile

```bash
make install       # Install dependencies
make dev           # Start development server (port 3001, DB in Docker)
make build         # Build the application
make start         # Start the built application
make test          # Run tests
make test-watch    # Run tests in watch mode
make test-cov      # Run tests with coverage
make lint          # Lint the code
make lint-fix      # Fix linting issues
make migrate       # Run database migrations
make migrate-gen   # Generate a new migration
make seed          # Seed the database
make docker-up     # Start all services in Docker (app + database)
make docker-down   # Stop Docker services
make docker-up-db  # Start only database in Docker (used by 'make dev')
make kill-port     # Kill process on port 3001
make clean         # Clean build artifacts
make format        # Format code with Prettier
make docs          # Generate API documentation
make help          # Show all available commands
```

### Using npm

```bash
npm run start:dev   # Development mode
npm run start:prod  # Production mode
npm run build       # Build application
npm run test        # Run tests
npm run test:watch  # Run tests in watch mode
npm run test:cov    # Run tests with coverage
npm run lint        # Lint code
npm run migration:run  # Run migrations
npm run seed        # Seed database
```

## Database Migrations

### Run Migrations

```bash
make migrate
# or
npm run migration:run
```

### Generate New Migration

```bash
make migrate:gen
# or
npm run migration:generate
```

## Testing

### Run All Tests

```bash
make test
# or
npm run test
```

### Run Tests with Coverage

```bash
make test:cov
# or
npm run test:cov
```

### Run Tests in Watch Mode

```bash
make test:watch
# or
npm run test:watch
```

## Docker Deployment

### Build and Run

```bash
# Build and start all services
make docker-up
# or
docker-compose up -d
```

### Stop Services

```bash
make docker-down
# or
docker-compose down
```

## Architecture Overview

### Modules System

The application uses a modular architecture similar to NestJS:

```typescript
@Module({
  imports: [DatabaseModule],
  providers: [StudentService],
  controllers: [StudentController],
})
export class StudentModule {}
```

### Dependency Injection

Services are registered and injected automatically:

```typescript
@Injectable()
export class StudentService {
  constructor(@Inject('DATA_SOURCE') private dataSource: any) {}
}
```

### Controllers

REST endpoints are defined with decorators:

```typescript
@Controller('/students')
export class StudentController {
  @Get('/')
  async findAll(): Promise<Student[]> {
    return await this.studentService.findAll();
  }
}
```

### Interceptors, Guards, Pipes, and Filters

The system fully supports all NestJS-like cross-cutting concerns with decorator-based application:

- **Interceptors**: For request/response transformation - use `@UseInterceptors()` decorator
- **Guards**: For authentication and authorization - use `@UseGuards()` decorator
- **Pipes**: For input validation and transformation - use `@UsePipes()` decorator
- **Filters**: For exception handling - global exception filter automatically applied

Example usage:

```typescript
@Controller('/students')
@UseGuards(JwtAuthGuard) // Applied to all routes
export class StudentController {
  @Get('/')
  @UsePipes(ValidationPipe) // Applied to this route only
  async findAll(): Promise<Student[]> {
    return await this.studentService.findAll();
  }

  @Post('/')
  @UseGuards(JwtAuthGuard, PermissionsGuard) // Multiple guards
  @UsePipes(ValidationPipe)
  async create(@Body() createDto: CreateStudentDto): Promise<Student> {
    return await this.studentService.create(createDto);
  }
}
```

## API Protocols

### REST API

Standard REST endpoints with full CRUD operations:

- `GET /students` - Get all students
- `GET /students/:id` - Get a student
- `POST /students` - Create a student
- `PUT /students/:id` - Update a student
- `DELETE /students/:id` - Delete a student

### GraphQL

Full GraphQL API with queries and mutations:

```graphql
query GetStudents {
  students {
    id
    firstName
    lastName
    email
  }
}

mutation CreateStudent($input: CreateStudentInput!) {
  createStudent(input: $input) {
    id
    firstName
    lastName
    email
  }
}
```

### gRPC

Protocol buffers-based gRPC service:

```protobuf
service StudentService {
  rpc GetStudents (GetStudentsRequest) returns (GetStudentsResponse);
  rpc CreateStudent (CreateStudentRequest) returns (CreateStudentResponse);
}
```

### WebSocket

Real-time communication with Socket.io:

```javascript
// Client-side
socket.emit('get-students');
socket.on('students-list', students => {
  console.log(students);
});
```

## Logging

The application uses Winston for structured logging with request context correlation:

```typescript
const logger = new LoggerService('StudentService');
logger.log('Processing student creation request');
```

Logs include request IDs for easy correlation across the entire request lifecycle.

## Error Handling

Global exception handling filters catch and format errors consistently across all protocols:

```typescript
@Catch(Error)
export class ExceptionFilter {
  catch(exception: any, host: any) {
    // Handle and format errors
  }
}
```

## Development Notes

### Development Server Configuration

- **Development Mode**: Runs on port `3001` (configurable via `PORT` env var)
- **Database**: Runs in Docker on port `5433` when using `make dev`
- **Hot Reload**: Automatic code reloading with `ts-node-dev`

### Module System

The module system automatically loads modules and their dependencies:

```typescript
@Module({
  imports: [DatabaseModule, AuthModule],
  providers: [StudentService],
  controllers: [StudentController],
  exports: [StudentService], // Export for use in other modules
})
export class StudentModule {}
```

Modules are automatically discovered and loaded by the application bootstrap process.

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Run tests (`make test`)
5. Commit your changes (`git commit -m 'Add amazing feature'`)
6. Push to the branch (`git push origin feature/amazing-feature`)
7. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- Inspired by the NestJS framework architecture
- Built with Express.js, TypeScript, and various open-source libraries
- Designed for educational and production use

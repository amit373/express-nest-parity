# Multi-stage build
# Stage 1: Build
FROM node:18-alpine AS builder

WORKDIR /app

# Copy package files
COPY package*.json ./

# Install all dependencies
RUN npm config set legacy-peer-deps true && npm install

# Install typescript globally for the build
RUN npm install -g typescript

# Copy source code
COPY src ./src
COPY tsconfig.json ./

# Build the application
RUN npm run build

# Stage 2: Runtime
FROM node:18-alpine

WORKDIR /app

# Copy package files and built application
COPY package*.json ./
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/tsconfig.json ./tsconfig.json
# Install only production dependencies in final stage
RUN npm config set legacy-peer-deps true && npm install --only=production

# Install tsconfig-paths for alias resolution
RUN npm install tsconfig-paths

# Create non-root user
RUN addgroup -g 1001 -S nodejs &&\
    adduser -S express-nest -u 1001

# Change ownership of the working directory
RUN chown -R express-nest:nodejs /app
USER express-nest

# Expose port
EXPOSE 3000

# Health check
HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget --quiet --tries=1 --spider http://localhost:3000/health || exit 1

# Copy register-paths script
COPY register-paths.js ./register-paths.js

# Start the application
CMD ["node", "-r", "./register-paths.js", "dist/main.js"]

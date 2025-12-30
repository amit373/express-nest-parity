import express, { Request, Response, NextFunction, Application } from 'express';
import { createServer } from 'http';
import { SwaggerDocument } from '@common/swagger';
import { ExceptionFilter } from '@common/filters';
import { LoggerService } from '@common/logger';
import { setupMiddleware } from '@common/middleware';
import { registerControllerRoutes } from '@common/routing';
import { initializeDatabase } from '@database/provider';
import { ModuleLoader } from './module-loader';
import { container, Token } from '@common/di';
import { AppModule } from '@app-module';
import { CONTROLLER_METADATA_KEY } from '@common/decorators';
import { setupGraphQL } from './graphql-setup';
import { setupGrpc, startGrpcServer } from './grpc-setup';
import { setupWebSocket } from './websocket-setup';

const logger = new LoggerService('Application');
const exceptionFilter = new ExceptionFilter();

/**
 * Sets up application routes
 *
 * @param {Application} app - Express application instance
 * @returns {Promise<void>}
 */
export const setupRoutes = async (app: Application): Promise<void> => {
  app.get('/', (_: Request, res: Response) => {
    res.json({ message: 'Express Nest Parity API', version: '1.0.0' });
  });

  await initializeDatabase();
  logger.log('Database connected successfully');
};

/**
 * Sets up Swagger documentation
 *
 * @param {Application} app - Express application instance
 * @param {Token<unknown>[]} [controllers=[]] - Array of controller classes
 * @returns {void}
 */
export const setupSwagger = (app: Application, controllers: Token<unknown>[] = []): void => {
  const swaggerDocument = new SwaggerDocument({
    title: 'Express Nest Parity API',
    description: 'A NestJS-like backend system built with pure Express.js + TypeScript',
    version: '1.0.0',
  });

  swaggerDocument.setupSwagger(app, controllers);

  logger.log('Swagger documentation available at /api-docs');
};

/**
 * Sets up global error handling middleware
 *
 * @param {Application} app - Express application instance
 * @returns {void}
 */
export const setupErrorHandling = (app: Application): void => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  app.use((err: unknown, req: Request, res: Response, _: NextFunction) => {
    exceptionFilter.catch(err, {
      switchToHttp: () => ({
        getRequest: () => req,
        getResponse: () => res,
      }),
    });
  });
};

/**
 * Creates and configures the Express application
 * Initializes all modules, routes, and communication layers
 *
 * @returns {Promise<Application>} Configured Express application
 * @throws {Error} If initialization fails
 */
export const createApp = async (): Promise<Application> => {
  const app = express();
  const httpServer = createServer(app);

  setupMiddleware(app);

  // Initialize database first
  await initializeDatabase();
  logger.log('Database connected successfully');

  // Load modules using ModuleLoader
  const moduleLoader = new ModuleLoader(container);
  await moduleLoader.loadModule(AppModule);

  // Register all loaded controllers
  const controllers = moduleLoader.getControllers();
  for (const controller of controllers) {
    const controllerMetadata = Reflect.getMetadata(CONTROLLER_METADATA_KEY, controller);
    const controllerPath =
      controllerMetadata?.path || `/${controller.name.replace('Controller', '').toLowerCase()}`;
    registerControllerRoutes(app, controller, controllerPath);
  }

  // Setup Swagger with all loaded controllers
  setupSwagger(app, controllers);

  // Setup GraphQL
  await setupGraphQL(app);

  // Setup WebSocket
  setupWebSocket(httpServer);

  // Setup gRPC
  startGrpcServer(setupGrpc());

  setupErrorHandling(app);

  return app;
};

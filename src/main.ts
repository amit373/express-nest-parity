import { LoggerService } from '@common/logger';
import { createApp } from '@common/app';
import { container } from '@common/di';
import { ConfigService } from '@config/config.service';

/**
 * Application bootstrap function
 * Initializes the application and starts the HTTP server
 */
async function bootstrap(): Promise<void> {
  const logger = new LoggerService('Application');

  try {
    const app = await createApp();
    const configService = container.resolve<ConfigService>(ConfigService);
    const port = configService.getPort();

    const server = app.listen(port, () => {
      logger.log(`Server running on port ${port}`);
    });

    server.on('error', (error: Error & { code?: string }) => {
      if (error.code === 'EADDRINUSE') {
        logger.error(
          `Port ${port} is already in use. Please run 'make kill-port' or kill the process manually.`
        );
        logger.error(`To find the process: lsof -ti:${port}`);
      } else {
        const errorMessage = error instanceof Error ? error.stack : String(error);
        logger.error('Server error:', errorMessage);
      }
      process.exit(1);
    });
  } catch (error: unknown) {
    const errorMessage = error instanceof Error ? error.stack : String(error);
    logger.error('Failed to start the application', errorMessage);
    process.exit(1);
  }
}

// Setup global error handlers
const logger = new LoggerService('Application');

/**
 * Handles uncaught exceptions
 * Logs the error and exits the process gracefully
 */
process.on('uncaughtException', (error: Error) => {
  logger.error('Uncaught Exception:', error.stack);
  // Give time for logging to complete
  setTimeout(() => {
    process.exit(1);
  }, 1000);
});

/**
 * Handles unhandled promise rejections
 * Logs the error and exits the process gracefully
 */
process.on('unhandledRejection', (reason: unknown) => {
  const errorMessage = reason instanceof Error ? reason.stack : String(reason);
  logger.error('Unhandled Rejection:', errorMessage);
  // Give time for logging to complete
  setTimeout(() => {
    process.exit(1);
  }, 1000);
});

void bootstrap();

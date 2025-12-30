import { Injectable } from '@common/decorators';
import { LoggerService } from '@common/logger';
import { StandardResponse } from '@common/interfaces/response.interface';
import { HttpException } from '@common/exceptions';
import { HttpStatus } from '@common/enums/http-status.enum';
import { ConfigService } from '@config/config.service';
import { container } from '@common/di';
import type { Request, Response } from 'express';

/**
 * Global exception filter
 * Handles all exceptions and formats error responses
 */
@Injectable()
export class ExceptionFilter {
  private readonly logger = new LoggerService('ExceptionFilter');
  private configService: ConfigService | null = null;

  /**
   * Creates a new ExceptionFilter instance
   */
  constructor() {
    try {
      this.configService = container.resolve<ConfigService>(ConfigService);
    } catch {
      // ConfigService not available yet
    }
  }

  /**
   * Checks if the application is in development mode
   *
   * @returns {boolean} True if in development mode
   * @private
   */
  private isDevelopment(): boolean {
    try {
      return this.configService?.isDevelopment() ?? false;
    } catch {
      return false;
    }
  }

  /**
   * Catches and handles exceptions
   * Formats error responses and logs exceptions
   *
   * @param {unknown} exception - Exception to handle
   * @param {{ switchToHttp: () => { getRequest: () => Request; getResponse: () => Response } }} context - Execution context with request/response
   * @returns {void}
   */
  catch(
    exception: unknown,
    context: {
      switchToHttp: () => {
        getRequest: () => Request;
        getResponse: () => Response;
      };
    }
  ): void {
    const response = context.switchToHttp().getResponse();
    const request = context.switchToHttp().getRequest();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message: string | object = 'Internal Server Error';
    let error: string | undefined = undefined;

    // Handle HttpException and its subclasses
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const responseObj = exceptionResponse as { message?: string | object; error?: string };
        message = responseObj.message || exceptionResponse;
        error = responseObj.error;
      }
    } else if (exception instanceof Error) {
      message = exception.message;
      error = exception.name;
    }

    const exceptionStack = exception instanceof Error ? exception.stack : undefined;
    this.logger.error(
      `${request.method} ${request.url} - Status: ${status} - Error: ${message}`,
      exceptionStack,
      'ExceptionFilter'
    );

    const isDevelopment = this.isDevelopment();
    const errorResponse: StandardResponse = {
      success: false,
      statusCode: status,
      message: typeof message === 'string' ? message : JSON.stringify(message),
      ...(error && { error }),
      ...(isDevelopment && {
        data: {
          stack: exceptionStack,
          path: request.url,
          timestamp: new Date().toISOString(),
          ...(typeof message === 'object' && { details: message }),
        },
      }),
    };

    response.status(status).json(errorResponse);
  }
}

import { createLogger, format, Logger, transports } from 'winston';
import { nestLike } from './nest-like-formatter';
import { requestContextManager } from './request-context';
import { ConfigService } from '@config/config.service';
import { container } from '@common/di';
import { LOG_FILE_PATH, LOG_FILE_LEVEL } from '@common/constants/app.constants';

const { combine, timestamp, label, printf } = format;

/**
 * Logger service for application-wide logging
 * Uses Winston with console and file transports
 */
export class LoggerService {
  private readonly logger: Logger;
  private readonly context: string;

  /**
   * Creates a new LoggerService instance
   *
   * @param {string} [context='App'] - Context name for log messages
   */
  constructor(context?: string) {
    this.context = context || 'App';

    // Get config service if available (may not be available during early initialization)
    let logLevel = 'debug';
    let noColor = false;

    try {
      const configService = container.resolve<ConfigService>(ConfigService);
      const loggingConfig = configService.getLoggingConfig();
      logLevel = loggingConfig.level;
      noColor = loggingConfig.noColor;
    } catch {
      // ConfigService not available yet, use defaults
    }

    this.logger = createLogger({
      level: logLevel,
      transports: [
        // Console transport with nest-winston-like formatter (with timestamp to match NestJS)
        new transports.Console({
          format: combine(
            timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
            nestLike(this.context, {
              colors: !noColor,
              prettyPrint: true,
              processId: true,
              appName: true,
            })
          ),
        }),
        // File transport - daily rotation (no colors in file)
        new transports.File({
          filename: LOG_FILE_PATH,
          level: LOG_FILE_LEVEL,
          format: combine(
            label({ label: this.context }),
            timestamp({ format: 'YYYY-MM-DD HH:mm:ss.SSS' }),
            printf((info: any) => {
              const reqId = requestContextManager.get('requestId');
              // eslint-disable-next-line no-control-regex
              const level = String(info.level)
                .replace(/\x1b\[[0-9;]*m/g, '')
                .toUpperCase();
              const reqIdPart = reqId ? `[ReqId:${reqId}] ` : '';
              return `${info.timestamp} [${info.label}] ${level}: ${reqIdPart}${info.message}`;
            })
          ),
        }),
      ],
    });
  }

  /**
   * Logs an info level message
   *
   * @param {string} message - Log message
   * @param {string} [context] - Optional context identifier
   */
  log(message: string, context?: string): void {
    this.logger.info(message, { contextId: context });
  }

  /**
   * Logs an error level message
   *
   * @param {string} message - Error message
   * @param {string} [trace] - Optional stack trace
   * @param {string} [context] - Optional context identifier
   */
  error(message: string, trace?: string, context?: string): void {
    this.logger.error(message, { trace, contextId: context });
  }

  /**
   * Logs a warning level message
   *
   * @param {string} message - Warning message
   * @param {string} [context] - Optional context identifier
   */
  warn(message: string, context?: string): void {
    this.logger.warn(message, { contextId: context });
  }

  /**
   * Logs a debug level message
   *
   * @param {string} message - Debug message
   * @param {string} [context] - Optional context identifier
   */
  debug(message: string, context?: string): void {
    this.logger.debug(message, { contextId: context });
  }

  /**
   * Logs a verbose level message
   *
   * @param {string} message - Verbose message
   * @param {string} [context] - Optional context identifier
   */
  verbose(message: string, context?: string): void {
    this.logger.verbose(message, { contextId: context });
  }

  /**
   * Logs an HTTP level message
   *
   * @param {string} message - HTTP message
   * @param {string} [context] - Optional context identifier
   */
  http(message: string, context?: string): void {
    this.logger.http(message, { contextId: context });
  }
}

import { Injectable } from '@common/decorators';
import { configuration, Config } from './configuration';

/**
 * Configuration service for accessing application configuration
 * All environment variables must be accessed through this service
 */
@Injectable()
export class ConfigService {
  private readonly config: Config;

  /**
   * Creates a new ConfigService instance
   * Loads configuration from environment variables
   */
  constructor() {
    this.config = configuration();
  }

  /**
   * Gets a configuration value by key
   * Supports nested keys using dot notation (e.g., 'database.host')
   *
   * @param {string} key - Configuration key (supports dot notation for nested keys)
   * @returns {T} Configuration value
   * @example
   * configService.get('port')
   * configService.get('database.host')
   */
  get<T = unknown>(key: string): T {
    if (key.includes('.')) {
      const keys = key.split('.');
      let value: unknown = this.config;
      for (const k of keys) {
        if (value && typeof value === 'object' && k in value) {
          value = (value as Record<string, unknown>)[k];
        } else {
          value = undefined;
        }
        if (value === undefined) {
          break;
        }
      }
      return value as T;
    }
    return this.config[key as keyof Config] as T;
  }

  /**
   * Gets the database configuration
   *
   * @returns {Config['database']} Database configuration object
   */
  getDatabaseConfig(): Config['database'] {
    return this.config.database;
  }

  /**
   * Gets the JWT configuration
   *
   * @returns {Config['jwt']} JWT configuration object
   */
  getJwtConfig(): Config['jwt'] {
    return this.config.jwt;
  }

  /**
   * Gets the bcrypt configuration
   *
   * @returns {Config['bcrypt']} Bcrypt configuration object
   */
  getBcryptConfig(): Config['bcrypt'] {
    return this.config.bcrypt;
  }

  /**
   * Gets the CORS configuration
   *
   * @returns {Config['cors']} CORS configuration object
   */
  getCorsConfig(): Config['cors'] {
    return this.config.cors;
  }

  /**
   * Gets the rate limit configuration
   *
   * @returns {Config['rateLimit']} Rate limit configuration object
   */
  getRateLimitConfig(): Config['rateLimit'] {
    return this.config.rateLimit;
  }

  /**
   * Gets the logging configuration
   *
   * @returns {Config['logging']} Logging configuration object
   */
  getLoggingConfig(): Config['logging'] {
    return this.config.logging;
  }

  /**
   * Gets the HTTP server port
   *
   * @returns {number} Port number
   */
  getPort(): number {
    return this.config.port;
  }

  /**
   * Gets the gRPC server port
   *
   * @returns {number} gRPC port number
   */
  getGrpcPort(): number {
    return this.config.grpcPort;
  }

  /**
   * Gets the Node environment
   *
   * @returns {string} Environment name (development, production, etc.)
   */
  getNodeEnv(): string {
    return this.config.nodeEnv;
  }

  /**
   * Checks if the application is in development mode
   *
   * @returns {boolean} True if in development mode
   */
  isDevelopment(): boolean {
    return this.config.nodeEnv !== 'production';
  }

  /**
   * Checks if the application is in production mode
   *
   * @returns {boolean} True if in production mode
   */
  isProduction(): boolean {
    return this.config.nodeEnv === 'production';
  }
}

/**
 * Application-wide constants
 * All hardcoded values should be defined here
 */

/**
 * Default port for HTTP server
 */
export const DEFAULT_PORT = 3000;

/**
 * Default port for gRPC server
 */
export const DEFAULT_GRPC_PORT = 50051;

/**
 * Default database port
 */
export const DEFAULT_DB_PORT = 5432;

/**
 * Default database host
 */
export const DEFAULT_DB_HOST = 'localhost';

/**
 * Default database username
 */
export const DEFAULT_DB_USERNAME = 'postgres';

/**
 * Default database password
 */
export const DEFAULT_DB_PASSWORD = 'postgres';

/**
 * Default database name
 */
export const DEFAULT_DB_NAME = 'express_nest_parity';

/**
 * Default JWT secret (should be overridden in production)
 */
export const DEFAULT_JWT_SECRET = 'default_secret';

/**
 * Default JWT expiration time
 */
export const DEFAULT_JWT_EXPIRES_IN = '1d';

/**
 * Default bcrypt rounds
 */
export const DEFAULT_BCRYPT_ROUNDS = 10;

/**
 * Default log level
 */
export const DEFAULT_LOG_LEVEL = 'debug';

/**
 * Default rate limit window in milliseconds (15 minutes)
 */
export const DEFAULT_RATE_LIMIT_WINDOW_MS = 15 * 60 * 1000;

/**
 * Default rate limit max requests per window
 */
export const DEFAULT_RATE_LIMIT_MAX = 100;

/**
 * Default CORS origin
 */
export const DEFAULT_CORS_ORIGIN = '*';

/**
 * Default CORS credentials
 */
export const DEFAULT_CORS_CREDENTIALS = false;

/**
 * Log file path
 */
export const LOG_FILE_PATH = 'logs/application.log';

/**
 * Log file level
 */
export const LOG_FILE_LEVEL = 'info';

/**
 * Application version
 */
export const APP_VERSION = '1.0.0';

/**
 * Application name
 */
export const APP_NAME = 'Express Nest Parity API';

/**
 * Swagger base path
 */
export const SWAGGER_BASE_PATH = '/api-docs';

/**
 * API spec path
 */
export const API_SPEC_PATH = '/api-spec';

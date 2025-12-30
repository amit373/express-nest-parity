import {
  DEFAULT_PORT,
  DEFAULT_GRPC_PORT,
  DEFAULT_DB_PORT,
  DEFAULT_DB_HOST,
  DEFAULT_DB_USERNAME,
  DEFAULT_DB_PASSWORD,
  DEFAULT_DB_NAME,
  DEFAULT_JWT_SECRET,
  DEFAULT_JWT_EXPIRES_IN,
  DEFAULT_BCRYPT_ROUNDS,
  DEFAULT_LOG_LEVEL,
  DEFAULT_RATE_LIMIT_WINDOW_MS,
  DEFAULT_RATE_LIMIT_MAX,
  DEFAULT_CORS_ORIGIN,
  DEFAULT_CORS_CREDENTIALS,
} from '@common/constants/app.constants';

/**
 * Application configuration interface
 */
export interface Config {
  port: number;
  grpcPort: number;
  nodeEnv: string;
  database: {
    host: string;
    port: number;
    username: string;
    password: string;
    name: string;
  };
  jwt: {
    secret: string;
    expiresIn: string;
  };
  bcrypt: {
    rounds: number;
  };
  cors: {
    origin: string | string[];
    credentials: boolean;
  };
  rateLimit: {
    windowMs: number;
    max: number;
  };
  logging: {
    level: string;
    noColor: boolean;
  };
}

/**
 * Loads configuration from environment variables with defaults
 * All environment variables must be accessed here, not in business logic
 *
 * @returns {Config} Complete application configuration
 */
export const configuration = (): Config => ({
  port: Number.parseInt(process.env.PORT || String(DEFAULT_PORT), 10),
  grpcPort: Number.parseInt(process.env.GRPC_PORT || String(DEFAULT_GRPC_PORT), 10),
  nodeEnv: process.env.NODE_ENV || 'development',
  database: {
    host: process.env.DB_HOST || DEFAULT_DB_HOST,
    port: Number.parseInt(process.env.DB_PORT || String(DEFAULT_DB_PORT), 10),
    username: process.env.DB_USERNAME || DEFAULT_DB_USERNAME,
    password: process.env.DB_PASSWORD || DEFAULT_DB_PASSWORD,
    name: process.env.DB_NAME || DEFAULT_DB_NAME,
  },
  jwt: {
    secret: process.env.JWT_SECRET || DEFAULT_JWT_SECRET,
    expiresIn: process.env.JWT_EXPIRES_IN || DEFAULT_JWT_EXPIRES_IN,
  },
  bcrypt: {
    rounds: Number.parseInt(process.env.BCRYPT_ROUNDS || String(DEFAULT_BCRYPT_ROUNDS), 10),
  },
  cors: {
    origin: process.env.CORS_ORIGIN || DEFAULT_CORS_ORIGIN,
    credentials: process.env.CORS_CREDENTIALS === 'true' || DEFAULT_CORS_CREDENTIALS,
  },
  rateLimit: {
    windowMs: DEFAULT_RATE_LIMIT_WINDOW_MS,
    max: Number.parseInt(process.env.RATE_LIMIT_MAX || String(DEFAULT_RATE_LIMIT_MAX), 10),
  },
  logging: {
    level: process.env.LOG_LEVEL || DEFAULT_LOG_LEVEL,
    noColor: process.env.NO_COLOR !== undefined,
  },
});

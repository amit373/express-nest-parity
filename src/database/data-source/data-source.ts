import { DataSource } from 'typeorm';
import { Student, Course, Enrollment, User, Role, Permission } from '@database/entities';
import { configuration } from '@config/configuration';

/**
 * Creates and configures the TypeORM DataSource
 * Uses configuration from environment variables via configuration() function
 */
const config = configuration();
const isDevelopment = config.nodeEnv !== 'production';

/**
 * TypeORM DataSource instance
 * Configured from environment variables via configuration.ts
 */
export const AppDataSource = new DataSource({
  type: 'postgres',
  host: config.database.host,
  port: config.database.port,
  username: config.database.username,
  password: config.database.password,
  database: config.database.name,
  synchronize: isDevelopment,
  logging: isDevelopment,
  entities: [Student, Course, Enrollment, User, Role, Permission],
  migrations: [`${__dirname}/migrations/*{.ts,.js}`],
  subscribers: [],
});

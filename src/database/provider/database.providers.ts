import { container } from '@common/di';
import { AppDataSource } from '@database/data-source';

// Create a token for the data source
export const DATA_SOURCE = 'DATA_SOURCE';

// Initialize the data source first
let dataSourceInitialized = false;

// Register the data source as a provider
container.register({
  provide: DATA_SOURCE,
  useFactory: () => {
    if (!dataSourceInitialized) {
      throw new Error(
        'DataSource not initialized. Please initialize the database before using it.'
      );
    }
    return AppDataSource;
  },
  singleton: true,
});

// Export a function to initialize the data source
export async function initializeDatabase() {
  if (!AppDataSource.isInitialized) {
    await AppDataSource.initialize();
  }
  dataSourceInitialized = true;
}

export const DATABASE_PROVIDERS = [DATA_SOURCE];

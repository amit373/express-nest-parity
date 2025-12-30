import { LoggerService } from '@common/logger';

describe('LoggerService', () => {
  let logger: LoggerService;

  beforeEach(() => {
    logger = new LoggerService('Test');
  });

  it('should be defined', () => {
    expect(logger).toBeDefined();
  });

  it('should have log method', () => {
    expect(typeof logger.log).toBe('function');
  });

  it('should have error method', () => {
    expect(typeof logger.error).toBe('function');
  });

  it('should have warn method', () => {
    expect(typeof logger.warn).toBe('function');
  });

  it('should have debug method', () => {
    expect(typeof logger.debug).toBe('function');
  });

  it('should have verbose method', () => {
    expect(typeof logger.verbose).toBe('function');
  });
});

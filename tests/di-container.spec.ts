import { container, DIContainer, Provider } from '@common/di/di-container';

describe('DIContainer', () => {
  let diContainer: DIContainer;

  beforeEach(() => {
    diContainer = new DIContainer();
  });

  it('should be defined', () => {
    expect(diContainer).toBeDefined();
  });

  it('should register and resolve a provider', () => {
    class TestService {
      getValue(): string {
        return 'test';
      }
    }

    const provider: Provider<TestService> = {
      provide: TestService,
      useClass: TestService,
    };

    diContainer.register(provider);
    const instance = diContainer.resolve(TestService);

    expect(instance).toBeInstanceOf(TestService);
    expect(instance.getValue()).toBe('test');
  });

  it('should resolve singleton instances', () => {
    class TestService {}

    const provider: Provider<TestService> = {
      provide: TestService,
      useClass: TestService,
      singleton: true,
    };

    diContainer.register(provider);
    const instance1 = diContainer.resolve(TestService);
    const instance2 = diContainer.resolve(TestService);

    expect(instance1).toBe(instance2);
  });
});

import 'reflect-metadata';

export const INJECT_TOKEN_METADATA_KEY = Symbol('inject_token');

export type Token<T = any> = new (...args: any[]) => T;

export interface Provider<T = any> {
  provide: Token<T> | string;
  useClass?: Token<T>;
  useValue?: T;
  useFactory?: (...args: any[]) => T;
  inject?: (Token<any> | string)[];
  singleton?: boolean;
}

export class DIContainer {
  private readonly providers = new Map<Token<any> | string, Provider<any>>();
  private readonly singletonInstances = new Map<Token<any> | string, any>();

  public register<T>(provider: Provider<T>): void {
    this.providers.set(provider.provide, provider);
  }

  public resolve<T>(token: Token<T> | string): T {
    const provider = this.providers.get(token);

    if (!provider) {
      // If no provider is registered and token is a class, try to instantiate directly
      if (typeof token === 'string') {
        throw new TypeError(`No provider found for token: ${token}`);
      } else {
        // Special case: Don't try to instantiate DataSource directly - it requires options
        if (token.name === 'DataSource') {
          throw new Error(`No provider found for DataSource. Use DATA_SOURCE token instead.`);
        }
        return this.instantiateClass(token);
      }
    }

    // Check if it's a singleton and already instantiated
    if (provider.singleton && this.singletonInstances.has(token)) {
      return this.singletonInstances.get(token);
    }

    let instance: T;

    if (provider.useValue !== undefined) {
      instance = provider.useValue;
    } else if (provider.useFactory) {
      const injections = provider.inject?.map(injectToken => this.resolve(injectToken)) || [];
      instance = provider.useFactory(...injections);
    } else if (provider.useClass) {
      instance = this.instantiateClass(provider.useClass);
    } else {
      // This case should only happen if token is a class
      if (typeof token === 'string') {
        throw new TypeError(`Cannot instantiate token: ${token}`);
      }
      instance = this.instantiateClass(token);
    }

    // Store singleton instance
    if (provider.singleton) {
      this.singletonInstances.set(token, instance);
    }

    return instance;
  }

  private instantiateClass<T>(target: Token<T>): T {
    const tokens = this.getConstructorTokens(target);
    const injections = tokens.map(token => this.resolve(token));
    return new target(...injections);
  }

  private getConstructorTokens(target: Token): (Token | string)[] {
    const paramTypes = Reflect.getMetadata('design:paramtypes', target) || [];
    const injectTokens: Map<number, Token | string> =
      Reflect.getMetadata(INJECT_TOKEN_METADATA_KEY, target) || new Map();

    // Map parameter indices to their injection tokens
    return paramTypes.map((paramType: Token, index: number) => {
      // If a custom injection token is specified for this parameter, use it
      if (injectTokens.has(index)) {
        return injectTokens.get(index)!;
      }
      // Otherwise, use the parameter type
      return paramType;
    });
  }

  public clear(): void {
    this.providers.clear();
    this.singletonInstances.clear();
  }
}

// Global container instance
export const container = new DIContainer();

// Decorator for injecting dependencies
export function Inject(token: Token<any> | string): ParameterDecorator {
  return function (target: any, propertyKey: string | symbol | undefined, parameterIndex: number) {
    // For constructor parameters, propertyKey is undefined, and target is the class itself (not the prototype)
    // For method parameters, target is the prototype and we need target.constructor
    const constructor = propertyKey === undefined ? target : target.constructor;

    // Store the injection token for the parameter
    const existingTokens: Map<number, Token<any> | string> =
      Reflect.getMetadata(INJECT_TOKEN_METADATA_KEY, constructor) || new Map();

    existingTokens.set(parameterIndex, token);
    Reflect.defineMetadata(INJECT_TOKEN_METADATA_KEY, existingTokens, constructor);
  };
}

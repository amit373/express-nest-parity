import { AsyncLocalStorage } from 'async_hooks';

export interface RequestContext {
  requestId?: string;
  protocol?: string;
  userId?: string;
  ip?: string;
  userAgent?: string;
  url?: string;
  method?: string;
  timestamp?: Date;
}

class RequestContextManager {
  private readonly storage = new AsyncLocalStorage<Map<string, any>>();

  run<T>(context: RequestContext, callback: () => T): T {
    const store = new Map();
    Object.entries(context).forEach(([key, value]) => {
      store.set(key, value);
    });
    return this.storage.run(store, callback);
  }

  get<T = any>(key: string): T | undefined {
    const store = this.storage.getStore();
    return store?.get(key);
  }

  set(key: string, value: any): void {
    const store = this.storage.getStore();
    store?.set(key, value);
  }

  getAll(): RequestContext | undefined {
    const store = this.storage.getStore();
    if (!store) return undefined;

    const context: RequestContext = {};
    for (const [key, value] of store.entries()) {
      (context as any)[key] = value;
    }
    return context;
  }
}

export const requestContextManager = new RequestContextManager();

// Export a helper function to access request context
export const getRequestId = (): string | undefined => {
  return requestContextManager.get('requestId');
};

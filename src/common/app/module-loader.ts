import { DIContainer } from '@common/di/di-container';
import { Provider, Token } from '@common/di';
import { MODULE_METADATA_KEY } from '@common/decorators';

export interface ModuleMetadata {
  providers?: Token<unknown>[];
  controllers?: Token<unknown>[];
  imports?: Token<unknown>[];
  exports?: Token<unknown>[];
}

export class ModuleLoader {
  private readonly registeredModules = new Set<Token<unknown>>();
  private readonly registeredControllers = new Set<Token<unknown>>();
  private readonly moduleExports = new Map<Token<unknown>, Set<Token<unknown>>>();

  constructor(private readonly container: DIContainer) {}

  async loadModule(moduleClass: Token<unknown>): Promise<void> {
    if (this.registeredModules.has(moduleClass)) {
      return; // Already loaded
    }

    const metadata: ModuleMetadata = Reflect.getMetadata(MODULE_METADATA_KEY, moduleClass);
    if (!metadata) {
      throw new Error(`${moduleClass.name} is not a valid module`);
    }

    // Load imported modules first
    if (metadata.imports) {
      for (const importedModule of metadata.imports) {
        await this.loadModule(importedModule);
      }
    }

    // Register providers
    if (metadata.providers) {
      for (const provider of metadata.providers) {
        this.registerProvider(provider);
      }
    }

    // Register and initialize controllers
    if (metadata.controllers) {
      for (const controller of metadata.controllers) {
        await this.registerController(controller);
      }
    }

    // Handle exports
    if (metadata.exports) {
      for (const exportItem of metadata.exports) {
        this.registerExport(moduleClass, exportItem);
      }
    }

    this.registeredModules.add(moduleClass);
  }

  private registerProvider(provider: Token<unknown> | Provider): void {
    if (typeof provider === 'function') {
      this.container.register({
        provide: provider,
        useClass: provider,
        singleton: true,
      });
    } else {
      this.container.register(provider);
    }
  }

  private async registerController(controllerClass: Token<unknown>): Promise<void> {
    if (this.registeredControllers.has(controllerClass)) {
      return;
    }

    // Store controller for route registration
    this.registeredControllers.add(controllerClass);
  }

  private registerExport(module: Token<unknown>, exportItem: Token<unknown>): void {
    if (!this.moduleExports.has(module)) {
      this.moduleExports.set(module, new Set());
    }
    this.moduleExports.get(module)!.add(exportItem);
  }

  getControllers(): Token<unknown>[] {
    return Array.from(this.registeredControllers);
  }

  resolve<T = unknown>(token: Token<T> | string): T {
    // Check if token is exported from any imported module
    // Only check exports for Token types, not string tokens
    if (typeof token !== 'string') {
      // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
      for (const [_, exports] of this.moduleExports) {
        if (exports.has(token)) {
          return this.container.resolve(token);
        }
      }
    }
    // Return from container directly
    return this.container.resolve(token);
  }
}

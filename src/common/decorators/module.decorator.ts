import 'reflect-metadata';

export const MODULE_METADATA_KEY = Symbol('module');

export interface ModuleMetadata {
  controllers?: Function[];
  providers?: Function[];
  imports?: Function[];
  exports?: Function[];
}

export function Module(metadata: ModuleMetadata): ClassDecorator {
  return function (constructor: Function) {
    Reflect.defineMetadata(MODULE_METADATA_KEY, metadata, constructor);
  };
}

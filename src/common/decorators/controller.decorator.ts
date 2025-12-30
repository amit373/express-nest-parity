import 'reflect-metadata';

export const CONTROLLER_METADATA_KEY = Symbol('controller');
export const ROUTES_METADATA_KEY = Symbol('routes');

export interface ControllerMetadata {
  path: string;
}

export function Controller(path: string): ClassDecorator {
  return function (constructor: Function) {
    Reflect.defineMetadata(CONTROLLER_METADATA_KEY, { path }, constructor);
    if (!Reflect.hasMetadata('routes:metadata', constructor)) {
      Reflect.defineMetadata('routes:metadata', [], constructor);
    }
  };
}

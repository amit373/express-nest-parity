import 'reflect-metadata';

export const INJECTABLE_METADATA_KEY = Symbol('injectable');

export function Injectable(): ClassDecorator {
  return function (constructor: Function) {
    Reflect.defineMetadata(INJECTABLE_METADATA_KEY, true, constructor);
  };
}

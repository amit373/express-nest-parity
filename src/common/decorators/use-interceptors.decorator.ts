import 'reflect-metadata';

export const INTERCEPTORS_METADATA_KEY = Symbol('interceptors');

export function UseInterceptors(
  ...interceptors: (Function | any)[]
): MethodDecorator & ClassDecorator {
  return function (target: any, propertyKey?: string | symbol, descriptor?: PropertyDescriptor) {
    if (propertyKey && descriptor) {
      const existing = Reflect.getMetadata(INTERCEPTORS_METADATA_KEY, descriptor.value) || [];
      Reflect.defineMetadata(
        INTERCEPTORS_METADATA_KEY,
        [...existing, ...interceptors],
        descriptor.value
      );
    } else {
      const existing = Reflect.getMetadata(INTERCEPTORS_METADATA_KEY, target) || [];
      Reflect.defineMetadata(INTERCEPTORS_METADATA_KEY, [...existing, ...interceptors], target);
    }
  };
}

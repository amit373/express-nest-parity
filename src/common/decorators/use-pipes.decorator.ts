import 'reflect-metadata';

export const PIPES_METADATA_KEY = Symbol('pipes');

export function UsePipes(...pipes: (Function | any)[]): MethodDecorator & ClassDecorator {
  return function (target: any, propertyKey?: string | symbol, descriptor?: PropertyDescriptor) {
    if (propertyKey && descriptor) {
      const existing = Reflect.getMetadata(PIPES_METADATA_KEY, descriptor.value) || [];
      Reflect.defineMetadata(PIPES_METADATA_KEY, [...existing, ...pipes], descriptor.value);
    } else {
      const existing = Reflect.getMetadata(PIPES_METADATA_KEY, target) || [];
      Reflect.defineMetadata(PIPES_METADATA_KEY, [...existing, ...pipes], target);
    }
  };
}

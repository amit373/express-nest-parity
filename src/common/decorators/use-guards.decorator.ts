import 'reflect-metadata';

export const GUARDS_METADATA_KEY = Symbol('guards');

export function UseGuards(...guards: (Function | any)[]): MethodDecorator & ClassDecorator {
  return function (target: any, propertyKey?: string | symbol, descriptor?: PropertyDescriptor) {
    if (propertyKey && descriptor) {
      // Method decorator
      const existingGuards = Reflect.getMetadata(GUARDS_METADATA_KEY, descriptor.value) || [];
      Reflect.defineMetadata(GUARDS_METADATA_KEY, [...existingGuards, ...guards], descriptor.value);
    } else {
      // Class decorator
      const existingGuards = Reflect.getMetadata(GUARDS_METADATA_KEY, target) || [];
      Reflect.defineMetadata(GUARDS_METADATA_KEY, [...existingGuards, ...guards], target);
    }
  };
}

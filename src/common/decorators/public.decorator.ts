import 'reflect-metadata';

export const PUBLIC_METADATA_KEY = Symbol('isPublic');

export const Public = () => {
  return function (target: any, propertyKey?: string | symbol, descriptor?: PropertyDescriptor) {
    const targetToSet = descriptor?.value || target;
    Reflect.defineMetadata(PUBLIC_METADATA_KEY, true, targetToSet);
  };
};

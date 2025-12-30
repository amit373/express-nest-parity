import 'reflect-metadata';

export const PERMISSIONS_METADATA_KEY = Symbol('permissions');

export const Permissions = (...permissions: string[]) => {
  return function (target: any, propertyKey?: string | symbol, descriptor?: PropertyDescriptor) {
    const targetToSet = descriptor?.value || target;
    Reflect.defineMetadata(PERMISSIONS_METADATA_KEY, permissions, targetToSet);
  };
};

import 'reflect-metadata';

export const ROLES_METADATA_KEY = Symbol('roles');

export const Roles = (...roles: string[]) => {
  return function (target: any, propertyKey?: string | symbol, descriptor?: PropertyDescriptor) {
    const targetToSet = descriptor?.value || target;
    Reflect.defineMetadata(ROLES_METADATA_KEY, roles, targetToSet);
  };
};

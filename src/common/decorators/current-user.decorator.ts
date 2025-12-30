import 'reflect-metadata';

export const CURRENT_USER_METADATA_KEY = Symbol('current_user');

export function CurrentUser(): ParameterDecorator {
  return function (
    target: object,
    propertyKey: string | symbol | undefined,
    parameterIndex: number
  ) {
    if (propertyKey === undefined) return;

    const existingParams: Map<number, string> =
      Reflect.getMetadata(CURRENT_USER_METADATA_KEY, target.constructor, propertyKey) || new Map();

    existingParams.set(parameterIndex, 'currentUser');
    Reflect.defineMetadata(
      CURRENT_USER_METADATA_KEY,
      existingParams,
      target.constructor,
      propertyKey
    );
  };
}

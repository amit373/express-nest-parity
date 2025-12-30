import 'reflect-metadata';

export enum ParamType {
  PARAM = 'param',
  QUERY = 'query',
  BODY = 'body',
  HEADERS = 'headers',
  SESSION = 'session',
}

export interface ParamMetadata {
  index: number;
  type: ParamType;
  key?: string;
}

export function createParamDecorator(type: ParamType, key?: string) {
  return function (paramKey?: string): ParameterDecorator {
    return function (
      target: any,
      propertyKey: string | symbol | undefined,
      parameterIndex: number
    ) {
      const paramMetadata: ParamMetadata = {
        index: parameterIndex,
        type,
        key: paramKey || key,
      };

      if (propertyKey === undefined) return;

      // Get existing parameters or create new array
      const existingParams: ParamMetadata[] =
        Reflect.getMetadata('params:metadata', target.constructor, propertyKey) || [];

      existingParams.push(paramMetadata);
      Reflect.defineMetadata('params:metadata', existingParams, target.constructor, propertyKey);
    };
  };
}

export const Param = createParamDecorator(ParamType.PARAM);
export const Query = createParamDecorator(ParamType.QUERY);
export const Body = createParamDecorator(ParamType.BODY);
export const Headers = createParamDecorator(ParamType.HEADERS);

import 'reflect-metadata';

export const ROUTE_METADATA_KEY = Symbol('route');
export const PARAM_METADATA_KEY = Symbol('param');

export enum RequestMethod {
  GET = 'get',
  POST = 'post',
  PUT = 'put',
  DELETE = 'delete',
  PATCH = 'patch',
  ALL = 'all',
}

export interface RouteMetadata {
  path: string;
  method: RequestMethod;
}

export function createRouteDecorator(method: RequestMethod) {
  return function (path: string = '/'): MethodDecorator {
    return function (target: object, propertyKey: string | symbol, descriptor: PropertyDescriptor) {
      const routeMetadata: RouteMetadata = {
        path,
        method,
      };

      // Store route metadata on the method
      Reflect.defineMetadata(ROUTE_METADATA_KEY, routeMetadata, descriptor.value);

      // Also add to controller's routes array
      const controllerRoutes = Reflect.getMetadata('routes:metadata', target.constructor) || [];
      controllerRoutes.push({
        methodName: propertyKey,
        metadata: routeMetadata,
      });
      Reflect.defineMetadata('routes:metadata', controllerRoutes, target.constructor);
    };
  };
}

export const Get = (path: string = '/') => createRouteDecorator(RequestMethod.GET)(path);
export const Post = (path: string = '/') => createRouteDecorator(RequestMethod.POST)(path);
export const Put = (path: string = '/') => createRouteDecorator(RequestMethod.PUT)(path);
export const Delete = (path: string = '/') => createRouteDecorator(RequestMethod.DELETE)(path);
export const Patch = (path: string = '/') => createRouteDecorator(RequestMethod.PATCH)(path);
export const All = (path: string = '/') => createRouteDecorator(RequestMethod.ALL)(path);

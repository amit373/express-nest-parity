import { Application, Handler } from 'express';
import { LoggerService } from '@common/logger';
import { container } from '@common/di';
import { wrapHandler } from './handler-wrapper';

const logger = new LoggerService('RouteRegistry');

interface RouteMetadata {
  methodName: string;
  metadata: {
    method: string;
    path: string;
  };
}

export const registerControllerRoutes = (
  app: Application,
  controller: any,
  basePath: string
): void => {
  controller = container.resolve(controller);
  const routes: RouteMetadata[] =
    Reflect.getMetadata('routes:metadata', controller.constructor) || [];
  const methodMap: Record<string, (path: string, handler: Handler) => void> = {
    get: app.get.bind(app),
    post: app.post.bind(app),
    put: app.put.bind(app),
    delete: app.delete.bind(app),
  };

  routes.forEach((route: RouteMetadata) => {
    const { methodName, metadata } = route;
    const methodHandler = controller[methodName];
    if (!methodHandler) {
      logger.warn(`Method ${methodName} not found on controller`);
      return;
    }
    const handler = methodHandler.bind(controller);
    const controllerConstructor = Object.getPrototypeOf(controller).constructor;
    const wrappedHandler = wrapHandler(
      handler,
      methodHandler,
      metadata,
      controllerConstructor,
      methodName
    );
    const register = methodMap[metadata.method];

    if (register) {
      register(basePath + metadata.path, wrappedHandler);
    } else {
      logger.warn(`Unsupported method: ${metadata.method}`);
    }
  });
};

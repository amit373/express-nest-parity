import express from 'express';
import {
  HTTP_CODE_METADATA_KEY,
  GUARDS_METADATA_KEY,
  INTERCEPTORS_METADATA_KEY,
  PIPES_METADATA_KEY,
  CURRENT_USER_METADATA_KEY,
} from '@common/decorators';
import { StandardResponse } from '@common/interfaces';
import { container } from '@common/di';
import { createExecutionContext, ExecutionContext } from '@common/execution-context';
import { ForbiddenException } from '@common/exceptions';
import { Interceptor, CallHandler } from '@common/interceptors';
import { CanActivate } from '@common/guards';
import { PipeTransform } from '@common/pipes';

interface HandlerMetadata {
  method?: string;
}

export const wrapHandler = (
  handler: (...args: unknown[]) => unknown,
  method: (...args: unknown[]) => unknown,
  metadata: HandlerMetadata,
  controllerClass: new (...args: unknown[]) => unknown,
  methodName?: string
): ((req: express.Request, res: express.Response, next: express.NextFunction) => Promise<void>) => {
  const statusCode = Reflect.getMetadata(HTTP_CODE_METADATA_KEY, method);

  return async (
    req: express.Request,
    res: express.Response,
    next: express.NextFunction
  ): Promise<void> => {
    try {
      // Execute guards
      const context = createExecutionContext([req, res, next], handler, controllerClass, 'http');

      // Get guards from method, then class
      const methodGuards = Reflect.getMetadata(GUARDS_METADATA_KEY, method) || [];
      const classGuards = Reflect.getMetadata(GUARDS_METADATA_KEY, controllerClass) || [];
      const guards = [...classGuards, ...methodGuards];

      for (const GuardClass of guards) {
        const guard = container.resolve(GuardClass) as CanActivate;
        const canActivate = await guard.canActivate(context);
        if (!canActivate) {
          throw new ForbiddenException('Access denied');
        }
      }

      // Get interceptors from method, then class
      const methodInterceptors = Reflect.getMetadata(INTERCEPTORS_METADATA_KEY, method) || [];
      const classInterceptors =
        Reflect.getMetadata(INTERCEPTORS_METADATA_KEY, controllerClass) || [];
      const interceptors = [...classInterceptors, ...methodInterceptors];

      // Resolve the controller instance
      const controller = container.resolve(controllerClass);

      // Create a call handler that executes the handler
      const callHandler: CallHandler<unknown> = {
        handle: async () => {
          // Execute pipes for parameters
          return await executeHandlerWithPipes(
            handler,
            controller,
            req,
            res,
            next,
            controllerClass,
            method,
            methodName
          );
        },
      };

      // Execute interceptors in chain
      const result = await executeInterceptors(interceptors, context, callHandler);
      if (res.headersSent) return;

      const finalStatusCode =
        statusCode || (metadata.method === 'post' ? 201 : metadata.method === 'delete' ? 204 : 200);

      res.status(finalStatusCode);

      // For 204 No Content, send empty response
      if (finalStatusCode === 204) {
        res.send();
        return;
      }

      // Format response in standard format
      const response: StandardResponse = {
        success: finalStatusCode >= 200 && finalStatusCode < 300,
        statusCode: finalStatusCode,
        message: getDefaultMessage(finalStatusCode, metadata.method || ''),
        ...(result !== undefined && result !== null && { data: result }),
      };

      res.json(response);
    } catch (error) {
      next(error);
    }
  };
};

function getDefaultMessage(statusCode: number, method: string): string {
  if (statusCode === 201) return 'Created successfully';
  if (statusCode === 200) {
    if (method === 'get') return 'Retrieved successfully';
    if (method === 'put' || method === 'patch') return 'Updated successfully';
    return 'Success';
  }
  return 'Success';
}

// Function to execute interceptors in chain
async function executeInterceptors(
  interceptors: (new (...args: unknown[]) => unknown)[],
  context: unknown,
  callHandler: CallHandler<unknown>
): Promise<unknown> {
  if (interceptors.length === 0) {
    return await callHandler.handle();
  }

  // Create interceptor chain
  const interceptorChain = async (index: number): Promise<unknown> => {
    if (index >= interceptors.length) {
      return await callHandler.handle();
    }

    const InterceptorClass = interceptors[index];
    if (!InterceptorClass) {
      return await interceptorChain(index + 1);
    }

    const interceptor = container.resolve(InterceptorClass) as Interceptor;

    return interceptor.intercept(context as ExecutionContext, {
      handle: () => interceptorChain(index + 1),
    });
  };

  return await interceptorChain(0);
}

// Function to execute handler with pipes applied to parameters
async function executeHandlerWithPipes(
  handler: (...args: unknown[]) => unknown,
  controller: unknown,
  req: express.Request,
  _: express.Response,
  __: express.NextFunction,
  controllerClass: new (...args: unknown[]) => unknown,
  methodFunction?: (...args: unknown[]) => unknown,
  methodName?: string
): Promise<unknown> {
  // Get parameter metadata - try multiple ways to find it
  interface ParamMetadata {
    index: number;
    type: string;
    key?: string;
  }
  let paramMetadata: ParamMetadata[] = [];
  if (methodName) {
    paramMetadata = Reflect.getMetadata('params:metadata', controllerClass, methodName) || [];
  }
  if (paramMetadata.length === 0) {
    paramMetadata =
      Reflect.getMetadata('params:metadata', controllerClass, methodName || handler.name) || [];
  }

  // If not found, try with the property name from the handler
  if (paramMetadata.length === 0 && !methodName) {
    const handlerPropertyName = Object.getOwnPropertyNames(controllerClass.prototype).find(name => {
      return (
        controllerClass.prototype[name] === handler ||
        controllerClass.prototype[name] === methodFunction
      );
    });
    if (handlerPropertyName) {
      paramMetadata =
        Reflect.getMetadata('params:metadata', controllerClass, handlerPropertyName) || [];
    }
  }

  // Get the parameter types - try multiple ways
  let paramTypes: (new (...args: unknown[]) => unknown)[] = [];
  if (methodName) {
    paramTypes =
      Reflect.getMetadata('design:paramtypes', controllerClass.prototype, methodName) || [];
  }
  if (paramTypes.length === 0) {
    paramTypes =
      Reflect.getMetadata(
        'design:paramtypes',
        controllerClass.prototype,
        methodName || handler.name
      ) || [];
  }

  // If not found, try with the property name
  if (paramTypes.length === 0 && !methodName) {
    const handlerPropertyName = Object.getOwnPropertyNames(controllerClass.prototype).find(name => {
      return (
        controllerClass.prototype[name] === handler ||
        controllerClass.prototype[name] === methodFunction
      );
    });
    if (handlerPropertyName) {
      paramTypes =
        Reflect.getMetadata('design:paramtypes', controllerClass.prototype, handlerPropertyName) ||
        [];
    }
  }

  // Get pipes from method, then class
  const methodPipes = Reflect.getMetadata(PIPES_METADATA_KEY, methodFunction || handler) || [];
  const classPipes = Reflect.getMetadata(PIPES_METADATA_KEY, controllerClass) || [];
  const allPipes = [...classPipes, ...methodPipes];

  // Prepare parameters
  const params: unknown[] = [];
  const paramCount =
    paramTypes.length ||
    (paramMetadata.length > 0
      ? Math.max(...paramMetadata.map((m: ParamMetadata) => m.index)) + 1
      : 0);

  for (let i = 0; i < paramCount; i++) {
    let paramValue: unknown;

    // Find matching parameter metadata
    const paramMeta = paramMetadata.find((meta: ParamMetadata) => meta.index === i);

    // Check for @CurrentUser decorator - try multiple ways
    let currentUserParams: Map<number, string> = new Map();
    if (methodName) {
      currentUserParams =
        Reflect.getMetadata(CURRENT_USER_METADATA_KEY, controllerClass, methodName) || new Map();
    }
    if (currentUserParams.size === 0) {
      currentUserParams =
        Reflect.getMetadata(
          CURRENT_USER_METADATA_KEY,
          controllerClass,
          methodName || handler.name
        ) || new Map();
    }

    if (currentUserParams.size === 0 && !methodName) {
      const handlerPropertyName = Object.getOwnPropertyNames(controllerClass.prototype).find(
        name => {
          return (
            controllerClass.prototype[name] === handler ||
            controllerClass.prototype[name] === methodFunction
          );
        }
      );
      if (handlerPropertyName) {
        currentUserParams =
          Reflect.getMetadata(CURRENT_USER_METADATA_KEY, controllerClass, handlerPropertyName) ||
          new Map();
      }
    }

    if (currentUserParams.has(i)) {
      // Extract user from request (set by JwtAuthGuard)
      paramValue = (req as express.Request & { user?: unknown }).user;
    } else if (paramMeta) {
      // Extract parameter based on type
      switch (paramMeta.type) {
        case 'param':
          paramValue = paramMeta.key ? req.params[paramMeta.key] : undefined;
          break;
        case 'query':
          paramValue = paramMeta.key ? req.query[paramMeta.key] : undefined;
          break;
        case 'body':
          // For @Body() without key, use entire req.body
          // For @Body('key'), use req.body[key] if key is provided
          if (paramMeta.key) {
            paramValue = req.body[paramMeta.key];
          } else {
            paramValue = req.body;
          }
          break;
        case 'headers':
          paramValue = paramMeta.key ? req.headers[paramMeta.key] : undefined;
          break;
        default:
          paramValue = undefined;
      }
    } else {
      // Fallback: If no metadata but it's a POST/PUT/PATCH and this is the first parameter,
      // assume it might be a body parameter (for cases where metadata wasn't captured)
      if (i === 0 && (req.method === 'POST' || req.method === 'PUT' || req.method === 'PATCH')) {
        const paramType = paramTypes[i];
        // Only use req.body if the parameter type is a class (DTO), not a primitive
        if (
          paramType &&
          typeof paramType === 'function' &&
          paramType !== String &&
          paramType !== Number &&
          paramType !== Boolean &&
          paramType !== Object &&
          paramType !== Array
        ) {
          paramValue = req.body;
        } else {
          paramValue = undefined;
        }
      } else {
        // Default to undefined if no metadata
        paramValue = undefined;
      }
    }

    // Apply pipes to this parameter
    for (const PipeClass of allPipes) {
      const pipe = container.resolve(PipeClass) as PipeTransform;
      // Create metadata object with metatype for the ValidationPipe
      const metadata = {
        metatype: paramTypes[i],
      };
      paramValue = await pipe.transform(paramValue, metadata);
    }

    params.push(paramValue);
  }

  return await handler.apply(controller, params);
}

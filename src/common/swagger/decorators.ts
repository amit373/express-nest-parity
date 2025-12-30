import 'reflect-metadata';

// Metadata keys
export const API_TAGS_METADATA_KEY = Symbol('api:tags');
export const API_OPERATION_METADATA_KEY = Symbol('api:operation');
export const API_RESPONSE_METADATA_KEY = Symbol('api:response');
export const API_PARAM_METADATA_KEY = Symbol('api:param');
export const API_BODY_METADATA_KEY = Symbol('api:body');
export const API_QUERY_METADATA_KEY = Symbol('api:query');
export const API_PROPERTY_METADATA_KEY = Symbol('api:property');

// ApiTags decorator - groups endpoints
export function ApiTags(...tags: string[]): ClassDecorator {
  return function (target: Function) {
    Reflect.defineMetadata(API_TAGS_METADATA_KEY, tags, target);
  };
}

// ApiOperation decorator - describes an endpoint
export interface ApiOperationOptions {
  summary?: string;
  description?: string;
  operationId?: string;
  deprecated?: boolean;
}

export function ApiOperation(options: ApiOperationOptions): MethodDecorator {
  return function (target: any, propertyKey: string | symbol, descriptor: PropertyDescriptor) {
    Reflect.defineMetadata(API_OPERATION_METADATA_KEY, options, descriptor.value);
  };
}

// ApiResponse decorator - describes response
export interface ApiResponseOptions {
  status: number;
  description?: string;
  type?: any;
  isArray?: boolean;
  schema?: any;
}

export function ApiResponse(options: ApiResponseOptions): MethodDecorator {
  return function (target: any, propertyKey: string | symbol, descriptor: PropertyDescriptor) {
    const existingResponses: ApiResponseOptions[] =
      Reflect.getMetadata(API_RESPONSE_METADATA_KEY, descriptor.value) || [];
    existingResponses.push(options);
    Reflect.defineMetadata(API_RESPONSE_METADATA_KEY, existingResponses, descriptor.value);
  };
}

// ApiOkResponse - shorthand for 200 response
export function ApiOkResponse(options?: {
  description?: string;
  type?: any;
  isArray?: boolean;
}): MethodDecorator {
  return ApiResponse({
    status: 200,
    description: options?.description || 'Successful response',
    type: options?.type,
    isArray: options?.isArray,
  });
}

// ApiCreatedResponse - shorthand for 201 response
export function ApiCreatedResponse(options?: {
  description?: string;
  type?: any;
}): MethodDecorator {
  return ApiResponse({
    status: 201,
    description: options?.description || 'Resource created successfully',
    type: options?.type,
  });
}

// ApiNotFoundResponse - shorthand for 404 response
export function ApiNotFoundResponse(options?: { description?: string }): MethodDecorator {
  return ApiResponse({
    status: 404,
    description: options?.description || 'Resource not found',
  });
}

// ApiBadRequestResponse - shorthand for 400 response
export function ApiBadRequestResponse(options?: { description?: string }): MethodDecorator {
  return ApiResponse({
    status: 400,
    description: options?.description || 'Bad request',
  });
}

// ApiParam decorator - describes path parameter
export interface ApiParamOptions {
  name: string;
  description?: string;
  required?: boolean;
  type?: any;
  enum?: any[];
  parameterIndex?: number;
}

export function ApiParam(options: ApiParamOptions): ParameterDecorator {
  return function (target: any, propertyKey: string | symbol | undefined, parameterIndex: number) {
    const existingParams: ApiParamOptions[] =
      Reflect.getMetadata(
        API_PARAM_METADATA_KEY,
        target.constructor || target,
        propertyKey as string
      ) || [];
    existingParams.push({ ...options, parameterIndex });
    Reflect.defineMetadata(
      API_PARAM_METADATA_KEY,
      existingParams,
      target.constructor || target,
      propertyKey as string
    );
  };
}

// ApiBody decorator - describes request body
export interface ApiBodyOptions {
  description?: string;
  type?: any;
  required?: boolean;
  isArray?: boolean;
}

export function ApiBody(options: ApiBodyOptions): ParameterDecorator {
  return function (target: any, propertyKey: string | symbol | undefined, parameterIndex: number) {
    Reflect.defineMetadata(
      API_BODY_METADATA_KEY,
      { ...options, parameterIndex },
      target.constructor || target,
      propertyKey as string
    );
  };
}

// ApiQuery decorator - describes query parameter
export interface ApiQueryOptions {
  name: string;
  description?: string;
  required?: boolean;
  type?: any;
  enum?: any[];
  parameterIndex?: number;
}

export function ApiQuery(options: ApiQueryOptions): ParameterDecorator {
  return function (target: any, propertyKey: string | symbol | undefined, parameterIndex: number) {
    const existingQueries: ApiQueryOptions[] =
      Reflect.getMetadata(
        API_QUERY_METADATA_KEY,
        target.constructor || target,
        propertyKey as string
      ) || [];
    existingQueries.push({ ...options, parameterIndex });
    Reflect.defineMetadata(
      API_QUERY_METADATA_KEY,
      existingQueries,
      target.constructor || target,
      propertyKey as string
    );
  };
}

// ApiProperty decorator - describes DTO property
export interface ApiPropertyOptions {
  description?: string;
  type?: any;
  required?: boolean;
  example?: any;
  enum?: any[];
  isArray?: boolean;
  minimum?: number;
  maximum?: number;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  format?: string;
}

export function ApiProperty(options?: ApiPropertyOptions): PropertyDecorator {
  return function (target: any, propertyKey: string | symbol) {
    const existingProperties: Map<string | symbol, ApiPropertyOptions> =
      Reflect.getMetadata(API_PROPERTY_METADATA_KEY, target.constructor) || new Map();
    existingProperties.set(propertyKey, options || {});
    Reflect.defineMetadata(API_PROPERTY_METADATA_KEY, existingProperties, target.constructor);
  };
}

// Security-related decorators
export const API_BEARER_AUTH_METADATA_KEY = Symbol('api:bearer-auth');
export const API_CONSUMES_METADATA_KEY = Symbol('api:consumes');
export const API_PRODUCES_METADATA_KEY = Symbol('api:produces');

// ApiBearerAuth decorator - adds Bearer token authentication
export function ApiBearerAuth(name: string = 'bearer'): MethodDecorator & ClassDecorator {
  return function (target: any, propertyKey?: string | symbol, descriptor?: PropertyDescriptor) {
    if (propertyKey && descriptor) {
      // Method decorator
      Reflect.defineMetadata(API_BEARER_AUTH_METADATA_KEY, name, descriptor.value);
    } else {
      // Class decorator
      Reflect.defineMetadata(API_BEARER_AUTH_METADATA_KEY, name, target);
    }
  };
}

// ApiConsumes decorator - specifies content types
export function ApiConsumes(...mimeTypes: string[]): MethodDecorator {
  return function (target: any, propertyKey: string | symbol, descriptor: PropertyDescriptor) {
    Reflect.defineMetadata(API_CONSUMES_METADATA_KEY, mimeTypes, descriptor.value);
  };
}

// ApiProduces decorator - specifies response content types
export function ApiProduces(...mimeTypes: string[]): MethodDecorator {
  return function (target: any, propertyKey: string | symbol, descriptor: PropertyDescriptor) {
    Reflect.defineMetadata(API_PRODUCES_METADATA_KEY, mimeTypes, descriptor.value);
  };
}

// Additional response decorators
export function ApiUnauthorizedResponse(options?: { description?: string }): MethodDecorator {
  return ApiResponse({
    status: 401,
    description: options?.description || 'Unauthorized',
  });
}

export function ApiForbiddenResponse(options?: { description?: string }): MethodDecorator {
  return ApiResponse({
    status: 403,
    description: options?.description || 'Forbidden',
  });
}

export function ApiConflictResponse(options?: { description?: string }): MethodDecorator {
  return ApiResponse({
    status: 409,
    description: options?.description || 'Conflict',
  });
}

export function ApiInternalServerErrorResponse(options?: {
  description?: string;
}): MethodDecorator {
  return ApiResponse({
    status: 500,
    description: options?.description || 'Internal Server Error',
  });
}

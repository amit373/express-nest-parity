import 'reflect-metadata';

export const HTTP_CODE_METADATA_KEY = Symbol('http:code');

/**
 * Set the HTTP status code for a route handler
 * Similar to @nestjs/common HttpCode decorator
 *
 * @param statusCode - HTTP status code (e.g., 200, 201, 204, 400, 404, etc.)
 * @returns MethodDecorator
 *
 * @example
 * ```typescript
 * @Post()
 * @HttpCode(201)
 * async create() {
 *   // Returns 201 Created
 * }
 * ```
 */
export function HttpCode(statusCode: number): MethodDecorator {
  return function (_: any, __: string | symbol, descriptor: PropertyDescriptor) {
    Reflect.defineMetadata(HTTP_CODE_METADATA_KEY, statusCode, descriptor.value);
  };
}

import express from 'express';
import swaggerUi from 'swagger-ui-express';
import {
  CONTROLLER_METADATA_KEY,
  RequestMethod,
  GUARDS_METADATA_KEY,
  PUBLIC_METADATA_KEY,
} from '@common/decorators';
import { ConfigService } from '@config/config.service';
import { container } from '@common/di';
import {
  API_TAGS_METADATA_KEY,
  API_OPERATION_METADATA_KEY,
  API_RESPONSE_METADATA_KEY,
  API_PARAM_METADATA_KEY,
  API_BODY_METADATA_KEY,
  API_QUERY_METADATA_KEY,
  API_PROPERTY_METADATA_KEY,
  API_BEARER_AUTH_METADATA_KEY,
  ApiResponseOptions,
  ApiParamOptions,
  ApiBodyOptions,
  ApiQueryOptions,
  ApiPropertyOptions,
} from './decorators';

export interface SwaggerOptions {
  title: string;
  description: string;
  version: string;
  basePath?: string;
}

/**
 * Swagger document generator
 * Generates OpenAPI 3.0 documentation from controller metadata
 */
export class SwaggerDocument {
  private document: any;
  private configService: ConfigService;

  /**
   * Creates a new SwaggerDocument instance
   *
   * @param {SwaggerOptions} options - Swagger configuration options
   */
  constructor(private options: SwaggerOptions) {
    try {
      this.configService = container.resolve<ConfigService>(ConfigService);
    } catch {
      // ConfigService not available yet, will use default
    }
    this.document = this.generateBaseDocument();
  }

  /**
   * Gets the server port from configuration
   *
   * @returns {number} Server port number
   * @private
   */
  private getServerPort(): number {
    try {
      return this.configService?.getPort() || 3000;
    } catch {
      return 3000;
    }
  }

  public generateDocument(controllers: any[]): any {
    const paths: any = {};

    controllers.forEach(controller => {
      const controllerMetadata = Reflect.getMetadata(CONTROLLER_METADATA_KEY, controller) as any;
      if (!controllerMetadata) return;

      const controllerPath = controllerMetadata.path;
      const controllerTags = Reflect.getMetadata(API_TAGS_METADATA_KEY, controller) || [];
      const controllerRoutes = Reflect.getMetadata('routes:metadata', controller) || [];

      controllerRoutes.forEach((route: any) => {
        const method = route.metadata.method.toLowerCase();
        const routePath = `${controllerPath}${route.metadata.path}`;
        const fullPath = this.options.basePath ? `${this.options.basePath}${routePath}` : routePath;

        if (!paths[fullPath]) {
          paths[fullPath] = {};
        }

        paths[fullPath][method] = this.generateOperation(route, controller, controllerTags);
      });
    });

    this.document.paths = paths;
    return this.document;
  }

  private generateBaseDocument(): any {
    return {
      openapi: '3.0.0',
      info: {
        title: this.options.title,
        description: this.options.description,
        version: this.options.version,
      },
      servers: [
        {
          url: `http://localhost:${this.getServerPort()}`,
          description: 'Development server',
        },
      ],
      paths: {},
      components: {
        schemas: {},
        securitySchemes: {
          bearer: {
            type: 'http',
            scheme: 'bearer',
            bearerFormat: 'JWT',
            description: 'Enter JWT token obtained from /auth/login endpoint',
          },
        },
      },
      security: [], // Global security (can be overridden per endpoint)
    };
  }

  private generateOperation(route: any, controller: any, controllerTags: string[]): any {
    const operationId = `${controller.name}_${String(route.methodName)}`;
    const method = controller.prototype[route.methodName];

    // Get operation metadata
    const operationMeta = Reflect.getMetadata(API_OPERATION_METADATA_KEY, method) || {};

    // Get response metadata
    const responseMeta: ApiResponseOptions[] =
      Reflect.getMetadata(API_RESPONSE_METADATA_KEY, method) || [];

    // Get parameter metadata
    const paramMeta: ApiParamOptions[] =
      Reflect.getMetadata(API_PARAM_METADATA_KEY, controller, String(route.methodName)) || [];

    // Get body metadata
    let bodyMeta: ApiBodyOptions = Reflect.getMetadata(
      API_BODY_METADATA_KEY,
      controller,
      String(route.methodName)
    );

    // If no explicit @ApiBody decorator, try to detect from @Body() parameter
    if (!bodyMeta) {
      const paramMetadata: any[] =
        Reflect.getMetadata('params:metadata', controller, String(route.methodName)) || [];
      const paramTypes =
        Reflect.getMetadata('design:paramtypes', controller.prototype, String(route.methodName)) ||
        [];

      // Find @Body() parameter
      const bodyParam = paramMetadata.find((p: any) => p.type === 'body');
      if (bodyParam !== undefined && paramTypes[bodyParam.index]) {
        const bodyType = paramTypes[bodyParam.index];
        // Only create body meta if it's a class (DTO), not a primitive
        if (
          typeof bodyType === 'function' &&
          bodyType !== String &&
          bodyType !== Number &&
          bodyType !== Boolean &&
          bodyType !== Object &&
          bodyType !== Array
        ) {
          bodyMeta = {
            type: bodyType,
            required: true,
            description: `Request body of type ${bodyType.name}`,
          };
        }
      }
    }

    // Get query metadata
    const queryMeta: ApiQueryOptions[] =
      Reflect.getMetadata(API_QUERY_METADATA_KEY, controller, String(route.methodName)) || [];

    // Get bearer auth metadata (from method or class)
    const methodBearerAuth = Reflect.getMetadata(API_BEARER_AUTH_METADATA_KEY, method);
    const classBearerAuth = Reflect.getMetadata(API_BEARER_AUTH_METADATA_KEY, controller);
    const bearerAuthName = methodBearerAuth || classBearerAuth;

    // Check if endpoint is public
    const isPublic =
      Reflect.getMetadata(PUBLIC_METADATA_KEY, method) ||
      Reflect.getMetadata(PUBLIC_METADATA_KEY, controller);

    // Check if endpoint has guards (JWT auth)
    const methodGuards = Reflect.getMetadata(GUARDS_METADATA_KEY, method) || [];
    const classGuards = Reflect.getMetadata(GUARDS_METADATA_KEY, controller) || [];
    const hasGuards = [...classGuards, ...methodGuards].length > 0;

    // Build security requirements
    const security: any[] = [];
    if (!isPublic && (bearerAuthName || hasGuards)) {
      security.push({ bearer: [] });
    }

    // Build responses
    const responses: any = {};
    if (responseMeta.length > 0) {
      responseMeta.forEach((response: ApiResponseOptions) => {
        const schema = this.getSchemaFromType(response.type, response.isArray);
        responses[String(response.status)] = {
          description: response.description || 'Response',
          content: {
            'application/json': {
              schema,
              example: this.getExampleFromSchema(schema),
            },
          },
        };
      });
    } else {
      // Default responses
      responses['200'] = {
        description: 'Success',
        content: {
          'application/json': {
            schema: { type: 'object' },
          },
        },
      };
      if (route.metadata.method === RequestMethod.POST) {
        responses['201'] = { description: 'Created' };
      } else if (route.metadata.method === RequestMethod.DELETE) {
        responses['204'] = { description: 'No Content' };
      }
    }

    // Build parameters
    const parameters: any[] = [];
    paramMeta.forEach((param: ApiParamOptions) => {
      parameters.push({
        name: param.name,
        in: 'path',
        required: param.required !== false,
        description: param.description,
        schema: this.getSchemaFromType(param.type),
      });
    });
    queryMeta.forEach((query: ApiQueryOptions) => {
      parameters.push({
        name: query.name,
        in: 'query',
        required: query.required === true,
        description: query.description,
        schema: this.getSchemaFromType(query.type),
      });
    });

    // Build request body
    let requestBody: any = undefined;
    if (
      bodyMeta &&
      (route.metadata.method === RequestMethod.POST ||
        route.metadata.method === RequestMethod.PUT ||
        route.metadata.method === RequestMethod.PATCH)
    ) {
      const schema = this.getSchemaFromType(bodyMeta.type, bodyMeta.isArray);
      requestBody = {
        required: bodyMeta.required !== false,
        description: bodyMeta.description || `Request body`,
        content: {
          'application/json': {
            schema,
            example: this.getExampleFromSchema(schema),
          },
        },
      };
    }

    return {
      tags:
        controllerTags.length > 0 ? controllerTags : [controller.name.replace('Controller', '')],
      summary: operationMeta.summary,
      description: operationMeta.description || `Endpoint for ${String(route.methodName)}`,
      operationId: operationMeta.operationId || operationId,
      deprecated: operationMeta.deprecated || false,
      parameters: parameters.length > 0 ? parameters : undefined,
      requestBody,
      responses,
      security: security.length > 0 ? security : undefined,
    };
  }

  private getSchemaFromType(type: any, isArray: boolean = false): any {
    if (!type) {
      return { type: 'object' };
    }

    // Handle primitive types
    if (type === String) {
      return isArray ? { type: 'array', items: { type: 'string' } } : { type: 'string' };
    }
    if (type === Number) {
      return isArray ? { type: 'array', items: { type: 'number' } } : { type: 'number' };
    }
    if (type === Boolean) {
      return isArray ? { type: 'array', items: { type: 'boolean' } } : { type: 'boolean' };
    }
    if (type === Date) {
      return isArray
        ? { type: 'array', items: { type: 'string', format: 'date-time' } }
        : { type: 'string', format: 'date-time' };
    }

    // Handle class types
    if (typeof type === 'function') {
      const schemaName = type.name;
      this.generateSchemaFromClass(type);
      return isArray
        ? { type: 'array', items: { $ref: `#/components/schemas/${schemaName}` } }
        : { $ref: `#/components/schemas/${schemaName}` };
    }

    return { type: 'object' };
  }

  private generateSchemaFromClass(cls: any): void {
    const schemaName = cls.name;
    if (this.document.components.schemas[schemaName]) {
      return; // Already generated
    }

    const properties: any = {};
    const required: string[] = [];
    const propertyMeta: Map<string | symbol, ApiPropertyOptions> =
      Reflect.getMetadata(API_PROPERTY_METADATA_KEY, cls) || new Map();

    try {
      // Get all property names from the class
      const allProps = new Set<string>();
      const classProto = cls.prototype;

      // Method 0: First, check properties with @ApiProperty decorators directly
      // This is the most reliable method - if a property has @ApiProperty, it should be included
      if (propertyMeta && propertyMeta.size > 0) {
        propertyMeta.forEach((meta, prop) => {
          if (typeof prop === 'string') {
            allProps.add(prop);
          }
        });
      }

      // Method 1: Use class-validator metadata to find all decorated properties
      // class-validator stores metadata for each property with decorators
      if (classProto) {
        // Try to get metadata using class-validator's internal structure
        // class-validator uses a specific metadata key format
        try {
          // Get all metadata keys
          const allMetadataKeys = Reflect.getMetadataKeys(classProto) || [];

          // Check each metadata key for property information
          allMetadataKeys.forEach(key => {
            try {
              const metadata = Reflect.getMetadata(key, classProto);
              if (metadata) {
                // Handle different metadata structures
                if (metadata instanceof Map) {
                  metadata.forEach((value: any, prop: string | symbol) => {
                    if (
                      typeof prop === 'string' &&
                      !prop.startsWith('_') &&
                      prop !== 'constructor'
                    ) {
                      allProps.add(prop);
                    }
                  });
                } else if (Array.isArray(metadata)) {
                  metadata.forEach((item: any) => {
                    if (item && typeof item === 'object') {
                      if (item.propertyName) {
                        allProps.add(String(item.propertyName));
                      } else if (item.name) {
                        allProps.add(String(item.name));
                      }
                    }
                  });
                } else if (typeof metadata === 'object') {
                  // Object with property names as keys
                  Object.keys(metadata).forEach(prop => {
                    if (!prop.startsWith('_') && prop !== 'constructor') {
                      allProps.add(prop);
                    }
                  });
                }
              }
            } catch {
              // Ignore errors for individual keys
            }
          });

          // Also try to get metadata for each property individually
          // We'll try common property name patterns first
          const commonPropertyNames = [
            'firstName',
            'lastName',
            'email',
            'password',
            'phone',
            'dateOfBirth',
            'title',
            'description',
            'credits',
            'status',
            'department',
            'name',
            'id',
            'createdAt',
            'updatedAt',
          ];

          commonPropertyNames.forEach(propName => {
            try {
              // Check if this property has any metadata (design:type or validation)
              const hasDesignType = Reflect.hasMetadata('design:type', classProto, propName);
              const metadataKeys = Reflect.getMetadataKeys(classProto, propName) || [];

              if (hasDesignType || metadataKeys.length > 0) {
                allProps.add(propName);
              }
            } catch {
              // Ignore
            }
          });
        } catch {
          // Ignore errors
        }
      }

      // Method 2: Check design:type metadata for all possible property names
      // Since emitDecoratorMetadata is enabled, TypeScript stores type info
      if (classProto) {
        // Try common property patterns and check if they have design:type
        // We'll also check the prototype for any properties
        const protoProps = Object.getOwnPropertyNames(classProto);
        protoProps.forEach(prop => {
          if (prop !== 'constructor' && !prop.startsWith('_')) {
            try {
              const propType = Reflect.getMetadata('design:type', classProto, prop);
              if (propType) {
                allProps.add(prop);
              }
            } catch {
              // Ignore
            }
          }
        });
      }

      // Method 3: Use getMetadataKeys with property name to find all properties
      // This is a more direct approach - check each potential property
      if (classProto) {
        // We need to know property names to check metadata
        // Let's try to get them from validation metadata more directly
        try {
          // class-validator might store a map of property -> decorators
          // Try to get metadata for known validation keys
          const validationKeys = [
            'class-validator:decorators',
            'validation:decorators',
            'metadata:validation',
          ];

          validationKeys.forEach(vKey => {
            try {
              const vMetadata = Reflect.getMetadata(vKey, classProto);
              if (vMetadata) {
                if (vMetadata instanceof Map) {
                  vMetadata.forEach((value: any, prop: string | symbol) => {
                    if (typeof prop === 'string') {
                      allProps.add(prop);
                    }
                  });
                } else if (typeof vMetadata === 'object') {
                  Object.keys(vMetadata).forEach(prop => {
                    allProps.add(prop);
                  });
                }
              }
            } catch {
              // Ignore
            }
          });
        } catch {
          // Ignore
        }
      }

      // Method 4: Create instance to get initialized properties
      let instance: any = undefined;
      try {
        instance = new cls();
        Object.getOwnPropertyNames(instance).forEach(prop => {
          if (!prop.startsWith('_') && typeof instance[prop] !== 'function') {
            allProps.add(prop);
          }
        });
      } catch {
        // Constructor might require parameters, ignore
      }

      // Method 5: If we still don't have properties, try manual extraction
      // This is a fallback for when reflection doesn't work
      if (allProps.size === 0) {
        // Try to create an instance and assign default values to trigger property creation
        try {
          // Try to access properties that might trigger their creation
          // This won't work for uninitialized properties, but it's worth trying
          const tempObj = new cls();
          Object.keys(tempObj).forEach(prop => {
            if (!prop.startsWith('_')) {
              allProps.add(prop);
            }
          });
        } catch {
          // Ignore
        }

        // Last resort: Use known DTO structures
        // This is a fallback for common DTOs
        const knownDTOs: Record<string, string[]> = {
          CreateStudentDto: ['firstName', 'lastName', 'studentId', 'email', 'phone', 'dateOfBirth'],
          UpdateStudentDto: ['firstName', 'lastName', 'email', 'phone', 'dateOfBirth'],
          CreateCourseDto: ['courseId', 'title', 'description', 'credits', 'status'],
          UpdateCourseDto: ['courseId', 'title', 'description', 'credits', 'status'],
          RegisterDto: ['email', 'password', 'firstName', 'lastName'],
          LoginDto: ['email', 'password'],
        };

        if (knownDTOs[schemaName]) {
          knownDTOs[schemaName].forEach(prop => allProps.add(prop));
        }
      }

      // Method 6: Final attempt - check if properties exist by trying to get metadata for them
      // This is inefficient but might catch properties we missed
      if (allProps.size === 0 && classProto) {
        // Try to get all possible property names from the class definition
        // by checking the class source or using other reflection methods
        try {
          // Check if we can get property names from the class constructor
          const classKeys = Object.getOwnPropertyNames(cls);
          classKeys.forEach(key => {
            if (!key.startsWith('_') && key !== 'prototype' && key !== 'name' && key !== 'length') {
              try {
                const hasMeta = Reflect.hasMetadata('design:type', classProto, key);
                if (hasMeta) {
                  allProps.add(key);
                }
              } catch {
                // Ignore
              }
            }
          });
        } catch {
          // Ignore
        }
      }

      // Process each property
      allProps.forEach(prop => {
        const meta = propertyMeta.get(prop);
        const propType = Reflect.getMetadata('design:type', cls.prototype, prop);

        let schema: any = {};
        let isOptional = false;

        // Get class-validator decorators for this property
        // class-validator stores decorators in metadata
        try {
          // Try to get validation metadata for this property
          const metadataKeys = Reflect.getMetadataKeys(cls.prototype, prop) || [];
          const decoratorNames: string[] = [];

          metadataKeys.forEach(key => {
            try {
              const decoratorMeta = Reflect.getMetadata(key, cls.prototype, prop);
              if (decoratorMeta) {
                // Extract decorator name from metadata
                if (decoratorMeta.constructor && decoratorMeta.constructor.name) {
                  decoratorNames.push(decoratorMeta.constructor.name);
                }
                if (typeof decoratorMeta === 'string') {
                  decoratorNames.push(decoratorMeta);
                }
              }
            } catch {
              // Ignore
            }
          });

          // Check if property is optional
          isOptional = decoratorNames.some(
            name => name.includes('Optional') || name === 'IsOptional'
          );

          // Infer type from decorator names
          if (decoratorNames.length > 0) {
            if (decoratorNames.some(name => name.includes('Email') || name === 'IsEmail')) {
              schema = { type: 'string', format: 'email' };
            } else if (
              decoratorNames.some(name => name.includes('Date') || name === 'IsDateString')
            ) {
              schema = { type: 'string', format: 'date' };
            } else if (
              decoratorNames.some(name => name.includes('Number') || name === 'IsNumber')
            ) {
              schema = { type: 'number' };
            } else if (
              decoratorNames.some(name => name.includes('Boolean') || name === 'IsBoolean')
            ) {
              schema = { type: 'boolean' };
            } else if (decoratorNames.some(name => name.includes('Array') || name === 'IsArray')) {
              schema = { type: 'array', items: { type: 'string' } };
            } else if (
              decoratorNames.some(name => name.includes('String') || name === 'IsString')
            ) {
              schema = { type: 'string' };
            } else if (decoratorNames.some(name => name.includes('Enum') || name === 'IsEnum')) {
              schema = { type: 'string', enum: [] }; // Enum values would need to be extracted
            }
          }
        } catch {
          // Ignore errors
        }

        // Use design:type if available (more reliable)
        if (propType) {
          const typeSchema = this.getPropertySchema(propType, meta);
          if (typeSchema && Object.keys(typeSchema).length > 0) {
            schema = { ...schema, ...typeSchema };
          }
        }

        // Fallback: Infer from instance value
        if (
          (!schema.type || schema.type === 'string') &&
          instance &&
          instance[prop] !== undefined
        ) {
          const value = instance[prop];
          if (typeof value === 'string') {
            schema.type = 'string';
            if (prop.toLowerCase().includes('email')) {
              schema.format = 'email';
            }
            if (prop.toLowerCase().includes('date') || prop.toLowerCase().includes('birth')) {
              schema.format = 'date';
            }
          } else if (typeof value === 'number') {
            schema.type = 'number';
          } else if (typeof value === 'boolean') {
            schema.type = 'boolean';
          } else if (Array.isArray(value)) {
            schema.type = 'array';
            schema.items = { type: 'string' };
          }
        }

        // Default to string if still no type
        if (!schema.type) {
          schema.type = 'string';
        }

        // Override with ApiProperty metadata if present
        if (meta) {
          if (meta.type) {
            const metaSchema = this.getPropertySchema(meta.type, meta);
            schema = { ...schema, ...metaSchema };
          }
          if (meta.description) schema.description = meta.description;
          if (meta.example !== undefined) schema.example = meta.example;
          if (meta.required) {
            if (!required.includes(prop)) required.push(prop);
          }
        }

        // Determine if required based on IsOptional decorator
        if (
          !isOptional &&
          !required.includes(prop) &&
          prop !== 'id' &&
          prop !== 'createdAt' &&
          prop !== 'updatedAt'
        ) {
          required.push(prop);
        }

        // Generate example if not provided
        if (!schema.example) {
          schema.example = this.generatePropertyExample(prop, schema.type);
        }

        // Mark read-only fields
        if (prop === 'createdAt' || prop === 'updatedAt' || prop === 'id') {
          schema.readOnly = true;
        }

        properties[prop] = schema;
      });
    } catch (error) {
      console.warn(`Warning: Could not generate schema for ${schemaName}:`, error);
      // Fallback: create a basic schema
      properties.id = { type: 'string', format: 'uuid' };
    }

    this.document.components.schemas[schemaName] = {
      type: 'object',
      properties,
      required: required.length > 0 ? required : undefined,
      example: this.generateExample(properties),
    };
  }

  private generatePropertyExample(propName: string, type: string): any {
    const name = propName.toLowerCase();

    // Smart example generation based on property name
    if (name.includes('email')) return 'user@example.com';
    if (name.includes('phone')) return '+1234567890';
    if (name.includes('firstname') || name.includes('first_name')) return 'John';
    if (name.includes('lastname') || name.includes('last_name')) return 'Doe';
    if (name.includes('name')) return 'Name';
    if (name.includes('date') || name.includes('birth')) return '2000-01-15';
    if (name.includes('id')) return 'ID001';
    if (name.includes('title')) return 'Title';
    if (name.includes('description')) return 'Description';
    if (name.includes('url') || name.includes('link')) return 'https://example.com';
    if (name.includes('password')) return '********';

    // Type-based defaults
    if (type === 'string') return propName;
    if (type === 'number' || type === 'integer') return 0;
    if (type === 'boolean') return true;
    if (type === 'array') return [];

    return propName;
  }

  private generateExample(properties: any): any {
    const example: any = {};
    Object.keys(properties).forEach(prop => {
      const schema = properties[prop];
      if (schema.example !== undefined) {
        example[prop] = schema.example;
      } else if (schema.enum && Array.isArray(schema.enum) && schema.enum.length > 0) {
        example[prop] = schema.enum[0];
      } else if (schema.type === 'string') {
        example[prop] = prop;
      } else if (schema.type === 'integer' || schema.type === 'number') {
        example[prop] = 0;
      } else if (schema.type === 'boolean') {
        example[prop] = true;
      } else if (schema.type === 'array') {
        example[prop] = [];
      }
    });
    return example;
  }

  private getPropertySchema(type: any, meta?: ApiPropertyOptions): any {
    const schema: any = {};

    if (type === String) {
      schema.type = 'string';
      if (meta?.minLength) schema.minLength = meta.minLength;
      if (meta?.maxLength) schema.maxLength = meta.maxLength;
      if (meta?.pattern) schema.pattern = meta.pattern;
      if (meta?.format) schema.format = meta.format;
    } else if (type === Number) {
      schema.type = 'number';
      if (meta?.minimum) schema.minimum = meta.minimum;
      if (meta?.maximum) schema.maximum = meta.maximum;
    } else if (type === Boolean) {
      schema.type = 'boolean';
    } else if (type === Date) {
      schema.type = 'string';
      schema.format = 'date-time';
    } else if (typeof type === 'function') {
      const schemaName = type.name;
      this.generateSchemaFromClass(type);
      schema.$ref = `#/components/schemas/${schemaName}`;
    }

    if (meta?.description) schema.description = meta.description;
    if (meta?.example !== undefined) schema.example = meta.example;
    if (meta?.enum) schema.enum = meta.enum;
    if (meta?.isArray) {
      return { type: 'array', items: schema };
    }

    return schema;
  }

  private getExampleFromSchema(schema: any): any {
    if (!schema) return {};

    if (schema.$ref) {
      const schemaName = schema.$ref.split('/').pop();
      const refSchema = this.document.components.schemas[schemaName];
      if (refSchema && refSchema.example) {
        return refSchema.example;
      }
    }

    if (schema.type === 'array' && schema.items) {
      const itemExample = this.getExampleFromSchema(schema.items);
      return [itemExample];
    }

    if (schema.type === 'object' && schema.properties) {
      return this.generateExample(schema.properties);
    }

    return schema.example;
  }

  public setupSwagger(app: express.Application, controllers: any[]): void {
    const swaggerDocument = this.generateDocument(controllers);

    // Setup swagger UI
    app.use(
      '/api-docs',
      swaggerUi.serve,
      swaggerUi.setup(swaggerDocument, {
        customCss: '.swagger-ui .topbar { display: none }',
        customSiteTitle: this.options.title,
      })
    );

    // Also serve the raw spec
    app.get('/api-spec', (req, res) => {
      res.setHeader('Content-Type', 'application/json');
      res.send(swaggerDocument);
    });
  }
}

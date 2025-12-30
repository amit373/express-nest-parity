declare module 'swagger-ui-express' {
  import { RequestHandler } from 'express';

  export interface SwaggerOptions {
    [key: string]: any;
  }

  export interface SwaggerUiOptions {
    swaggerUrl?: string;
    swaggerOptions?: SwaggerOptions;
    customCss?: string;
    customJs?: string;
    customfavIcon?: string;
    customSiteTitle?: string;
    swaggerVersion?: string;
    localSwaggerFile?: any;
  }

  export interface SwaggerUi {
    serve: RequestHandler[];
    setup: (swaggerDoc: any, opts?: SwaggerUiOptions) => RequestHandler;
  }

  const swaggerUi: SwaggerUi;
  export default swaggerUi;
}

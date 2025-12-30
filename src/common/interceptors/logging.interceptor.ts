import { Injectable } from '@common/decorators';
import { LoggerService } from '@common/logger';
import { ExecutionContext } from '@common/execution-context';

export interface CallHandler {
  handle(): Promise<any>;
}

@Injectable()
export class LoggingInterceptor {
  private logger = new LoggerService('Interceptor');

  async intercept(context: ExecutionContext, next: CallHandler): Promise<any> {
    const request = context.switchToHttp().getRequest();
    const response = context.switchToHttp().getResponse();
    const now = Date.now();
    this.logger.log(`Request: ${request.method} ${request.url}`);
    const result = await next.handle();
    this.logger.log(
      `Response: ${request.method} ${request.url} ${response.statusCode} - ${Date.now() - now}ms`
    );
    return result;
  }
}

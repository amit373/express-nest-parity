import { ExecutionContext } from '@common/execution-context';

export interface CallHandler<T = any> {
  handle(): Promise<T>;
}

export interface Interceptor<T = any, R = any> {
  intercept(context: ExecutionContext, next: CallHandler<T>): Promise<R> | R;
}

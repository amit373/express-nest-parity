export interface PipeTransform<T = any, R = any> {
  transform(value: T, metadata?: { metatype?: new (...args: any[]) => any }): R;
}

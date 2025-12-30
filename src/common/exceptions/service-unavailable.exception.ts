import { HttpException } from './http.exception';
import { HttpStatus } from '@common/enums';

export class ServiceUnavailableException extends HttpException {
  constructor(message?: string | object, options?: { cause?: Error; description?: string }) {
    super(message || 'Service Unavailable', HttpStatus.SERVICE_UNAVAILABLE, options);
  }
}

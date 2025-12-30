import { HttpException } from './http.exception';
import { HttpStatus } from '@common/enums';

export class NotImplementedException extends HttpException {
  constructor(message?: string | object, options?: { cause?: Error; description?: string }) {
    super(message || 'Not Implemented', HttpStatus.NOT_IMPLEMENTED, options);
  }
}

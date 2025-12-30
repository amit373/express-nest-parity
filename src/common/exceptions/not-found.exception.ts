import { HttpException } from './http.exception';
import { HttpStatus } from '@common/enums';

export class NotFoundException extends HttpException {
  constructor(message?: string | object, options?: { cause?: Error; description?: string }) {
    super(message || 'Not Found', HttpStatus.NOT_FOUND, options);
  }
}

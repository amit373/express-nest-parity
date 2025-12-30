import { HttpException } from './http.exception';
import { HttpStatus } from '@common/enums';

export class ConflictException extends HttpException {
  constructor(message?: string | object, options?: { cause?: Error; description?: string }) {
    super(message || 'Conflict', HttpStatus.CONFLICT, options);
  }
}

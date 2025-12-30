import { HttpException } from './http.exception';
import { HttpStatus } from '@common/enums';

export class BadRequestException extends HttpException {
  constructor(message?: string | object, options?: { cause?: Error; description?: string }) {
    super(message || 'Bad Request', HttpStatus.BAD_REQUEST, options);
  }
}

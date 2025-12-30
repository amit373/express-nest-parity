import { HttpException } from './http.exception';
import { HttpStatus } from '@common/enums';

export class InternalServerErrorException extends HttpException {
  constructor(message?: string | object, options?: { cause?: Error; description?: string }) {
    super(message || 'Internal Server Error', HttpStatus.INTERNAL_SERVER_ERROR, options);
  }
}

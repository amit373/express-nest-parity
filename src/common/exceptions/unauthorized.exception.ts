import { HttpException } from './http.exception';
import { HttpStatus } from '@common/enums';

export class UnauthorizedException extends HttpException {
  constructor(message?: string | object, options?: { cause?: Error; description?: string }) {
    super(message || 'Unauthorized', HttpStatus.UNAUTHORIZED, options);
  }
}

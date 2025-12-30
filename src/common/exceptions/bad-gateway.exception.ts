import { HttpException } from './http.exception';
import { HttpStatus } from '@common/enums';

export class BadGatewayException extends HttpException {
  constructor(message?: string | object, options?: { cause?: Error; description?: string }) {
    super(message || 'Bad Gateway', HttpStatus.BAD_GATEWAY, options);
  }
}

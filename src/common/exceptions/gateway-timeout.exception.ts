import { HttpException } from './http.exception';
import { HttpStatus } from '@common/enums';

export class GatewayTimeoutException extends HttpException {
  constructor(message?: string | object, options?: { cause?: Error; description?: string }) {
    super(message || 'Gateway Timeout', HttpStatus.GATEWAY_TIMEOUT, options);
  }
}

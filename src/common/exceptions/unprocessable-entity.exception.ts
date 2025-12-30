import { HttpException } from './http.exception';
import { HttpStatus } from '@common/enums';

export class UnprocessableEntityException extends HttpException {
  constructor(message?: string | object, options?: { cause?: Error; description?: string }) {
    super(message || 'Unprocessable Entity', HttpStatus.UNPROCESSABLE_ENTITY, options);
  }
}

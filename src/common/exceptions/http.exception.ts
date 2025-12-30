export class HttpException extends Error {
  public readonly statusCode: number;
  public readonly response: string | object;
  public readonly options?: {
    cause?: Error;
    description?: string;
  };

  constructor(
    response: string | object,
    status: number,
    options?: {
      cause?: Error;
      description?: string;
    }
  ) {
    super();
    this.name = this.constructor.name;
    this.statusCode = status;
    this.response = response;
    this.options = options;

    if (Error.captureStackTrace) {
      Error.captureStackTrace(this, this.constructor);
    } else {
      this.stack = new Error().stack;
    }
  }

  getStatus(): number {
    return this.statusCode;
  }

  getResponse(): string | object {
    return this.response;
  }
}

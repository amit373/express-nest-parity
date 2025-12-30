import {
  ExecutionContext,
  HttpArgumentsHost,
  WsArgumentsHost,
  RpcArgumentsHost,
} from './execution-context.interface';

import type { Request, Response, NextFunction } from 'express';

export class ExecutionContextImpl implements ExecutionContext {
  constructor(
    private readonly contextType: string,
    private readonly args: unknown[],
    private readonly handler: (...args: unknown[]) => unknown,
    private readonly classRef: new (...args: unknown[]) => unknown
  ) {}

  getType(): string {
    return this.contextType;
  }

  switchToHttp(): HttpArgumentsHost {
    if (this.contextType !== 'http') {
      throw new Error('ExecutionContext is not of type HTTP');
    }
    return new HttpArgumentsHostImpl(
      this.args[0] as Request,
      this.args[1] as Response,
      this.args[2] as NextFunction
    );
  }

  switchToWs(): WsArgumentsHost {
    if (this.contextType !== 'ws') {
      throw new Error('ExecutionContext is not of type WebSocket');
    }
    return new WsArgumentsHostImpl(this.args[0], this.args[1]);
  }

  switchToRpc(): RpcArgumentsHost {
    if (this.contextType !== 'rpc') {
      throw new Error('ExecutionContext is not of type RPC');
    }
    return new RpcArgumentsHostImpl(this.args[0], this.args[1]);
  }

  getArgs(): unknown[] {
    return this.args;
  }

  getHandler(): (...args: unknown[]) => unknown {
    return this.handler;
  }

  getClass(): new (...args: unknown[]) => unknown {
    return this.classRef;
  }
}

class HttpArgumentsHostImpl implements HttpArgumentsHost {
  constructor(
    private readonly request: Request,
    private readonly response: Response,
    private readonly next: NextFunction
  ) {}

  getRequest(): Request {
    return this.request;
  }

  getResponse(): Response {
    return this.response;
  }

  getNext(): NextFunction {
    return this.next;
  }
}

class WsArgumentsHostImpl implements WsArgumentsHost {
  constructor(
    private readonly data: unknown,
    private readonly client: unknown
  ) {}

  getData(): unknown {
    return this.data;
  }

  getClient(): unknown {
    return this.client;
  }
}

class RpcArgumentsHostImpl implements RpcArgumentsHost {
  constructor(
    private readonly data: unknown,
    private readonly context: unknown
  ) {}

  getData(): unknown {
    return this.data;
  }

  getContext(): unknown {
    return this.context;
  }
}

// Helper function to create execution context
export function createExecutionContext(
  args: unknown[],
  handler: (...args: unknown[]) => unknown,
  classRef: new (...args: unknown[]) => unknown,
  contextType: string
): ExecutionContext {
  return new ExecutionContextImpl(contextType, args, handler, classRef);
}

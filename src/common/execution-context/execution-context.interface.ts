import { Request, Response, NextFunction } from 'express';

export interface ExecutionContext {
  getType(): string;
  getHandler(): (...args: unknown[]) => unknown;
  getClass(): new (...args: unknown[]) => unknown;
  getArgs(): unknown[];
  switchToHttp(): HttpArgumentsHost;
  switchToWs(): WsArgumentsHost;
  switchToRpc(): RpcArgumentsHost;
}

export interface HttpArgumentsHost {
  getRequest(): Request;
  getResponse(): Response;
  getNext(): NextFunction;
}

export interface WsArgumentsHost {
  getData(): unknown;
  getClient(): unknown;
}

export interface RpcArgumentsHost {
  getData(): unknown;
  getContext(): unknown;
}

import { ExecutionContext } from '@common/execution-context';

export interface CanActivate {
  canActivate(context: ExecutionContext): Promise<boolean> | boolean;
}

export type Guard = CanActivate;

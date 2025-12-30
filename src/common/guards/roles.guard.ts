import { Injectable } from '@common/decorators';
import { ExecutionContext } from '@common/execution-context';
import { Reflector } from '@common/reflector/reflector.service';

@Injectable()
export class RolesGuard {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredRoles = this.reflector.get<string[]>('roles', context.getHandler());

    if (!requiredRoles) {
      return true; // No roles required
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user?.roles) {
      return false;
    }

    return requiredRoles.some(role => user.roles.includes(role));
  }
}

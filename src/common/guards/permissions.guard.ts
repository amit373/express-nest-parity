import { Injectable } from '@common/decorators';
import { ExecutionContext } from '@common/execution-context';
import { Reflector } from '@common/reflector/reflector.service';

@Injectable()
export class PermissionsGuard {
  constructor(private reflector: Reflector) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredPermissions = this.reflector.get<string[]>('permissions', context.getHandler());

    if (!requiredPermissions) {
      return true; // No permissions required
    }

    const request = context.switchToHttp().getRequest();
    const user = request.user;

    if (!user || !user.permissions) {
      return false;
    }

    return requiredPermissions.every(
      permission =>
        user.permissions.includes(permission) ||
        user.permissions.includes(`${permission.split(':')[0]}:*`)
    );
  }
}

import { Injectable } from '@common/decorators';
import { ExecutionContext } from '@common/execution-context';
import { UnauthorizedException } from '@common/exceptions';
import { Request } from 'express';
import { JwtService } from '@common/services/jwt.service';

/**
 * JWT authentication guard
 * Validates JWT tokens in request headers
 */
@Injectable()
export class JwtAuthGuard {
  /**
   * Creates a new JwtAuthGuard instance
   *
   * @param {JwtService} jwtService - JWT service for token verification
   */
  constructor(private readonly jwtService: JwtService) {}

  /**
   * Validates the request and checks if it should be activated
   *
   * @param {ExecutionContext} context - Execution context
   * @returns {Promise<boolean>} True if request is authorized
   * @throws {UnauthorizedException} If token is missing or invalid
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('No token provided');
    }

    try {
      const payload = this.jwtService.verify(token);
      (request as Request & { user: typeof payload }).user = payload;
      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }

  /**
   * Extracts JWT token from Authorization header
   *
   * @param {Request} request - Express request object
   * @returns {string | undefined} JWT token or undefined if not found
   */
  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}

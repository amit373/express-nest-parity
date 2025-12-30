import { Injectable } from '@common/decorators';
import * as jwt from 'jsonwebtoken';
import { ConfigService } from '@config/config.service';

export interface JwtPayload {
  sub: string;
  email: string;
  roles: string[];
  permissions: string[];
  iat?: number;
  exp?: number;
  type?: string;
  [key: string]: unknown;
}

@Injectable()
export class JwtService {
  constructor(private configService: ConfigService) {}

  /**
   * Signs a JWT token synchronously
   *
   * @param {JwtPayload | Record<string, unknown>} payload - Token payload
   * @returns {string} Signed JWT token
   * @throws {Error} If signing fails
   */
  sign(payload: JwtPayload | Record<string, unknown>): string {
    const jwtConfig = this.configService.getJwtConfig();
    // @ts-expect-error - jwt.sign accepts string for expiresIn, but types are strict
    return jwt.sign(payload, jwtConfig.secret, { expiresIn: jwtConfig.expiresIn });
  }

  /**
   * Signs a JWT token asynchronously
   *
   * @param {JwtPayload | Record<string, unknown>} payload - Token payload
   * @returns {Promise<string>} Promise resolving to signed JWT token
   * @throws {Error} If signing fails
   */
  signAsync(payload: JwtPayload | Record<string, unknown>): Promise<string> {
    return new Promise((resolve, reject) => {
      const jwtConfig = this.configService.getJwtConfig();
      // @ts-expect-error - jwt.sign accepts string for expiresIn, but types are strict
      jwt.sign(
        payload,
        jwtConfig.secret,
        { expiresIn: jwtConfig.expiresIn },
        (err: Error | null, token: string | undefined) => {
          if (err) {
            reject(err);
          } else if (token) {
            resolve(token);
          } else {
            reject(new Error('Failed to generate token'));
          }
        }
      );
    });
  }

  /**
   * Verifies a JWT token synchronously
   *
   * @param {string} token - JWT token to verify
   * @returns {JwtPayload} Decoded token payload
   * @throws {Error} If verification fails
   */
  verify(token: string): JwtPayload {
    const jwtConfig = this.configService.getJwtConfig();
    return jwt.verify(token, jwtConfig.secret) as JwtPayload;
  }

  /**
   * Verifies a JWT token asynchronously
   *
   * @param {string} token - JWT token to verify
   * @returns {Promise<JwtPayload>} Promise resolving to decoded token payload
   * @throws {Error} If verification fails
   */
  verifyAsync(token: string): Promise<JwtPayload> {
    return new Promise((resolve, reject) => {
      const jwtConfig = this.configService.getJwtConfig();
      jwt.verify(
        token,
        jwtConfig.secret,
        (err: Error | null, decoded: string | jwt.JwtPayload | undefined) => {
          if (err) {
            reject(err);
          } else if (decoded && typeof decoded === 'object') {
            resolve(decoded as JwtPayload);
          } else {
            reject(new Error('Invalid token payload'));
          }
        }
      );
    });
  }

  /**
   * Decodes a JWT token without verification
   * Warning: This does not verify the token signature
   *
   * @param {string} token - JWT token to decode
   * @returns {JwtPayload | null} Decoded token payload (may be null if invalid)
   */
  decode(token: string): JwtPayload | null {
    const decoded = jwt.decode(token);
    if (decoded && typeof decoded === 'object') {
      return decoded as JwtPayload;
    }
    return null;
  }
}

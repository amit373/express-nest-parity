import { Injectable } from '@common/decorators';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@config/config.service';

/**
 * Service for bcrypt password hashing and comparison
 */
@Injectable()
export class BcryptService {
  /**
   * Creates a new BcryptService instance
   *
   * @param {ConfigService} configService - Configuration service
   */
  constructor(private readonly configService: ConfigService) {}

  /**
   * Hashes a plain text password
   *
   * @param {string} data - Plain text password to hash
   * @returns {Promise<string>} Promise resolving to hashed password
   * @throws {Error} If hashing fails
   */
  async hash(data: string): Promise<string> {
    const bcryptConfig = this.configService.getBcryptConfig();
    return bcrypt.hash(data, bcryptConfig.rounds);
  }

  /**
   * Compares a plain text password with a hashed password
   *
   * @param {string} data - Plain text password
   * @param {string} encrypted - Hashed password to compare against
   * @returns {Promise<boolean>} Promise resolving to true if passwords match
   */
  async compare(data: string, encrypted: string): Promise<boolean> {
    return bcrypt.compare(data, encrypted);
  }
}

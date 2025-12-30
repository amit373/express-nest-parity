import { Injectable } from '@common/decorators';
import { JwtService, BcryptService } from '@common/services';
import { User, Role, Permission } from '@database/entities';
import { DataSource } from 'typeorm';
import { Inject } from '@common/di';
import { DATA_SOURCE } from '@database/provider';
import { UnauthorizedException, ConflictException } from '@common/exceptions';

interface UserWithoutPassword extends Omit<User, 'password'> {
  password?: never;
}

export interface AuthUser {
  id: string;
  email: string;
  roles: string[];
  permissions: string[];
}

export interface LoginResult {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  user: AuthUser;
}

export interface RegisterResult {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
}

@Injectable()
export class AuthService {
  private userRepository;

  constructor(
    private jwtService: JwtService,
    private bcryptService: BcryptService,
    @Inject(DATA_SOURCE) private dataSource: DataSource
  ) {
    this.userRepository = this.dataSource.getRepository(User);
  }

  async register(
    email: string,
    password: string,
    firstName: string,
    lastName: string
  ): Promise<RegisterResult> {
    // Check if user already exists
    const existingUser = await this.userRepository.findOne({ where: { email } });
    if (existingUser) {
      throw new ConflictException('User with this email already exists');
    }

    // Hash the password
    const hashedPassword = await this.bcryptService.hash(password);

    // Create the user
    const user = new User();
    user.email = email;
    user.password = hashedPassword;
    user.firstName = firstName;
    user.lastName = lastName;
    user.isActive = true;

    const savedUser = await this.userRepository.save(user);

    return {
      id: savedUser.id,
      email: savedUser.email,
      firstName: savedUser.firstName,
      lastName: savedUser.lastName,
    };
  }

  async login(email: string, password: string): Promise<LoginResult> {
    // Find the user
    const user = await this.userRepository.findOne({
      where: { email },
      relations: ['roles', 'roles.permissions'],
    });

    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Check password
    const isPasswordValid = await this.bcryptService.compare(password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Get user roles and permissions
    const roles = user.roles?.map(role => role.name) || [];
    const permissions = this.getPermissionsFromRoles(user.roles || []);

    // Create JWT payload
    const payload = {
      sub: user.id,
      email: user.email,
      roles,
      permissions,
    };

    // Generate tokens
    const accessToken = this.jwtService.sign(payload);
    const refreshToken = this.jwtService.sign({
      ...payload,
      type: 'refresh',
    });

    return {
      accessToken,
      refreshToken,
      expiresIn: 86400, // 24 hours in seconds
      user: {
        id: user.id,
        email: user.email,
        roles,
        permissions,
      },
    };
  }

  async validateUser(email: string, password: string): Promise<UserWithoutPassword | null> {
    const user = await this.userRepository.findOne({ where: { email } });
    if (user && (await this.bcryptService.compare(password, user.password))) {
      const { password: _, ...result } = user;
      return result as UserWithoutPassword;
    }
    return null;
  }

  async findUserById(id: string): Promise<UserWithoutPassword | null> {
    const user = await this.userRepository.findOne({
      where: { id },
      relations: ['roles', 'roles.permissions'],
    });
    if (user) {
      const { password: _, ...result } = user;
      return result as UserWithoutPassword;
    }
    return null;
  }

  private getPermissionsFromRoles(roles: Role[]): string[] {
    const permissions: string[] = [];

    for (const role of roles) {
      if (role.permissions && Array.isArray(role.permissions)) {
        for (const permission of role.permissions) {
          if (permission && typeof permission === 'object' && 'name' in permission) {
            permissions.push((permission as Permission).name);
          }
        }
      }
    }

    // Remove duplicates
    return [...new Set(permissions)];
  }
}

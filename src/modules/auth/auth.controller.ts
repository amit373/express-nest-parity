import {
  Controller,
  Get,
  Post,
  Body,
  UseGuards,
  Public,
  CurrentUser,
  UsePipes,
} from '@common/decorators';
import { AuthService, AuthUser } from './auth.service';
import { JwtAuthGuard } from '@common/guards';
import { RegisterDto, LoginDto } from '@common/dto';
import {
  ApiTags,
  ApiOperation,
  ApiOkResponse,
  ApiCreatedResponse,
  ApiUnauthorizedResponse,
  ApiBearerAuth,
} from '@common/swagger';
import { ValidationPipe } from '@common/pipes';

/**
 * Authentication controller
 * Handles user registration, login, and profile retrieval
 */
@ApiTags('auth')
@Controller('/auth')
@UsePipes(ValidationPipe)
export class AuthController {
  /**
   * Creates a new AuthController instance
   *
   * @param {AuthService} authService - Authentication service
   */
  constructor(private authService: AuthService) {}

  /**
   * Registers a new user
   * Public endpoint - no authentication required
   *
   * @param {RegisterDto} registerDto - Registration data
   * @returns {Promise<{ success: boolean; statusCode: number; message: string; data: RegisterResult }>} Registration result
   */
  @Public()
  @Post('/register')
  @ApiOperation({ summary: 'Register a new user', description: 'Creates a new user account' })
  @ApiCreatedResponse({ description: 'User registered successfully' })
  @ApiUnauthorizedResponse({ description: 'Registration failed' })
  async register(@Body() registerDto: RegisterDto): Promise<{
    success: boolean;
    statusCode: number;
    message: string;
    data: import('./auth.service').RegisterResult;
  }> {
    const result = await this.authService.register(
      registerDto.email,
      registerDto.password,
      registerDto.firstName,
      registerDto.lastName
    );
    return {
      success: true,
      statusCode: 201,
      message: 'User registered successfully',
      data: result,
    };
  }

  /**
   * Logs in a user
   * Public endpoint - no authentication required
   *
   * @param {LoginDto} loginDto - Login credentials
   * @returns {Promise<{ success: boolean; statusCode: number; message: string; data: LoginResult }>} Login result with access token
   */
  @Public()
  @Post('/login')
  @ApiOperation({ summary: 'Login user', description: 'Authenticates user and returns JWT token' })
  @ApiOkResponse({ description: 'Login successful' })
  @ApiUnauthorizedResponse({ description: 'Invalid credentials' })
  async login(@Body() loginDto: LoginDto): Promise<{
    success: boolean;
    statusCode: number;
    message: string;
    data: import('./auth.service').LoginResult;
  }> {
    const result = await this.authService.login(loginDto.email, loginDto.password);
    return {
      success: true,
      statusCode: 200,
      message: 'Login successful',
      data: result,
    };
  }

  /**
   * Gets the current user's profile
   * Requires authentication
   *
   * @param {AuthUser} user - Current user from JWT token (injected by @CurrentUser)
   * @returns {Promise<{ success: boolean; statusCode: number; message: string; data: AuthUser }>} User profile
   */
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @Get('/me')
  @ApiOperation({
    summary: 'Get current user profile',
    description: 'Returns the authenticated user profile',
  })
  @ApiOkResponse({ description: 'User profile retrieved successfully' })
  @ApiUnauthorizedResponse({ description: 'Unauthorized - token required' })
  async getProfile(@CurrentUser() user: AuthUser): Promise<{
    success: boolean;
    statusCode: number;
    message: string;
    data: AuthUser;
  }> {
    return {
      success: true,
      statusCode: 200,
      message: 'User profile retrieved',
      data: user,
    };
  }
}

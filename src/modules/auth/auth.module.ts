import { Module } from '@common/decorators';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { JwtService, BcryptService } from '@common/services';
import { Reflector } from '@common/reflector';

@Module({
  providers: [AuthService, JwtService, BcryptService, Reflector],
  controllers: [AuthController],
  exports: [AuthService],
})
export class AuthModule {}

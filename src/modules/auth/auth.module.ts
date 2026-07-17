/**
 * ============================================================================
 * AUTH MODULE — login / signup / OTP / forgot-password live here
 * ============================================================================
 * Scaffold only. Implement routes in AuthController and logic in AuthService.
 * Use JwtTokenService.sign() (via AuthService.issueAccessToken) after success.
 * Mark login/signup routes with @Public().
 *
 * See PROJECT_GUIDE.md and src/modules/README.md.
 * ============================================================================
 */
import { Module } from '@nestjs/common';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

@Module({
  controllers: [AuthController],
  providers: [AuthService],
  exports: [AuthService],
})
export class AuthModule {}

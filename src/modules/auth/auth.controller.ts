/**
 * ============================================================================
 * AuthController — HTTP endpoints for authentication
 * ============================================================================
 * Add routes here, for example:
 *   POST /api/v1/auth/signup
 *   POST /api/v1/auth/login
 *   POST /api/v1/auth/otp/send
 *   POST /api/v1/auth/otp/verify
 *   POST /api/v1/auth/forgot-password
 *
 * Always mark them @Public() so JwtAuthGuard does not require a token.
 * Keep controllers thin — call AuthService for business logic.
 * ============================================================================
 */
import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
}

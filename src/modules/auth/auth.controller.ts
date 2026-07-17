import { Controller } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';

/**
 * Add public auth routes here, e.g.:
 *   POST /auth/signup
 *   POST /auth/login
 *   POST /auth/otp/send
 *   POST /auth/otp/verify
 *   POST /auth/forgot-password
 *
 * Mark them with @Public() so JwtAuthGuard skips them.
 * Use createSuccessResponse / createErrorResponse for the API envelope.
 */
@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}
}

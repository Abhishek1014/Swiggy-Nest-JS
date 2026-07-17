/**
 * ============================================================================
 * AuthService — authentication business logic
 * ============================================================================
 * Implement signup / login / OTP / password reset here.
 * Use:
 *  - PrismaService for User + Otp tables
 *  - hashPassword / comparePassword / generateOtpCode from common.utils
 *  - issueAccessToken() after a successful login/verify
 *  - createSuccessResponse / createErrorResponse for API contract
 * ============================================================================
 */
import { Injectable } from '@nestjs/common';
import { JwtTokenService } from '@src/common/services/jwt-token.service';
import { PrismaService } from '@src/database/prisma.service';
import { Role } from '@src/common/constants/constants';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtTokenService: JwtTokenService,
  ) {}

  /** Issue access token after a successful login / OTP verify */
  async issueAccessToken(user: {
    id: string;
    email: string | null;
    phone: string | null;
    role: Role | string;
  }): Promise<string> {
    return this.jwtTokenService.sign(
      user.id,
      user.email,
      user.phone,
      user.role as Role,
    );
  }
}

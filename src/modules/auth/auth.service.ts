import { Injectable } from '@nestjs/common';
import { JwtTokenService } from '@src/common/services/jwt-token.service';
import { PrismaService } from '@src/database/prisma.service';
import { Role } from '@src/common/constants/constants';

/**
 * Auth business logic lives here.
 * Team: implement signup / login / OTP / forgot-password against Prisma User + Otp.
 */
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

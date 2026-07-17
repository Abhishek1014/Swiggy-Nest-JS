import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { createErrorResponse } from '@src/common/utils/common.utils';
import { RESPONSE_STATUS, Role } from '@src/common/constants/constants';
import { JwtPayload } from '@src/common/interfaces/jwt-payload.interface';

@Injectable()
export class JwtTokenService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async verify(token: string): Promise<JwtPayload> {
    try {
      return await this.jwtService.verifyAsync<JwtPayload>(token, {
        secret: this.configService.getOrThrow<string>('JWT_SECRET'),
      });
    } catch {
      return createErrorResponse(
        RESPONSE_STATUS.UNAUTHORIZED,
        'INVALID_OR_EXPIRED_TOKEN',
      );
    }
  }

  async sign(
    userId: string,
    email: string | null,
    phone: string | null,
    role: Role,
  ): Promise<string> {
    const payload: JwtPayload = { sub: userId, email, phone, role };
    const expiresIn = this.configService.getOrThrow<string>('JWT_EXPIRES_IN');

    return this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('JWT_SECRET'),
      // JwtSignOptions supports string durations ("7d", "1h", …)
      expiresIn: expiresIn as
        `${number}d` | `${number}h` | `${number}m` | number,
    });
  }
}

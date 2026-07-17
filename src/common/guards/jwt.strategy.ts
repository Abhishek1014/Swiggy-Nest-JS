import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { createErrorResponse } from '@src/common/utils/common.utils';
import { RESPONSE_STATUS, Role } from '@src/common/constants/constants';

export interface JwtPayload {
  sub: string;
  email: string | null;
  phone: string | null;
  role: Role;
}

@Injectable()
export class JwtStrategy {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async validate(token: string): Promise<JwtPayload> {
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

  async generateToken(
    userId: string,
    email: string | null,
    phone: string | null,
    role: Role,
  ): Promise<string> {
    const expiresIn = this.configService.getOrThrow<string>('JWT_EXPIRES_IN');
    return this.jwtService.signAsync(
      { sub: userId, email, phone, role } satisfies JwtPayload,
      {
        secret: this.configService.getOrThrow<string>('JWT_SECRET'),
        // Nest JwtSignOptions accepts string durations like "7d"
        expiresIn: expiresIn as unknown as number,
      },
    );
  }
}

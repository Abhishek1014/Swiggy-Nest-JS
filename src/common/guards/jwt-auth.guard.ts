/**
 * ============================================================================
 * jwt-auth.guard.ts — AUTHENTICATION GATE
 * ============================================================================
 * Runs on (almost) every request BEFORE the controller.
 *
 * Behaviour:
 *  1. If route has @Public() → allow through (login, health, etc.)
 *  2. Else require header: Authorization: Bearer <token>
 *  3. Verify token via JwtTokenService
 *  4. Attach payload to request.user for @CurrentUser()
 *
 * Team tip: do NOT put business logic here — only “are you logged in?”
 * ============================================================================
 */
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { JwtTokenService } from '@src/common/services/jwt-token.service';
import { IS_PUBLIC_KEY } from '@src/common/decorators/public.decorator';
import { createErrorResponse } from '@src/common/utils/common.utils';
import { RESPONSE_STATUS } from '@src/common/constants/constants';

@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(
    private readonly jwtTokenService: JwtTokenService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractTokenFromHeader(request);
    if (!token) {
      return createErrorResponse(
        RESPONSE_STATUS.UNAUTHORIZED,
        'BEARER_TOKEN_MISSING',
      );
    }

    request.user = await this.jwtTokenService.verify(token);
    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}

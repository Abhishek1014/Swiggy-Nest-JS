/**
 * ============================================================================
 * roles.guard.ts — AUTHORIZATION GATE
 * ============================================================================
 * Runs after JwtAuthGuard. Answers: “are you allowed to do this?”
 *
 * Checks (in order):
 *  1. @Public() → skip
 *  2. Authenticated user role must match request.portal
 *     (customer token cannot call admin portal routes)
 *  3. If route has @Roles(...), user.role must be in that list
 *
 * Usage on a controller method:
 *   @Roles(Role.SUPER_ADMIN, Role.SUB_ADMIN)
 * ============================================================================
 */
import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Request } from 'express';
import { ROLES_KEY } from '@src/common/decorators/roles.decorator';
import { IS_PUBLIC_KEY } from '@src/common/decorators/public.decorator';
import { createErrorResponse } from '@src/common/utils/common.utils';
import {
  PORTAL_ALLOWED_ROLES,
  RESPONSE_STATUS,
  Role,
} from '@src/common/constants/constants';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (isPublic) {
      return true;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const user = request.user;

    // Enforce portal ↔ role alignment when authenticated
    if (user?.role && request.portal) {
      const allowedForPortal = PORTAL_ALLOWED_ROLES[request.portal];
      if (!allowedForPortal?.includes(user.role)) {
        createErrorResponse(RESPONSE_STATUS.FORBIDDEN, 'ACCESS_DENIED');
      }
    }

    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    if (!user?.role || !requiredRoles.includes(user.role)) {
      createErrorResponse(RESPONSE_STATUS.FORBIDDEN, 'ACCESS_DENIED');
    }

    return true;
  }
}

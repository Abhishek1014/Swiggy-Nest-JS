import { Injectable, CanActivate, ExecutionContext } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '@src/common/decorators/roles.decorator';
import { IS_PUBLIC_KEY } from '@src/common/decorators/public.decorator';
import { createErrorResponse } from '@src/common/utils/common.utils';
import { RESPONSE_STATUS, Role } from '@src/common/constants/constants';
import { JwtPayload } from '@src/common/guards/jwt.strategy';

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

    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest<{ user?: JwtPayload }>();
    if (!user?.role || !requiredRoles.includes(user.role)) {
      createErrorResponse(RESPONSE_STATUS.FORBIDDEN, 'ACCESS_DENIED');
    }

    return true;
  }
}

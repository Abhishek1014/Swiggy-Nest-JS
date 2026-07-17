/**
 * @CurrentUser() — read JWT payload attached by JwtAuthGuard.
 *
 *   getMe(@CurrentUser() user: JwtPayload) { … }
 *   getMe(@CurrentUser('sub') userId: string) { … }
 */
import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { JwtPayload } from '@src/common/interfaces/jwt-payload.interface';

export const CurrentUser = createParamDecorator(
  (data: keyof JwtPayload | undefined, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest<{ user?: JwtPayload }>();
    const user = request.user;
    return data ? user?.[data] : user;
  },
);

import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ConfigService } from '@nestjs/config';
import { PORTAL, RESPONSE_STATUS } from '@src/common/constants/constants';
import { createErrorResponse } from '@src/common/utils/common.utils';
import { JwtPayload } from '@src/common/guards/jwt.strategy';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      portal?: PORTAL;
      user?: JwtPayload;
    }
  }
}

@Injectable()
export class CheckPortalMiddleware implements NestMiddleware {
  constructor(private readonly configService: ConfigService) {}

  use(req: Request, _res: Response, next: NextFunction) {
    const rawPortal = req.headers['x-portal'];
    const serverType = this.configService.get<string>('SERVER_TYPE') || 'app';

    const isAdmin = serverType === 'admin';
    const allowedPortals: string[] = isAdmin
      ? [PORTAL.SUPER_ADMIN, PORTAL.SUB_ADMIN]
      : [PORTAL.CUSTOMER_B2C];

    const defaultPortal = isAdmin ? PORTAL.SUPER_ADMIN : PORTAL.CUSTOMER_B2C;

    const portalValue = (
      typeof rawPortal === 'string'
        ? rawPortal.trim().toUpperCase()
        : defaultPortal
    ) as PORTAL;

    if (!allowedPortals.includes(portalValue)) {
      createErrorResponse(RESPONSE_STATUS.BAD_REQUEST, 'INVALID_PORTAL');
    }

    req.portal = portalValue;
    next();
  }
}

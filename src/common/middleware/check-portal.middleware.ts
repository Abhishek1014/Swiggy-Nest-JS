/**
 * ============================================================================
 * check-portal.middleware.ts — WHICH CLIENT IS CALLING?
 * ============================================================================
 * Reads header `x-portal` and stores it on `req.portal`.
 *
 * Rules:
 *  - SERVER_TYPE=app   → only CUSTOMER_B2C
 *  - SERVER_TYPE=admin → SUPER_ADMIN or SUB_ADMIN
 *  - Missing header    → default portal for that server type
 *
 * Runs early (middleware), before JWT/role guards.
 * ============================================================================
 */
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { ConfigService } from '@nestjs/config';
import {
  PORTAL,
  RESPONSE_STATUS,
  SERVER_TYPE,
  VALID_ADMIN_PORTALS,
  VALID_USER_PORTALS,
} from '@src/common/constants/constants';
import { createErrorResponse } from '@src/common/utils/common.utils';
import { JwtPayload } from '@src/common/interfaces/jwt-payload.interface';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      portal?: PORTAL;
      user?: JwtPayload;
      requestId?: string;
    }
  }
}

@Injectable()
export class CheckPortalMiddleware implements NestMiddleware {
  constructor(private readonly configService: ConfigService) {}

  use(req: Request, _res: Response, next: NextFunction) {
    const rawPortal = req.headers['x-portal'];
    const serverType =
      this.configService.get<string>('SERVER_TYPE') || SERVER_TYPE.APP;

    const isAdmin = serverType === SERVER_TYPE.ADMIN;
    const allowedPortals: readonly string[] = isAdmin
      ? VALID_ADMIN_PORTALS
      : VALID_USER_PORTALS;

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

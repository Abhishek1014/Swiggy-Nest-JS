/**
 * ============================================================================
 * request-id.middleware.ts — TRACE EACH REQUEST
 * ============================================================================
 * Attaches `x-request-id` to every request/response.
 * Use this ID when logging so support can correlate client reports with server logs.
 *
 * Client may send their own x-request-id; otherwise we generate a UUID.
 * ============================================================================
 */
import { Injectable, NestMiddleware } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const incoming = req.headers['x-request-id'];
    const requestId =
      typeof incoming === 'string' && incoming.trim()
        ? incoming.trim()
        : randomUUID();

    req.requestId = requestId;
    res.setHeader('x-request-id', requestId);
    next();
  }
}

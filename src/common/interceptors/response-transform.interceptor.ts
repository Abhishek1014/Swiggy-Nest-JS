import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { I18nService } from 'nestjs-i18n';
import { Request, Response } from 'express';
import { SKIP_TRANSFORM_KEY } from '@src/common/decorators/skip-transform.decorator';
import { resolveRequestLang } from '@src/common/utils/lang.utils';

export interface ApiResponse<T> {
  statusCode: number;
  message: string;
  data?: T;
}

interface MessageKeyResponse {
  messageKey: string;
  [key: string]: unknown;
}

interface MessageResponse {
  message: string;
  [key: string]: unknown;
}

/**
 * Wraps successful responses into `{ statusCode, message, data? }`
 * and translates `messageKey` via i18n.
 *
 * Use `@SkipTransform()` to bypass (e.g. health / binary downloads).
 */
@Injectable()
export class ResponseTransformInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T> | T
> {
  constructor(
    private readonly i18nService: I18nService,
    private readonly reflector: Reflector,
  ) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T> | T> {
    const skip = this.reflector.getAllAndOverride<boolean>(SKIP_TRANSFORM_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);
    if (skip) {
      return next.handle() as Observable<T>;
    }

    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const lang = resolveRequestLang(request);

    return next.handle().pipe(
      map((resData: unknown) => {
        const statusCode: number = response.statusCode ?? 200;
        let message = 'Success';
        let data: unknown = resData;

        if (resData && typeof resData === 'object') {
          if ('messageKey' in resData) {
            const payload = resData as MessageKeyResponse;
            const key = payload.messageKey;
            message = this.i18nService.translate(
              key.includes('.') ? key : `translation.${key}`,
              { lang, defaultValue: 'Success' },
            );
            const { messageKey: _messageKey, ...rest } = payload;
            void _messageKey;
            data = Object.keys(rest).length > 0 ? rest : undefined;
          } else if ('message' in resData) {
            const payload = resData as MessageResponse;
            message = payload.message;
            const { message: _message, ...rest } = payload;
            void _message;
            data = Object.keys(rest).length > 0 ? rest : undefined;
          }
        }

        return {
          statusCode,
          message,
          ...(data !== undefined ? { data: data as T } : {}),
        };
      }),
    );
  }
}

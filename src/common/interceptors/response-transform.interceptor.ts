import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { I18nService } from 'nestjs-i18n';
import { Request, Response } from 'express';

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
 * Global response interceptor — wraps every successful service response into
 * a consistent envelope and translates i18n message keys.
 *
 * Services should return:
 *   { messageKey: 'OTP_SENT_EMAIL', ...data }
 *
 * This interceptor will:
 *   1. Extract `messageKey` and translate it using the request's Accept-Language
 *   2. Place remaining properties into `data`
 *   3. Return { statusCode, message, data? }
 *
 * If the service returns a plain object without `messageKey`, `message: 'Success'`
 * (in the detected language) is used as a fallback.
 */
@Injectable()
export class ResponseTransformInterceptor<T> implements NestInterceptor<
  T,
  ApiResponse<T>
> {
  constructor(private readonly i18nService: I18nService) {}

  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<ApiResponse<T>> {
    const request = context.switchToHttp().getRequest<Request>();
    const response = context.switchToHttp().getResponse<Response>();
    const lang = this.getLang(request);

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

  private getLang(request: Request): string {
    const header = request.headers['accept-language'] || 'en';
    return header.split(',')[0].split('-')[0].trim() || 'en';
  }
}

import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { I18nService, I18nValidationException } from 'nestjs-i18n';
import { AppException } from '@src/common/exceptions/app.exception';
import { RESPONSE_STATUS } from '@src/common/constants/constants';

/**
 * Global exception filter — handles ALL exceptions with consistent response format.
 *
 * Priority order:
 *  1. AppException          → translate messageKey via i18n → 4xx/5xx JSON
 *  2. I18nValidationException → join translated validation messages → 400 JSON
 *  3. HttpException         → use exception message as-is → HTTP status JSON
 *  4. Unknown errors        → 500 Internal Server Error
 *
 * Response format (errors):
 *  { "statusCode": 400, "message": "<translated message>" }
 */
@Catch()
export class AppExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(AppExceptionFilter.name);

  constructor(private readonly i18nService: I18nService) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const lang = this.getLang(request);

    // ── 1. Our custom AppException ───────────────────────────────
    if (exception instanceof AppException) {
      const status = exception.getStatus();
      const message = this.i18nService.translate(
        exception.messageKey.includes('.')
          ? exception.messageKey
          : `translation.${exception.messageKey}`,
        {
          lang,
          defaultValue: exception.messageKey,
        },
      );

      response.status(status).json({ statusCode: status, message });
      return;
    }

    // ── 2. DTO Validation errors (from I18nValidationPipe) ────────
    if (exception instanceof I18nValidationException) {
      const status = RESPONSE_STATUS.BAD_REQUEST;
      const errors = exception.errors ?? [];

      const messages = errors.flatMap((e) =>
        Object.values(e.constraints ?? {}),
      );
      const message = messages.join(', ') || 'Validation failed';

      response.status(status).json({ statusCode: status, message });
      return;
    }

    // ── 3. Standard NestJS HttpException ─────────────────────────
    if (exception instanceof HttpException) {
      const status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      let message: string = exception.message;
      if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const res = exceptionResponse as { message?: string | string[] };
        if (Array.isArray(res.message)) {
          message = res.message.join(', ');
        } else if (typeof res.message === 'string') {
          message = res.message;
        }
      }

      response.status(status).json({ statusCode: status, message });
      return;
    }

    // ── 4. Unknown / unhandled errors ─────────────────────────────
    this.logger.error(
      'Unhandled exception',
      exception instanceof Error ? exception.stack : String(exception),
    );
    const message = this.i18nService.translate(
      'translation.SOMETHING_WENT_WRONG',
      {
        lang,
        defaultValue: 'Something went wrong',
      },
    );

    response
      .status(RESPONSE_STATUS.INTERNAL_SERVER_ERROR)
      .json({ statusCode: RESPONSE_STATUS.INTERNAL_SERVER_ERROR, message });
  }

  private getLang(request: Request): string {
    const header = (request.headers['accept-language'] as string) || 'en';
    return header.split(',')[0].split('-')[0].trim() || 'en';
  }
}

import { HttpException } from '@nestjs/common';
import { RESPONSE_STATUS } from '@src/common/constants/constants';

/**
 * Custom application exception that carries an i18n message key.
 *
 * Usage in services:
 *   throw new AppException(RESPONSE_STATUS.BAD_REQUEST, 'EMAIL_ALREADY_REGISTERED');
 *
 * The AppExceptionFilter will catch this, translate the messageKey
 * based on the request's Accept-Language header, and return a
 * consistent JSON error response.
 */
export class AppException extends HttpException {
  public readonly messageKey: string;

  constructor(status: RESPONSE_STATUS, messageKey: string) {
    super({ messageKey, statusCode: status }, status);
    this.messageKey = messageKey;
  }
}

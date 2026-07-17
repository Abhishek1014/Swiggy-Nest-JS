/**
 * Custom application exception that carries an i18n message key.
 *
 * Prefer the helper:
 *   createErrorResponse(RESPONSE_STATUS.BAD_REQUEST, 'EMAIL_ALREADY_REGISTERED');
 *
 * AppExceptionFilter catches this, translates messageKey via Accept-Language,
 * and returns { statusCode, message }.
 */
import { HttpException } from '@nestjs/common';
import { RESPONSE_STATUS } from '@src/common/constants/constants';

export class AppException extends HttpException {
  public readonly messageKey: string;

  constructor(status: RESPONSE_STATUS, messageKey: string) {
    super({ messageKey, statusCode: status }, status);
    this.messageKey = messageKey;
  }
}

import * as bcrypt from 'bcryptjs';
import { AppException } from '@src/common/exceptions/app.exception';
import { RESPONSE_STATUS } from '@src/common/constants/constants';

// ══════════════════════════════════════════════════════════════
//  RESPONSE HELPERS
//  Same concept as Altaf's createSuccessResponse / createErrorResponse
// ══════════════════════════════════════════════════════════════

/**
 * Creates a structured success response object.
 *
 * The ResponseTransformInterceptor will:
 *  - Translate `messageKey` using the request's Accept-Language
 *  - Wrap `data` into the final JSON envelope
 *
 * Usage:
 *   return createSuccessResponse('OTP_SENT_EMAIL', { otp: otpCode });
 *   return createSuccessResponse('PROFILE_FETCHED_SUCCESSFULLY', { user, profile });
 */
export const createSuccessResponse = (
  messageKey: string,
  data?: Record<string, any>,
) => ({
  messageKey,
  ...(data ?? {}),
});

/**
 * Throws an AppException with an i18n message key.
 * AppExceptionFilter catches it, translates the key, and formats the error JSON.
 *
 * NOTE: In Altaf (Express), createErrorResponse *returned* an object and
 * sendResponse() in the controller picked the HTTP status from it.
 * In NestJS we throw — the AppExceptionFilter plays the role of sendResponse().
 *
 * Usage:
 *   createErrorResponse(RESPONSE_STATUS.BAD_REQUEST, 'EMAIL_ALREADY_REGISTERED');
 *   createErrorResponse(RESPONSE_STATUS.UNAUTHORIZED, 'INVALID_CREDENTIALS');
 *   createErrorResponse(RESPONSE_STATUS.NOT_FOUND, 'USER_NOT_FOUND');
 */
export const createErrorResponse = (
  status: RESPONSE_STATUS,
  messageKey: string,
): never => {
  throw new AppException(status, messageKey);
};

// ══════════════════════════════════════════════════════════════
//  PASSWORD HELPERS
// ══════════════════════════════════════════════════════════════

/**
 * Hashes a plain text password using bcryptjs.
 */
export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

/**
 * Compares a plain text password with a hashed password.
 */
export async function comparePassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

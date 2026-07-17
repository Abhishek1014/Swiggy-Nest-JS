/**
 * ============================================================================
 * common.utils.ts — EVERYDAY HELPERS FOR SERVICES
 * ============================================================================
 * createSuccessResponse → return from service; interceptor wraps + translates
 * createErrorResponse   → throw typed AppException; filter wraps + translates
 * hashPassword / comparePassword → bcrypt helpers
 * generateOtpCode → 6-digit OTP for auth flows
 *
 * Example:
 *   return createSuccessResponse('LOGIN_SUCCESSFULLY', { accessToken });
 *   createErrorResponse(RESPONSE_STATUS.NOT_FOUND, 'USER_NOT_FOUND');
 * ============================================================================
 */
import * as bcrypt from 'bcryptjs';
import { AppException } from '@src/common/exceptions/app.exception';
import { RESPONSE_STATUS } from '@src/common/constants/constants';

export const createSuccessResponse = (
  messageKey: string,
  data?: Record<string, unknown>,
) => ({
  messageKey,
  ...(data ?? {}),
});

export const createErrorResponse = (
  status: RESPONSE_STATUS,
  messageKey: string,
): never => {
  throw new AppException(status, messageKey);
};

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function comparePassword(
  password: string,
  hash: string,
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

/** 6-digit OTP helper for auth flows */
export function generateOtpCode(length = 6): string {
  const max = 10 ** length;
  const num = Math.floor(Math.random() * max);
  return String(num).padStart(length, '0');
}

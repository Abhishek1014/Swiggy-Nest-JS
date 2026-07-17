import { RESPONSE_STATUS } from '@src/common/constants/constants';
import { createErrorResponse } from '@src/common/utils/common.utils';

type PrismaKnownError = {
  code?: string;
  meta?: { target?: string | string[] };
};

/**
 * Map common Prisma errors to AppException / i18n keys.
 * Call from catch blocks in services.
 */
export function handlePrismaError(
  error: unknown,
  fallbackKey = 'SOMETHING_WENT_WRONG',
): never {
  const prismaError = error as PrismaKnownError;

  if (prismaError?.code === 'P2002') {
    const target = Array.isArray(prismaError.meta?.target)
      ? prismaError.meta.target.join(',')
      : prismaError.meta?.target;

    if (typeof target === 'string' && target.includes('email')) {
      return createErrorResponse(
        RESPONSE_STATUS.BAD_REQUEST,
        'EMAIL_ALREADY_IN_USE',
      );
    }
    if (typeof target === 'string' && target.includes('phone')) {
      return createErrorResponse(
        RESPONSE_STATUS.BAD_REQUEST,
        'PHONE_ALREADY_IN_USE',
      );
    }
    return createErrorResponse(
      RESPONSE_STATUS.BAD_REQUEST,
      'EMAIL_ALREADY_IN_USE',
    );
  }

  if (prismaError?.code === 'P2025') {
    return createErrorResponse(RESPONSE_STATUS.NOT_FOUND, 'USER_NOT_FOUND');
  }

  return createErrorResponse(
    RESPONSE_STATUS.INTERNAL_SERVER_ERROR,
    fallbackKey,
  );
}

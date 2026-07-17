/**
 * UsersService — user profile reads/updates.
 * Always filter soft-deleted users: deletedAt: null
 */
import { Injectable } from '@nestjs/common';
import { PrismaService } from '@src/database/prisma.service';
import {
  createErrorResponse,
  createSuccessResponse,
} from '@src/common/utils/common.utils';
import { RESPONSE_STATUS } from '@src/common/constants/constants';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findFirst({
      where: { id: userId, deletedAt: null, isActive: true },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        countryCode: true,
        role: true,
        isVerified: true,
        isOnboarded: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      createErrorResponse(RESPONSE_STATUS.NOT_FOUND, 'USER_NOT_FOUND');
    }

    return createSuccessResponse('PROFILE_FETCHED_SUCCESSFULLY', { user });
  }
}

/**
 * ============================================================================
 * USERS MODULE — profile & user management
 * ============================================================================
 * Example of a protected feature module.
 * GET /api/v1/users/me uses JWT + returns the logged-in user.
 *
 * Extend with admin list/update endpoints using @Roles(Role.SUPER_ADMIN).
 * ============================================================================
 */
import { Module } from '@nestjs/common';
import { UsersController } from './users.controller';
import { UsersService } from './users.service';

@Module({
  controllers: [UsersController],
  providers: [UsersService],
  exports: [UsersService],
})
export class UsersModule {}

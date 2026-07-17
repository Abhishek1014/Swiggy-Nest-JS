/**
 * @Roles(...) — restrict a route to specific roles (used by RolesGuard).
 *
 *   @Roles(Role.SUPER_ADMIN)
 *   @Get('reports')
 *   getReports() { … }
 */
import { SetMetadata } from '@nestjs/common';
import { Role } from '@src/common/constants/constants';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);

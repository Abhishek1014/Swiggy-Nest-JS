/**
 * Shape stored inside the JWT and on request.user after JwtAuthGuard runs.
 * `sub` = user id.
 */
import { Role } from '@src/common/constants/constants';

export interface JwtPayload {
  sub: string;
  email: string | null;
  phone: string | null;
  role: Role;
}

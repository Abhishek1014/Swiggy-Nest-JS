/**
 * @Public() — skip JWT auth on this route (login, signup, health, webhooks).
 *
 *   @Public()
 *   @Post('login')
 *   login() { … }
 */
import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

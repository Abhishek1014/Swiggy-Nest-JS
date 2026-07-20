/**
 * Provides JwtTokenService app-wide so feature modules (auth, users, …)
 * can inject it without re-registering the provider in each module.
 */
import { Global, Module } from '@nestjs/common';
import { JwtTokenService } from './jwt-token.service';

@Global()
@Module({
  providers: [JwtTokenService],
  exports: [JwtTokenService],
})
export class JwtTokenModule {}

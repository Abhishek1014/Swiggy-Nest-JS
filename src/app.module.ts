/**
 * ============================================================================
 * app.module.ts — ROOT MODULE (the wiring board)
 * ============================================================================
 * Nest builds the app from modules. This is the root: it imports feature
 * modules and registers GLOBAL pieces that run on (almost) every request.
 *
 * Global pieces registered here:
 *  - ConfigModule      → validated env vars everywhere
 *  - JwtModule         → sign / verify tokens
 *  - ThrottlerGuard    → rate limiting
 *  - JwtAuthGuard      → require Bearer token (unless @Public())
 *  - RolesGuard        → enforce @Roles() + portal↔role rules
 *  - AppExceptionFilter              → consistent error JSON + i18n
 *  - ResponseTransformInterceptor    → consistent success JSON + i18n
 *  - Middleware: RequestId + CheckPortal
 *
 * Feature modules to extend:
 *  - HealthModule, AuthModule, UsersModule
 *  - Add catalog / orders / rides / payments under src/modules/ and import here
 *
 * See PROJECT_GUIDE.md for the full request flow diagram.
 * ============================================================================
 */
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { AcceptLanguageResolver, I18nModule, QueryResolver } from 'nestjs-i18n';
import * as path from 'path';
import { validate } from './config/app.config';
import { PrismaModule } from '@src/database/prisma.module';
import { AppExceptionFilter } from './common/filters/app-exception.filter';
import { ResponseTransformInterceptor } from './common/interceptors/response-transform.interceptor';
import { CheckPortalMiddleware } from './common/middleware/check-portal.middleware';
import { RequestIdMiddleware } from './common/middleware/request-id.middleware';
import { JwtTokenModule } from './common/services/jwt-token.module';
import { JwtAuthGuard } from './common/guards/jwt-auth.guard';
import { RolesGuard } from './common/guards/roles.guard';
import { HealthModule } from './modules/health/health.module';
import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { StorageModule } from './shared/storage/storage.module';
import { AppController } from './app.controller';

@Module({
  imports: [
    // Loads .env and runs validate() from config/app.config.ts
    ConfigModule.forRoot({
      isGlobal: true,
      validate,
    }),

    // JWT available app-wide (AuthService uses JwtTokenService to sign tokens)
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const expiresIn = configService.getOrThrow<string>('JWT_EXPIRES_IN');
        return {
          secret: configService.getOrThrow<string>('JWT_SECRET'),
          signOptions: {
            expiresIn: expiresIn as
              `${number}d` | `${number}h` | `${number}m` | number,
          },
        };
      },
    }),

    // 100 requests per 60 seconds per client (tune per environment)
    ThrottlerModule.forRoot([
      {
        ttl: 60_000,
        limit: 100,
      },
    ]),

    // Message translations: Accept-Language header or ?lang=en
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      fallbacks: {
        'en-*': 'en',
      },
      loaderOptions: {
        // Compiled JS is under dist/src; nest-cli assets land in dist/i18n
        path: path.join(__dirname, '../i18n'),
        watch: false,
      },
      resolvers: [
        { use: QueryResolver, options: ['lang'] },
        AcceptLanguageResolver,
      ],
    }),

    PrismaModule,
    JwtTokenModule,
    StorageModule,

    // ── Feature modules (add new product modules below) ───────────
    HealthModule,
    AuthModule,
    UsersModule,
  ],
  controllers: [AppController],
  providers: [
    // Errors → { statusCode, message }
    {
      provide: APP_FILTER,
      useClass: AppExceptionFilter,
    },

    // Success → { statusCode, message, data? }
    {
      provide: APP_INTERCEPTOR,
      useClass: ResponseTransformInterceptor,
    },

    // Order matters: throttle → auth → roles
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    // Runs BEFORE guards/controllers on every route
    consumer.apply(RequestIdMiddleware, CheckPortalMiddleware).forRoutes('*');
  }
}

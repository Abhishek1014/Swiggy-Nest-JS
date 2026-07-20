/**
 * ============================================================================
 * main.ts — APPLICATION ENTRY POINT
 * ============================================================================
 * This file starts the NestJS server. Think of it as "turning the key".
 *
 * What happens here (in order):
 *  1. Create the Nest app from AppModule
 *  2. Read env (port, SERVER_TYPE, CORS, NODE_ENV)
 *  3. Set global URL prefix: /api/v1  (health + swagger stay outside)
 *  4. Apply security (Helmet) and CORS
 *  5. Register validation pipe (rejects bad request bodies)
 *  6. Enable Swagger docs in non-production
 *  7. Listen on the configured port
 *
 * Dual server:
 *  - SERVER_TYPE=app   → consumer API  (npm run start:dev)
 *  - SERVER_TYPE=admin → admin API     (npm run start:admin:dev)
 *
 * Team tip: keep this file thin. Put business logic in modules/services.
 * ============================================================================
 */
import { Logger } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { I18nValidationPipe } from 'nestjs-i18n';
import helmet from 'helmet';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);
  const configService = app.get(ConfigService);
  const logger = new Logger('Bootstrap');

  const serverType = configService.get<string>('SERVER_TYPE') || 'app';
  const port = configService.get<number>('PORT') ?? 3000;
  const nodeEnv = configService.get<string>('NODE_ENV') || 'development';
  const corsOrigin = configService.get<string>('CORS_ORIGIN');

  // All feature routes live under /api/v1/...
  // Health + Swagger stay unprefixed for probes / docs tools.
  app.setGlobalPrefix('api/v1', {
    exclude: ['', 'health', 'api/docs', 'api/docs-json'],
  });

  // Security headers (XSS, clickjacking basics, etc.)
  app.use(helmet());

  // Browser CORS: set CORS_ORIGIN in .env for production (comma-separated).
  app.enableCors({
    origin: corsOrigin ? corsOrigin.split(',').map((o) => o.trim()) : true,
    credentials: true,
  });

  // Validates DTOs (@IsEmail, @IsString, …) and strips unknown fields.
  app.useGlobalPipes(
    new I18nValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  // Graceful shutdown on SIGTERM / SIGINT (Docker / K8s friendly).
  app.enableShutdownHooks();

  // Swagger is for local/staging only — do not expose in production.
  if (nodeEnv !== 'production') {
    const swaggerConfig = new DocumentBuilder()
      .setTitle(`API Boilerplate (${serverType})`)
      .setDescription(
        'NestJS boilerplate — dual server (app / admin), JWT, i18n, Prisma',
      )
      .setVersion('1.0')
      .addBearerAuth()
      .addApiKey({ type: 'apiKey', name: 'x-portal', in: 'header' }, 'x-portal')
      .build();

    const document = SwaggerModule.createDocument(app, swaggerConfig);
    SwaggerModule.setup('api/docs', app, document);
  }

  await app.listen(port);
  logger.log(`Server (${serverType}) listening on http://localhost:${port}`);
  if (nodeEnv !== 'production') {
    logger.log(`Swagger: http://localhost:${port}/api/docs`);
  }
}

void bootstrap();

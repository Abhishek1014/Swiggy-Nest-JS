import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import * as request from 'supertest';
import { App } from 'supertest/types';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_FILTER, APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { AcceptLanguageResolver, I18nModule, QueryResolver } from 'nestjs-i18n';
import * as path from 'path';
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { AppExceptionFilter } from './../src/common/filters/app-exception.filter';
import { ResponseTransformInterceptor } from './../src/common/interceptors/response-transform.interceptor';
import { JwtTokenService } from './../src/common/services/jwt-token.service';
import { JwtAuthGuard } from './../src/common/guards/jwt-auth.guard';
import { RolesGuard } from './../src/common/guards/roles.guard';
import { CheckPortalMiddleware } from './../src/common/middleware/check-portal.middleware';
import { RequestIdMiddleware } from './../src/common/middleware/request-id.middleware';
import { HealthController } from './../src/modules/health/health.controller';
import { HealthService } from './../src/modules/health/health.service';
import { AppController } from './../src/app.controller';
import { PrismaService } from './../src/database/prisma.service';

const mockPrisma = {
  $queryRaw: jest.fn().mockResolvedValue([{ '?column?': 1 }]),
  $connect: jest.fn(),
  $disconnect: jest.fn(),
};

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      ignoreEnvFile: true,
      load: [
        () => ({
          DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
          JWT_SECRET: 'test-secret',
          JWT_EXPIRES_IN: '1h',
          SERVER_TYPE: 'app',
          PORT: 3000,
          PORT_APP: 3000,
          PORT_ADMIN: 3001,
          NODE_ENV: 'test',
        }),
      ],
    }),
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const expiresIn = configService.getOrThrow<string>('JWT_EXPIRES_IN');
        return {
          secret: configService.getOrThrow<string>('JWT_SECRET'),
          signOptions: {
            expiresIn: expiresIn as unknown as number,
          },
        };
      },
    }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    I18nModule.forRoot({
      fallbackLanguage: 'en',
      loaderOptions: {
        path: path.join(__dirname, '../src/i18n/'),
        watch: false,
      },
      resolvers: [
        { use: QueryResolver, options: ['lang'] },
        AcceptLanguageResolver,
      ],
    }),
  ],
  controllers: [AppController, HealthController],
  providers: [
    HealthService,
    JwtTokenService,
    { provide: PrismaService, useValue: mockPrisma },
    { provide: APP_FILTER, useClass: AppExceptionFilter },
    { provide: APP_INTERCEPTOR, useClass: ResponseTransformInterceptor },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
    { provide: APP_GUARD, useClass: JwtAuthGuard },
    { provide: APP_GUARD, useClass: RolesGuard },
  ],
})
class E2eAppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer.apply(RequestIdMiddleware, CheckPortalMiddleware).forRoutes('*');
  }
}

describe('Health (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [E2eAppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET) root info', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect((res: request.Response) => {
        const body = res.body as {
          status: string;
          apiPrefix: string;
          endpoints: { health: string };
        };
        expect(body.status).toBe('UP');
        expect(body.apiPrefix).toBe('/api/v1');
        expect(body.endpoints.health).toBe('/health');
      });
  });

  it('/health (GET)', () => {
    return request(app.getHttpServer())
      .get('/health')
      .expect(200)
      .expect((res: request.Response) => {
        const body = res.body as {
          status: string;
          database: string;
          message: string;
        };
        expect(body.status).toBe('UP');
        expect(body.database).toBe('up');
        expect(body.message).toBe('API is running');
        expect(res.headers['x-request-id']).toBeDefined();
      });
  });

  afterEach(async () => {
    await app.close();
  });
});

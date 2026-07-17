# NestJS API Boilerplate

Shareable starter for **consumer apps + admin panels**: grocery, food delivery, e-commerce, taxi, and similar NestJS monoliths.

> **New to this repo?** Start with **[PROJECT_GUIDE.md](./PROJECT_GUIDE.md)** — plain-language overview, what each part does, and request/response flow diagrams.

Not a microservice template — one codebase, dual runtime (`SERVER_TYPE=app|admin`), Prisma + PostgreSQL, JWT, i18n, and a clear module layout your team can extend.

## Stack

- NestJS 11 + TypeScript
- Prisma 7 (PostgreSQL + `pg` adapter)
- JWT auth (global guard) + role / portal checks
- nestjs-i18n + standard `{ statusCode, message, data }` responses
- Swagger (non-production), Helmet, Throttling, dual-server scripts

## Quick start

```bash
# 1. Install
npm install

# 2. Env
cp .env.example .env

# 3. Database
docker compose up -d
npx prisma migrate deploy
# optional: npx prisma db seed

# 4. Run consumer API
npm run start:dev

# 5. Run admin API (separate process / port)
npm run start:admin:dev
```

- Health: `GET /health`
- API prefix: `/api/v1/...`
- Swagger: `http://localhost:3000/api/docs` (disabled when `NODE_ENV=production`)

## Headers

| Header | Purpose |
|--------|---------|
| `Authorization: Bearer <token>` | Authenticated routes |
| `x-portal` | `CUSTOMER_B2C` (app) or `SUPER_ADMIN` / `SUB_ADMIN` (admin) |
| `Accept-Language` / `?lang=` | i18n |
| `x-request-id` | Optional; echoed back if omitted generated |

## Project structure

```
src/
├── main.ts                 # Bootstrap (helmet, CORS, prefix, swagger)
├── app.module.ts           # Global wiring
├── config/                 # Env validation
├── database/               # Prisma module/service
├── common/
│   ├── constants/          # Role, Portal, OtpType, …
│   ├── decorators/         # @Public @Roles @CurrentUser @SkipTransform
│   ├── dto/                # PaginationDto
│   ├── exceptions/         # AppException
│   ├── filters/            # Global exception filter
│   ├── guards/             # JwtAuthGuard, RolesGuard
│   ├── interceptors/       # Response envelope + i18n
│   ├── interfaces/         # JwtPayload
│   ├── middleware/         # Portal + request-id
│   ├── services/           # JwtTokenService
│   └── utils/              # responses, pagination, prisma errors, OTP
├── modules/
│   ├── health/             # Liveness (+ DB check)
│   ├── auth/               # Scaffold — implement login/OTP here
│   ├── users/              # GET /users/me example
│   └── README.md           # How to add catalog/orders/rides/…
├── shared/
│   └── storage/            # Storage abstraction (S3-ready)
└── i18n/en/                # Translation keys
prisma/
├── schema.prisma           # User + Otp base models
├── migrations/
└── seed.ts
```

## Dual server model

| `SERVER_TYPE` | Default portal | Allowed roles |
|---------------|----------------|---------------|
| `app` | `CUSTOMER_B2C` | `CUSTOMER_B2C` |
| `admin` | `SUPER_ADMIN` | `SUPER_ADMIN`, `SUB_ADMIN` |

Same codebase; run two processes (or deploy two services) with different env.

## Response contract

Success:

```json
{ "statusCode": 200, "message": "…", "data": { } }
```

Error:

```json
{ "statusCode": 400, "message": "…" }
```

In services:

```ts
return createSuccessResponse('LOGIN_SUCCESSFULLY', { accessToken, user });
createErrorResponse(RESPONSE_STATUS.NOT_FOUND, 'USER_NOT_FOUND');
```

## Adding a feature module

1. `src/modules/<feature>/` with module, controller, service, `dto/`
2. Import the module in `AppModule`
3. Add Prisma models + migrate when needed
4. Add i18n keys under `src/i18n/en/translation.json`

See `src/modules/README.md` for product-specific module suggestions.

## Scripts

| Script | Description |
|--------|-------------|
| `npm run start:dev` | Consumer API watch |
| `npm run start:admin:dev` | Admin API watch |
| `npm run prisma:migrate` | `prisma migrate dev` |
| `npm run prisma:generate` | Generate client |
| `npm run test` / `test:e2e` | Unit / e2e |

## Team conventions

1. Controllers thin; logic in services.
2. Never return raw Nest exceptions for domain errors — use `AppException` / helpers.
3. Keep `Role` enum in sync between `constants.ts` and `schema.prisma`.
4. Mark public routes with `@Public()`.
5. Prefer pagination helpers for list APIs.
6. Extend `StorageService` for uploads instead of calling S3 in controllers.

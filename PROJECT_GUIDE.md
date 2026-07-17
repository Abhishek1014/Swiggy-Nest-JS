# Project Guide (Plain Language)

This document explains **what this NestJS boilerplate is**, **what each part does**, and **how a request travels through the app and back to the client**.

Read this once when you join the project. For day-to-day coding tips inside folders, also see `src/modules/README.md`.

---

## 1. What is this project?

This is a **ready-made NestJS backend starter** your team can use for apps like:

- Grocery / food delivery (Swiggy-like)
- E-commerce
- Taxi / ride booking
- Admin panel + user (mobile/web) app

It is **one codebase**, not microservices.

You can run it in two modes:

| Mode | Env value | Who uses it |
|------|-----------|-------------|
| Consumer / user API | `SERVER_TYPE=app` | Mobile/web customers |
| Admin API | `SERVER_TYPE=admin` | Admin / sub-admin panel |

Same code, different process + env. Portal and roles decide what each client is allowed to do.

---

## 2. What we already included

### Cross-cutting (works for every feature)

| Piece | Simple meaning |
|-------|----------------|
| **Config validation** | App refuses to start if required `.env` values are missing |
| **Prisma + PostgreSQL** | Database access with typed models (`User`, `Otp`) |
| **JWT auth** | Most routes need a Bearer token; login routes can be `@Public()` |
| **Roles + portal** | Checks “is this admin or customer?” and blocks mismatches |
| **i18n messages** | Success/error text comes from translation keys (easy multi-language later) |
| **Standard response shape** | Every success looks like `{ statusCode, message, data? }` |
| **Standard error shape** | Every error looks like `{ statusCode, message }` |
| **Throttling** | Limits how many requests one client can send (basic abuse protection) |
| **Helmet + CORS** | Basic HTTP security headers + browser cross-origin rules |
| **Swagger** | Interactive API docs in non-production (`/api/docs`) |
| **Request ID** | Each request gets `x-request-id` for debugging logs |
| **Health check** | `GET /health` for “is the API / DB alive?” |
| **Pagination helpers** | Shared DTO + utils for list APIs |
| **Storage abstraction** | Placeholder for file uploads (local now, S3 later) |

### Feature modules (starting points)

| Module | Status | Role |
|--------|--------|------|
| `health` | Working | Liveness / DB check |
| `auth` | Scaffold | Put login, signup, OTP, forgot-password here |
| `users` | Example working | `GET /api/v1/users/me` shows the pattern |

### Base database models

| Model | Role |
|-------|------|
| `User` | Admin or customer account (email/phone, role, flags) |
| `Otp` | One-time codes for login / signup / forgot password |
| `Role` enum | `SUPER_ADMIN`, `SUB_ADMIN`, `CUSTOMER_B2C` |

Domain tables (orders, products, rides, etc.) are **not** included — add them when you build that product.

---

## 3. Folder map (who lives where)

```
src/
├── main.ts                 → App starts here (port, swagger, security)
├── app.module.ts           → Wires everything together (root module)
├── config/                 → Reads & validates environment variables
├── database/               → Prisma connection to PostgreSQL
├── common/                 → Shared tools used by all features
│   ├── constants/          → Roles, portals, status codes
│   ├── decorators/         → @Public, @Roles, @CurrentUser, …
│   ├── dto/                → Shared request shapes (pagination)
│   ├── exceptions/         → AppException (business errors)
│   ├── filters/            → Turns errors into JSON for the client
│   ├── guards/             → Auth + role checks before controllers
│   ├── interceptors/       → Wraps successful responses
│   ├── interfaces/         → Shared TypeScript types (JWT payload)
│   ├── middleware/         → Runs first (request-id, portal)
│   ├── services/           → JwtTokenService (create/verify tokens)
│   └── utils/              → Helpers (password, pagination, Prisma errors)
├── modules/                → Feature areas (auth, users, health, …)
├── shared/                 → Shared infra (storage, later mail/SMS)
└── i18n/                   → Translation text for messages
```

**Rule of thumb**

- Put **business features** in `modules/`
- Put **reusable tools** in `common/` or `shared/`
- Keep controllers thin; put logic in services

---

## 4. Important ideas in simple words

### Portal (`x-portal` header)

Tells the API **which client type** is calling:

- User app → `CUSTOMER_B2C`
- Admin panel → `SUPER_ADMIN` or `SUB_ADMIN`

If you run `SERVER_TYPE=app`, admin portals are rejected (and vice versa).

### JWT token

After login, the API gives a token. The client sends:

```http
Authorization: Bearer <token>
```

The server reads the token, learns `userId` + `role`, and attaches that to the request as `request.user`.

### Roles

Who is allowed on a route:

```ts
@Roles(Role.SUPER_ADMIN)
```

If the user’s role is not in the list → `403 Access denied`.

### Public routes

Routes that do **not** need a token (login, signup, health):

```ts
@Public()
```

### Success / error helpers

```ts
// Success — interceptor translates messageKey and wraps data
return createSuccessResponse('LOGIN_SUCCESSFULLY', { accessToken, user });

// Error — filter translates messageKey and returns statusCode + message
createErrorResponse(RESPONSE_STATUS.NOT_FOUND, 'USER_NOT_FOUND');
```

Add new message text in `src/i18n/en/translation.json`.

---

## 5. Request → response flow

### Happy path (authenticated API call)

```mermaid
sequenceDiagram
    autonumber
    participant Client as Client (App / Admin)
    participant Main as Nest bootstrap
    participant Mid as Middleware
    participant Guards as Guards
    participant Ctrl as Controller
    participant Svc as Service
    participant DB as Prisma / PostgreSQL
    participant Inter as Response interceptor
    participant Filter as Exception filter

    Client->>Main: HTTP request<br/>/api/v1/users/me<br/>+ Authorization + x-portal
    Note over Main: Helmet, CORS, global prefix already applied

    Main->>Mid: RequestIdMiddleware
    Note over Mid: Sets x-request-id

    Mid->>Mid: CheckPortalMiddleware
    Note over Mid: Validates x-portal vs SERVER_TYPE<br/>saves req.portal

    Mid->>Guards: ThrottlerGuard
    Note over Guards: Rate limit check

    Guards->>Guards: JwtAuthGuard
    Note over Guards: Reads Bearer token<br/>verifies JWT<br/>sets req.user<br/>(skipped if @Public)

    Guards->>Guards: RolesGuard
    Note over Guards: Portal↔role match<br/>+ @Roles() check

    Guards->>Ctrl: Route handler runs
    Ctrl->>Svc: Business method
    Svc->>DB: Query / update
    DB-->>Svc: Data
    Svc-->>Ctrl: createSuccessResponse(...)
    Ctrl-->>Inter: Return value
    Inter-->>Client: { statusCode, message, data }
```

### Error path (validation / business / auth failure)

```mermaid
flowchart TD
    A[Client sends request] --> B[Middleware: request-id + portal]
    B --> C{Guards OK?}
    C -->|No token / bad role / rate limit| F[AppException or HttpException]
    C -->|Yes| D[Controller + Service]
    D --> E{Service succeeds?}
    E -->|No| F
    E -->|Yes| G[ResponseTransformInterceptor]
    G --> H[JSON success to client]
    F --> I[AppExceptionFilter]
    I --> J[Translate messageKey via i18n]
    J --> K[JSON error to client<br/>statusCode + message]
```

### Layer order (mental model)

Think of Nest like airport security + a counter:

1. **Middleware** — stamp the ticket (`request-id`, `portal`)
2. **Guards** — check ID and permission (JWT + roles)
3. **Pipes** — validate the form (DTO / body)
4. **Controller** — receive the request
5. **Service** — do the real work (+ database)
6. **Interceptor** — pack the success box nicely
7. **Filter** — if anything threw, pack the error box nicely

---

## 6. Example responses

### Success

```json
{
  "statusCode": 200,
  "message": "Profile fetched successfully",
  "data": {
    "user": {
      "id": "...",
      "email": "user@example.com",
      "role": "CUSTOMER_B2C"
    }
  }
}
```

### Error

```json
{
  "statusCode": 404,
  "message": "User not found"
}
```

---

## 7. Dual server cheat sheet

| | Consumer (`app`) | Admin (`admin`) |
|--|------------------|-----------------|
| Script | `npm run start:dev` | `npm run start:admin:dev` |
| Default port | `PORT_APP` (3000) | `PORT_ADMIN` (3001) |
| Allowed portals | `CUSTOMER_B2C` | `SUPER_ADMIN`, `SUB_ADMIN` |
| Typical roles | `CUSTOMER_B2C` | `SUPER_ADMIN`, `SUB_ADMIN` |

---

## 8. How to add a new feature (team recipe)

1. Create `src/modules/<feature>/` (module + controller + service + `dto/`)
2. Import the module in `app.module.ts`
3. Add Prisma models if you need new tables → migrate
4. Add i18n keys in `src/i18n/en/translation.json`
5. Protect routes with JWT (default) + `@Roles(...)` when needed
6. Use `createSuccessResponse` / `createErrorResponse`
7. For lists, use `PaginationDto` + `buildPaginatedResult`

Product ideas (catalog, orders, rides, payments) are listed in `src/modules/README.md`.

---

## 9. Local run checklist

```bash
cp .env.example .env
npm install
npm run docker:up
npx prisma migrate deploy
npm run start:dev
```

- Health: `GET http://localhost:3000/health`
- Docs: `http://localhost:3000/api/docs`
- API: `http://localhost:3000/api/v1/...`

---

## 10. What is intentionally not built yet

These are left for your product team:

- Full auth flows (login / OTP / signup / reset password)
- Domain modules (products, carts, orders, rides, drivers, payments)
- Redis, queues, websockets, microservices

The boilerplate gives the **pipes and rules**. You plug in the **business**.

---

## Quick reference — key files

| Need | Open this file |
|------|----------------|
| App startup | `src/main.ts` |
| Global wiring | `src/app.module.ts` |
| Env rules | `src/config/app.config.ts` |
| DB models | `prisma/schema.prisma` |
| Auth token create/verify | `src/common/services/jwt-token.service.ts` |
| Auth check | `src/common/guards/jwt-auth.guard.ts` |
| Role check | `src/common/guards/roles.guard.ts` |
| Success wrapper | `src/common/interceptors/response-transform.interceptor.ts` |
| Error wrapper | `src/common/filters/app-exception.filter.ts` |
| Message texts | `src/i18n/en/translation.json` |
| Auth feature | `src/modules/auth/` |
| Users feature | `src/modules/users/` |

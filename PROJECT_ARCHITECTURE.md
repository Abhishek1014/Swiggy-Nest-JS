# Project Architecture

## 1. Overview

This repository is a small REST API built with **NestJS 11**, **TypeScript**, and the default **Express** HTTP adapter. It demonstrates NestJS modules, dependency injection, middleware, guards, validation pipes, interceptors, controllers, services, and Jest tests.

The application has two HTTP areas:

- A root endpoint that returns `Hello World!`
- An in-memory user CRUD API under `/user`

There is no database or external service integration. User data is stored in a mutable array inside `UserService` and is reset whenever the application restarts.

## 2. Technology Stack

- Runtime: Node.js
- Framework: NestJS 11
- Language: TypeScript 5
- HTTP platform: Express
- Validation: `class-validator` and `class-transformer`
- Reactive response transformation: RxJS
- Unit and integration testing: Jest with `ts-jest`
- End-to-end HTTP testing: Supertest
- Formatting and linting: Prettier and ESLint

## 3. Directory Structure

```text
demo-project/
├── src/
│   ├── main.ts                         # Application bootstrap and global features
│   ├── app.module.ts                   # Root dependency-injection module
│   ├── app.controller.ts               # Root HTTP endpoint
│   ├── app.service.ts                  # Root business service
│   ├── guards/
│   │   ├── role.guard.ts               # Checks the role request header
│   │   └── role.guard.spec.ts
│   ├── middleware/
│   │   ├── api-key.middleware.ts       # Checks x-api-key for user routes
│   │   └── api-key.middleware.spec.ts
│   ├── user/
│   │   ├── dto/
│   │   │   ├── create-user.dto.ts      # Create request validation model
│   │   │   └── update-user.dto.ts      # Optional update fields
│   │   ├── entities/
│   │   │   └── user.entity.ts          # Placeholder; not used at runtime
│   │   ├── user.controller.ts          # User HTTP routes
│   │   ├── user.service.ts             # In-memory user business logic
│   │   ├── user.module.ts              # User feature module
│   │   ├── user.logger.ts              # Registered but currently unused logger
│   │   └── *.spec.ts
│   └── utils/
│       ├── transform.interceptor.ts     # Global success-response wrapper
│       └── transform.interceptor.spec.ts
├── test/
│   ├── app.e2e-spec.ts                 # Root endpoint end-to-end test
│   └── jest-e2e.json                    # End-to-end Jest configuration
├── package.json                         # Dependencies and npm scripts
├── nest-cli.json                        # Nest CLI build settings
├── tsconfig.json                        # TypeScript compiler settings
└── tsconfig.build.json                  # Production build exclusions
```

## 4. Module and Dependency Layout

```mermaid
flowchart TD
    Main["main.ts"] --> AppModule
    Main --> GlobalGuard["Global RoleGuard"]
    Main --> GlobalPipe["Global ValidationPipe"]
    Main --> GlobalInterceptor["Global TransformInterceptor"]

    AppModule --> AppController
    AppController --> AppService

    AppModule --> UserModule
    AppModule --> ApiKeyMiddleware
    UserModule --> UserController
    UserController --> UserService
    UserModule --> LoggerService["LoggerService (unused)"]
```

`AppModule` is the root module. It imports `UserModule`, registers `AppController` and `AppService`, and applies `ApiKeyMiddleware` to every route handled by `UserController`.

`UserModule` owns the user controller and service. Its providers are private to the module because it does not export them.

## 5. Application Bootstrap

`src/main.ts` creates the Nest application and registers:

1. A global `RoleGuard`
2. A global `ValidationPipe`
3. A global `TransformInterceptor`
4. An HTTP listener on `PORT`, defaulting to `3000`

The API therefore starts at:

```text
http://localhost:3000
```

No global route prefix, CORS policy, Swagger setup, versioning, or configuration module is currently defined.

## 6. Request Lifecycle

For a user API request, the effective flow is:

```mermaid
sequenceDiagram
    participant Client
    participant APIKey as ApiKeyMiddleware
    participant Guard as RoleGuard
    participant Pipe as ValidationPipe
    participant Controller as UserController
    participant Service as UserService
    participant Interceptor as TransformInterceptor

    Client->>APIKey: HTTP request
    APIKey->>APIKey: Require x-api-key = 1234567890
    APIKey->>Guard: next()
    Guard->>Guard: Require role = admin
    Guard->>Pipe: Allow request
    Pipe->>Controller: Validate/transform decorated inputs
    Controller->>Service: Invoke CRUD operation
    Service-->>Interceptor: Return result
    Interceptor-->>Client: Wrap successful response
```

Important details:

- `ApiKeyMiddleware` only protects routes handled by `UserController`.
- `RoleGuard` is registered globally, so it protects the root endpoint and user endpoints.
- `UserController` also declares `@UseGuards(RoleGuard)`. This is redundant because the same guard is already global.
- The interceptor only wraps successful responses. NestJS exception responses keep the framework's normal error shape.
- Middleware and guard credentials are hard-coded for demonstration purposes.

Required headers for user routes:

```http
x-api-key: 1234567890
role: admin
```

The root route only requires:

```http
role: admin
```

## 7. API Endpoints

### Root

#### `GET /`

Returns the string `Hello World!` from `AppService`. In the normally bootstrapped application, the global interceptor wraps it:

```json
{
  "statusCode": 200,
  "message": "Success",
  "data": "Hello World!"
}
```

### Users

All user routes require the `x-api-key` and `role` headers described above.

#### `POST /user`

Creates a user in the in-memory array.

Validated request body:

```json
{
  "name": "Alice",
  "email": "alice@example.com",
  "password": "optional"
}
```

Validation rules:

- `name` must be a string with at least three characters.
- `email` must be a valid email address.
- `password` and `id` have no validation decorators.

The service does not assign an ID automatically.

#### `GET /user?name=<value>`

Returns all users whose names contain the query value, using a case-insensitive comparison. Omitting `name` returns all users.

#### `GET /user/:id`

Returns one user by numeric ID. `ParseIntPipe` rejects non-numeric IDs, and the service returns `404 Not Found` when no user exists.

#### `PATCH /user/:id`

Accepts a partial `CreateUserDto`, but the service currently applies only the `name` field. The route coerces the ID with JavaScript's unary `+` operator rather than `ParseIntPipe`.

#### `DELETE /user/:id`

Deletes a user from the in-memory array. The route also coerces the ID with the unary `+` operator.

## 8. Data Model and Persistence

The active user model is the `User` interface declared in `user.service.ts`:

```text
User
├── id?: number
├── name: string
├── email: string
└── password?: string
```

`UserService` starts with eight hard-coded records. All writes affect only the running process:

- No database is configured.
- Data is lost on restart.
- Separate application processes do not share data.
- Concurrent writes have no persistence or transaction protection.
- Password values are stored and returned as plain text.

`src/user/entities/user.entity.ts` is an empty placeholder and is not connected to an ORM or to the service.

## 9. Validation and Response Shapes

The global `ValidationPipe` validates DTO-decorated controller inputs. Its current default configuration does **not** enable:

- `whitelist`, so undeclared properties are not stripped
- `forbidNonWhitelisted`, so extra properties are not rejected
- `transform`, so general automatic type conversion is not enabled

Successful controller results are wrapped by `TransformInterceptor`:

```json
{
  "statusCode": 200,
  "message": "Success",
  "data": "<controller result>"
}
```

Some service methods already return their own `message` and `data` object. Those results become nested inside the interceptor's `data` field.

## 10. Error Handling

The project relies on NestJS's default exception layer:

- Invalid API key: `401 Unauthorized`
- Missing or incorrect role: `401 Unauthorized`
- Invalid DTO input: `400 Bad Request`
- Invalid `GET /user/:id` path value: `400 Bad Request`
- Missing user: `404 Not Found`

There is no custom exception filter or centralized application-specific error format.

## 11. Testing Architecture

Unit tests live beside source files under `src/` and use the Jest configuration in `package.json`. The current tests mostly verify that controllers, services, middleware, guards, and interceptors can be instantiated. `AppController` also verifies the root service result.

The end-to-end test under `test/` creates an application from `AppModule` and tests `GET /`.

A key distinction is that the end-to-end test does not execute the bootstrap logic in `main.ts`. As a result, it does not install the global guard, pipe, or interceptor and therefore does not test the fully configured runtime request lifecycle.

## 12. Build and Run Commands

```bash
npm install
npm run start:dev   # Development with file watching
npm run build       # Compile into dist/
npm run start:prod  # Run dist/main
npm run lint        # Lint and auto-fix
npm run format      # Format source and tests
npm test            # Unit tests
npm run test:e2e    # End-to-end tests
npm run test:cov    # Unit test coverage
```

The production build excludes tests, `node_modules`, and existing build output. Nest CLI clears `dist/` before compiling.

## 13. Current Architectural Limitations

This project is suitable as a NestJS learning/demo application, but the following should be addressed before production use:

1. Move API keys, role rules, and other secrets into validated environment configuration.
2. Replace header equality checks with a real authentication and authorization design.
3. Store users in a database through a repository/data-access layer.
4. Hash passwords and never return password fields in API responses.
5. Assign stable IDs when creating users.
6. Remove the duplicate controller-level `RoleGuard` or configure guards through dependency injection.
7. Enable stricter validation options and use consistent numeric parameter pipes.
8. Standardize service return values to avoid nested response envelopes.
9. Add behavior-focused unit tests and bootstrap-aware end-to-end tests.
10. Either use or remove the placeholder entity and unused logger provider.


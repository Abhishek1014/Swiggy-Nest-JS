# Feature modules

> Full project overview + request flow: see root **[PROJECT_GUIDE.md](../../PROJECT_GUIDE.md)**.

Add domain modules under `src/modules/<name>/` following this layout:

```
src/modules/<feature>/
  <feature>.module.ts
  <feature>.controller.ts
  <feature>.service.ts
  dto/
  entities/          # optional — prefer Prisma models
```

## Suggested modules by product type

| Product | Typical modules to add |
|---------|------------------------|
| Grocery / Swiggy-like | `catalog`, `cart`, `orders`, `delivery`, `payments`, `notifications` |
| E-commerce | `catalog`, `cart`, `orders`, `payments`, `inventory`, `reviews` |
| Taxi | `rides`, `drivers`, `vehicles`, `payments`, `tracking` |
| Admin panel | extend `users`, `settings`, `documents`, `reports` |
| Consumer app | `auth`, `users`, `notifications`, domain modules above |

Wire every new module into `AppModule.imports`.

## Conventions

1. Controllers stay thin — validation via DTOs, business logic in services.
2. Use `createSuccessResponse` / `createErrorResponse` + i18n keys.
3. Protect routes with JWT (global) + `@Roles(...)` when needed.
4. Mark public routes with `@Public()` (login, signup, webhooks, health).
5. Use `PaginationDto` + `buildPaginatedResult` for list endpoints.
6. Map Prisma errors with `handlePrismaError`.

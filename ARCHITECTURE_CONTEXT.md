# ARCHITECTURE_CONTEXT

**1. High-Level System Overview**
- Backend tech stack: Node.js + TypeScript with Express 5, Prisma ORM, Zod validation, Swagger/OpenAPI (zod-to-openapi), JWT auth, and Multer for uploads. Evidence: `compu-geek-bk/package.json`, `compu-geek-bk/src/server.ts`, `compu-geek-bk/src/docs/swagger.ts`, `compu-geek-bk/src/middlewares/auth.middleware.ts`.
- Database: PostgreSQL via Prisma. Evidence: `compu-geek-bk/docker-compose.yml`, `compu-geek-bk/prisma/schema.prisma`, `compu-geek-bk/src/config/db.ts`.
- Frontend tech stack: Vite + React 19 + TypeScript, React Router, React Query, Zustand, Tailwind CSS, Zod, Axios. Evidence: `compu-geek-dashboard-ft/package.json`, `compu-geek-dashboard-ft/src/App.tsx`, `compu-geek-dashboard-ft/src/providers/ReactQueryProvider.tsx`, `compu-geek-dashboard-ft/src/store/useLoggedStore.ts`, `compu-geek-dashboard-ft/src/api/api.ts`.
- Integration and auth: Frontend calls backend REST endpoints under `/api` using Axios base URL `ENV.API_URL + '/api'`, and attaches a Bearer token from storage. Backend enforces JWT auth via middleware and permission checks. Evidence: `compu-geek-dashboard-ft/src/api/api.ts`, `compu-geek-dashboard-ft/src/config/env.ts`, `compu-geek-bk/src/middlewares/auth.middleware.ts`, `compu-geek-bk/src/server.ts`.

**2. Directory Structure & Organization**
Backend (`compu-geek-bk`) key structure:
```text
compu-geek-bk/
  src/
    config/            # env, db, paths
    docs/              # swagger setup
    middlewares/       # auth, error, upload, etc.
    modules/           # feature modules
      product/         # example module
        product.controller.ts
        product.routes.ts
        product.schema.ts
        product.service.ts
    schemas/           # shared schema helpers
    services/          # shared services
    utils/             # AppError, catchAsync, helpers
    app.ts
    server.ts
  prisma/
    schema.prisma
```
- Controllers: `src/modules/*/*.controller.ts` (e.g., `src/modules/product/product.controller.ts`).
- Services: `src/modules/*/*.service.ts` (e.g., `src/modules/product/product.service.ts`).
- Routes: `src/modules/*/*.routes.ts` (e.g., `src/modules/product/product.routes.ts`).
- DTOs and validation: `src/modules/*/*.schema.ts` with Zod types (e.g., `src/modules/product/product.schema.ts`).
- Cross-cutting concerns: `src/middlewares/` and `src/utils/` (e.g., `src/middlewares/error.middleware.ts`, `src/utils/AppError.ts`).

Frontend (`compu-geek-dashboard-ft`) key structure:
```text
compu-geek-dashboard-ft/
  src/
    api/               # Axios client
    components/        # shared UI components
    config/            # env config
    context/           # shared context
    hooks/             # shared hooks
    interfaces/        # shared types
    layouts/           # app layouts
    modules/           # feature modules
      product/
        components/
        hooks/
        interfaces/
        pages/
        routes/
        schema/
        services/
        useCases/
    pages/             # global pages (e.g., NotFound)
    providers/         # React Query provider
    router/            # app routes
    store/             # Zustand stores
    utils/             # shared utilities
    App.tsx
    main.tsx
```
- Pages: `src/modules/*/pages` and global pages in `src/pages` (e.g., `src/modules/product/pages/ProductPage.tsx`).
- Components: shared UI in `src/components` and feature UI in `src/modules/*/components`.
- Hooks: global hooks in `src/hooks` and feature hooks in `src/modules/*/hooks`.
- Services (API): `src/modules/*/services/*.ts` (e.g., `src/modules/product/services/ProductService.ts`).
- Schema and DTOs: `src/modules/*/schema/*.ts` with Zod (e.g., `src/modules/product/schema/ProductFormScheme.ts`).
- Routing: route definitions in `src/router/router.tsx` plus per-module route exports (e.g., `src/modules/product/routes/ProductRoute.tsx`).

**3. Architectural Patterns**
- Backend: Feature-based modular structure with a layered MVC-like flow: Routes -> Controller -> Service -> Prisma. Example: `product.routes.ts` -> `product.controller.ts` -> `product.service.ts` -> Prisma in `config/db.ts`. Validation uses Zod schemas, and errors flow through `catchAsync` + `globalErrorHandler` with `AppError`.
- Frontend: Feature-based modules with separation of concerns: routes/pages/components/hooks/services/schema/interfaces per module. Shared UI lives in `src/components`. Server state uses React Query, and client state uses Zustand stores. Routing is centralized via React Router.

**4. End-to-End Data Flow**
1. User action in UI triggers a hook or page logic (example: product listing) and calls a module service. Evidence: `compu-geek-dashboard-ft/src/modules/product/pages/ProductPage.tsx`, `compu-geek-dashboard-ft/src/modules/product/services/ProductService.ts`.
2. Service performs Axios request using shared client with Bearer token and loader handling. Evidence: `compu-geek-dashboard-ft/src/api/api.ts`.
3. Backend router maps request to controller. Evidence: `compu-geek-bk/src/modules/product/product.routes.ts` -> `compu-geek-bk/src/modules/product/product.controller.ts`.
4. Controller validates with Zod and delegates to service. Evidence: `compu-geek-bk/src/modules/product/product.schema.ts`, `compu-geek-bk/src/modules/product/product.controller.ts`.
5. Service executes business logic and Prisma queries, returning data. Evidence: `compu-geek-bk/src/modules/product/product.service.ts`, `compu-geek-bk/src/config/db.ts`.
6. Response returns to frontend; React Query caches and manages loading state, while Zustand stores hold session/user or UI state (e.g., loader, dialogs). Evidence: `compu-geek-dashboard-ft/src/providers/ReactQueryProvider.tsx`, `compu-geek-dashboard-ft/src/store/useLoggedStore.ts`, `compu-geek-dashboard-ft/src/store/useLoaderStore.ts`.

**5. Coding Conventions & Standards**
- Naming conventions (backend):
  `*.controller.ts`, `*.routes.ts`, `*.service.ts`, `*.schema.ts` inside each module (e.g., `src/modules/product/product.controller.ts`, `src/modules/product/product.routes.ts`, `src/modules/product/product.service.ts`, `src/modules/product/product.schema.ts`). Classes are PascalCase and methods are camelCase. Route paths are kebab-case (e.g., `/attribute-group`, `/cash-register-session`) in `src/server.ts`.
- Naming conventions (frontend):
  Components and pages are PascalCase (e.g., `src/modules/product/pages/ProductPage.tsx`), hooks start with `use*` (e.g., `src/hooks/useServerTable.ts`, `src/modules/product/hooks/useProductImageCreate.ts`), services are PascalCase classes (e.g., `src/modules/product/services/ProductService.ts`).
- Error handling:
  Backend uses `catchAsync` to funnel async errors to `globalErrorHandler`, with domain errors modeled via `AppError`. Prisma and Zod errors are normalized in `globalErrorHandler`. Evidence: `src/utils/catchAsync.ts`, `src/utils/AppError.ts`, `src/middlewares/error.middleware.ts`.
  Frontend handles HTTP errors in Axios interceptors and shows toast notifications. Evidence: `compu-geek-dashboard-ft/src/api/api.ts`.
- Typing strictness:
  Both backend and frontend are TypeScript `strict: true`. Evidence: `compu-geek-bk/tsconfig.json`, `compu-geek-dashboard-ft/tsconfig.app.json`.
  Zod schemas provide runtime validation and inferred DTO types (e.g., `src/modules/product/product.schema.ts`, `src/modules/product/schema/ProductFormScheme.ts`).
  Minimal `any` usage appears in backend service sorting logic: `Prisma.ProductOrderByWithRelationInput | any` in `src/modules/product/product.service.ts`.

**6. Implementation Guide: Adding a New Module (Example: Suppliers)**
1. Backend: Create module folder `compu-geek-bk/src/modules/supplier` and add `supplier.schema.ts` (Zod DTOs), `supplier.service.ts` (business + Prisma), `supplier.controller.ts` (validation + orchestration), and `supplier.routes.ts` (Express routes + swagger registration). Follow patterns in `src/modules/product/*`.
2. Backend: Register routes in `compu-geek-bk/src/server.ts` (e.g., `router.use('/suppliers', supplierRoutes)`) and add permission guard with `authorizePermissions('proveedores')` if needed (see `src/modules/product/product.routes.ts`).
3. Backend: Update Prisma data model in `compu-geek-bk/prisma/schema.prisma`, run migration, and add any shared utils or enums if required.
4. Frontend: Create `compu-geek-dashboard-ft/src/modules/supplier` with `components/`, `pages/`, `routes/`, `services/`, `schema/`, `interfaces/`, and `hooks/` using the product module as baseline.
5. Frontend: Implement `SupplierService` using `src/api/api.ts`, create Zod form schema and DTOs, and map API responses (see `src/modules/product/services/ProductService.ts` and `src/modules/product/schema/ProductFormScheme.ts`).
6. Frontend: Add React Query hooks for queries/mutations and wire into pages (see `src/modules/users/hooks/useUsersMutationsQuery.ts`, `src/hooks/useServerTable.ts`).
7. Frontend: Add routes to module route file and include them in `src/router/router.tsx` (see `src/modules/product/routes/ProductRoute.tsx`).
8. Frontend: Integrate navigation and permissions checks if applicable (e.g., via `src/store/usePermissionsStore.ts` or `ProtectedRoute` in `src/router/components/ProtectedRoute.tsx`).

# OrgCore Developer Guide

This document explains how `OrgCore` is structured, how requests are authorized, and how data flows between OrgCore, PostgreSQL, and the legacy ERP user API.

## 1. Purpose and Scope

`OrgCore` is the organizational-structure microservice. It stores and serves:

- Organizational units (Gerencias, Oficinas, Grupos, etc.)
- Membership assignments (who belongs to which unit, with role and validity dates)
- Time-based/historical membership queries

It does **not** own user identities. User identity/role metadata is read from the legacy ERP through `LegacyUserClient`.

## 2. Architecture Overview

The service follows a layered architecture:

- `src/domain/`
- `src/application/`
- `src/infrastructure/`
- `src/common/`

### 2.1 Domain (`src/domain`)

- `Entities`: `OrganizationalUnit`, `Membership`
- `Enums`: `UnitType`, `MemberRole`
- `Repository interfaces`: `IOrgUnitRepository`, `IMembershipRepository`
- `Domain service`: `OrgHierarchyService` (currently validates self-parent constraints)

### 2.2 Application (`src/application`)

- `Use cases (mutations)`: create unit, assign user, move unit, terminate membership
- `Queries (reads)`: organizational tree, members-at-date, user active units
- `DTO types`: input contracts for controller/use-case boundaries

### 2.3 Infrastructure (`src/infrastructure`)

- HTTP transport/controller (`src/infrastructure/transport/org.controller.ts`)
- Persistence adapters (Prisma repositories)
- External service adapter (`legacy-user.client.ts`) for ERP user API

### 2.4 Common (`src/common`)

- Security guards (`JwtAuthGuard`, `RoleGuard`)
- Authorization metadata decorator (`@RequireRoleHierarchy`)
- Role constants (`ORG_MUTATION_MIN_HIERARCHY`)

## 3. Data Model (Prisma)

Schema is in `prisma/schema.prisma`.

- `OrganizationalUnit`: tree structure via self-reference (`parentId`, `children`)
- `Membership`: `userId` references legacy ERP user ID (no FK to local user table)
- `Membership` date range (`startDate`, `endDate`) enables temporary assignments and historical views

Important: there are explicit enum mappings in Prisma repositories between domain enums and Prisma enums to avoid TypeScript type drift.

## 4. Endpoint Map and Security

Base route: `api/v1/org`

### 4.1 Public/unguarded endpoints

- `GET /tree?rootId=<uuid>`
- `GET /units/:id/members?date=YYYY-MM-DD`
- `GET /users/:legacyId/units`
- `GET /users/active?includeInactive=true|false`

These currently have no Nest guard decorators.

### 4.2 Guarded endpoints (write operations)

- `POST /units`
- `PATCH /units/:id`
- `DELETE /units/:id`
- `POST /memberships`
- `PATCH /memberships/:id/terminate`
- `PATCH /units/:id/move`

All use:

- `@UseGuards(JwtAuthGuard, RoleGuard)`
- `@RequireRoleHierarchy(ORG_MUTATION_MIN_HIERARCHY)`

So write operations require:

1. Valid JWT (HS512, verified with `JWT_SECRET`)
2. User role hierarchy from legacy ERP that is `>= ORG_MUTATION_MIN_HIERARCHY`

## 5. How Guarding Works Internally

### 5.1 `JwtAuthGuard`

File: `src/common/guards/jwt-auth.guard.ts`

- Reads `Authorization` header
- Expects `Bearer <token>`
- Verifies token with `jsonwebtoken.verify(..., { algorithms: ["HS512"] })`
- If signature verification fails and `JWT_ALLOW_DECODE_FALLBACK` is not `false`, it decodes payload id and defers effective authorization to `RoleGuard` + legacy API validation.
- Requires payload containing numeric `id`
- Injects `request.user = { id }`

Failure cases:

- Missing header -> `401`
- Invalid scheme/token -> `401`
- Missing `JWT_SECRET` -> `401`
- Invalid JWT/payload -> `401`

### 5.2 `RoleGuard`

File: `src/common/guards/role.guard.ts`

- Reads minimum hierarchy from metadata (`ROLE_HIERARCHY_KEY`)
- Uses `request.user.id` from `JwtAuthGuard`
- Calls `LegacyUserClient.getUser(user.id, authHeader)` to fetch role profile
- Compares `profile.role.hierarchy` with required minimum

Failure cases:

- No user context -> `403`
- No hierarchy in ERP response -> `403`
- Hierarchy below minimum -> `403`

If endpoint has no `@RequireRoleHierarchy`, `RoleGuard` returns `true` early.

## 6. Legacy ERP Integration

Client file: `src/infrastructure/external-services/legacy-user.client.ts`

- `getUser(id)` calls: `${LEGACY_BASE_URL}/api/v1/users/:id`
- `getActiveUsers()` calls: `${LEGACY_BASE_URL}/api/v1/users`
- `Auth forwarding strategy`: use incoming `Authorization` header if present; otherwise fallback to `LEGACY_AUTH_TOKEN`.

### Critical config rule

Set `LEGACY_BASE_URL` as host only (for example `http://172.16.10.250:8082`), **without** `/api/v1`.
The client already appends `/api/v1/...`.

If `LEGACY_BASE_URL` is empty/invalid, Axios throws `Invalid URL` and endpoint calls fail with `500`.

## 7. Request Flow (Mutation Example)

`POST /api/v1/org/memberships`

1. `JwtAuthGuard` validates JWT and sets `request.user`
2. `RoleGuard` checks required hierarchy by querying legacy ERP user profile
3. Controller maps DTO -> use case input
4. `AssignUserToUnitUseCase` enforces overlap rule in same `(userId, unitId, role)`
5. `PrismaMembershipRepository` persists assignment in PostgreSQL
6. Response returns created membership

## 8. Time-Travel / Historical Behavior

- `GET /units/:id/members?date=...` resolves memberships active at a given date (`startDate <= date` and `endDate is null OR endDate >= date`).
- `GET /users/:legacyId/units` returns memberships active **now**

This supports matrix assignments with optional end dates.

## 9. Environment Variables

See `.env.example` for baseline.

Required in practice:

- `DATABASE_URL`
- `JWT_SECRET` (must match issuer of frontend/legacy token for protected endpoints)
- `LEGACY_BASE_URL`
- `LEGACY_AUTH_TOKEN` (if not forwarding caller token)
- `PORT`
- `ORGCORE_HOST_PORT` (compose host mapping)

## 10. Local Runbook

From `OrgCore/`:

1. `docker compose up -d --build`
2. `docker compose exec orgcore-app npx prisma migrate deploy`
3. Optional seed: `docker compose exec orgcore-app npm run prisma:seed`

Health checks:

- Containers: `docker compose ps`
- Logs: `docker logs --tail 200 orgcore-app`
- Active users proxy: `curl http://localhost:3002/api/v1/org/users/active`

## 11. Common Failure Modes

### `Invalid URL` in orgcore-app logs

- Cause: `LEGACY_BASE_URL` missing/invalid inside container
- Check: `docker compose exec orgcore-app node -e "console.log(process.env.LEGACY_BASE_URL)"`

### `500` on `/api/v1/org/users/active`

- ERP unreachable from container network
- Invalid/missing `LEGACY_AUTH_TOKEN`
- Wrong `LEGACY_BASE_URL` format

### Empty directory in frontend

- Either no memberships/units in DB, or frontend still in mock mode / wrong API base URL.
- Seed root unit, create memberships, and confirm frontend env points to OrgCore API.

## 12. Current Limitations

- DTOs are TypeScript types (no runtime validation pipe/class-validator yet)
- No pagination/filtering for active users proxy
- Public read endpoints are not currently authenticated
- Error handling is mostly default Nest exception behavior

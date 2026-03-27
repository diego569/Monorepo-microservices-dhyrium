# OrgCore Implementation Plan

## 1) Project Initialization
1. Verify Node.js and npm versions compatible with NestJS (LTS recommended).
2. Initialize NestJS project (or confirm existing scaffold).
3. Enable TypeScript strict mode.
4. Install dependencies:
   - @nestjs/core, @nestjs/common, @nestjs/config, @nestjs/platform-express
   - @nestjs/axios (HttpModule)
   - jsonwebtoken
   - prisma, @prisma/client
   - class-validator, class-transformer

## 2) Docker Compose Setup (App + DB)
1. docker-compose.yml with:
   - orgcore-app service (Node.js/NestJS)
   - orgcore-db service (PostgreSQL)
2. Expose:
   - App: 3000
   - DB: 5432
3. Environment variables:
   - DATABASE_URL
   - PORT
   - JWT_SECRET (Legacy SECRET)

## 3) Database Schema (Prisma)
Prisma models (Infrastructure layer only):

- OrganizationalUnit
  - id: String @id @default(uuid())
  - name: String
  - codemap: String?
  - type: UnitType
  - parentId: String?
  - isActive: Boolean @default(true)
  - createdAt: DateTime @default(now())
  - updatedAt: DateTime @updatedAt

- Membership
  - id: String @id @default(uuid())
  - userId: Int
  - unitId: String
  - role: MemberRole
  - isPrimary: Boolean @default(false)
  - startDate: DateTime
  - endDate: DateTime?
  - createdAt: DateTime @default(now())
  - updatedAt: DateTime @updatedAt

Enums:
- UnitType: GERENCIA, OFICINA, GRUPO, ESPECIALIDAD, COMITE_TEMPORAL
- MemberRole: GERENTE, JEFE, COORDINADOR, ESPECIALISTA, ASISTENTE, APOYO

## 4) Auth Module Strategy (HS512 JWT)
1. Custom JwtAuthGuard in common/guards:
   - Extract Bearer token from Authorization header.
   - Verify using jsonwebtoken with HS512 and JWT_SECRET.
   - Expect payload: { id: number }
   - Attach to req.user.
2. No local user table required.

## 5) Endpoints to Implement
- GET /api/v1/org/tree
- GET /api/v1/org/units/:id/members?date=YYYY-MM-DD
- GET /api/v1/org/users/:legacyId/units
- POST /api/v1/org/units
- POST /api/v1/org/memberships
- PATCH /api/v1/org/memberships/:id/terminate

## 6) Step-by-Step Coding Phases
Phase 1: Setup & Database
- Create folder structure per DDD.
- Add Prisma schema + migrations.
- Configure ConfigModule and env.
- Add Docker Compose.

Phase 2: Domain Layer
- Implement entities, enums, interfaces, domain services.

Phase 3: Application Layer
- Use cases, DTOs, queries.

Phase 4: Infrastructure Layer
- Prisma repositories.
- LegacyUserClient (HttpModule).
- Controllers.

Phase 5: Security & Guards
- JwtAuthGuard (HS512).
- RoleGuard using LegacyUserClient.

Phase 6: Integrations & Testing
- Basic integration tests for endpoints.
- Validate JWT and date-based queries.

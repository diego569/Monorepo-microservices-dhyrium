# ARCHITECTURE_RULES.md

## Purpose
This document defines the non-negotiable frontend architecture standards for `frontend-erp` during the ERP strangler migration.

Goals:
- Preserve delivery speed without recreating monolith coupling.
- Keep feature teams independent and parallelizable.
- Ensure API contract fidelity with `OrgCore` and future microservices.

Scope:
- Applies to all code under `frontend-erp`.
- Binding for both human contributors and coding agents.

## Architecture Baseline
- Framework: Next.js App Router (RSC-first).
- UI: React 19, Tailwind CSS 4, Shadcn UI.
- Client state: Zustand.
- Server state and caching: TanStack Query.
- Pattern: Feature-Driven Architecture (Modular Monolith frontend).
- Migration strategy: Strangler Fig Pattern (new capabilities in `frontend-erp`, legacy routed progressively).

## Canonical Project Shape

```txt
frontend-erp/
  src/
    app/                          # Next.js routes, layouts, route groups
    components/
      ui/                         # Dumb/base Shadcn primitives only
      shared/                     # Cross-feature reusable components
    features/
      org-core/
        api/                      # Query/mutation hooks + API client adapters
        components/               # Domain-smart UI for org-core only
        types/                    # Feature-owned types from contracts
        utils/                    # Feature-owned pure helpers
        store/                    # Optional Zustand slices local to feature
      meetings/
        api/
        components/
        types/
        utils/
      legacy-erp/
        api/
        components/
        types/
        utils/
    lib/
      http/                       # Shared transport primitives, interceptors
      query/                      # Query client and key factories
      auth/                       # Auth/session helpers
    providers/                    # App-level providers composition
    config/                       # Runtime/env constants and feature flags
```

## Golden Rules

### 1) Feature-Driven Architecture (Modular Monolith)
- Every microservice/domain module MUST live under `src/features/[module]/`.
- Each feature MUST isolate domain logic using this minimum structure:
  - `api/`
  - `components/`
  - `types/`
  - `utils/`
- Optional feature-local folders are allowed (`store/`, `constants/`, `mappers/`, `hooks/`) when justified.
- Feature entrypoint pattern is recommended (`index.ts`) to expose only public surface.
- Feature internals MUST NOT be imported through deep relative traversal from outside the feature.

### 2) The Isolation Rule (Hard Boundary)
- A feature module CANNOT import components, hooks, stores, utils, mappers, or types from another feature module.
- Forbidden example:
  - `src/features/meetings/components/MeetingCard.tsx` importing from `src/features/org-core/...`.
- If two or more features need the same piece, promote it:
  - Visual/presentational => `src/components/shared/`
  - Generic behavior/helper => `src/lib/` (or `src/components/shared/hooks` if UI-centric)
- Shared promotion requires neutral naming (no domain leakage).
- Cross-feature communication happens via:
  - Route navigation.
  - Shared global contracts in `src/lib/`.
  - Backend API composition, never direct feature-to-feature imports.

### 3) Data Fetching Rule (TanStack Query Only)
- UI components MUST NEVER call `fetch`, `axios`, or any HTTP client directly.
- All server interactions MUST be encapsulated in feature-level hooks under `src/features/[module]/api/`.
- Required pattern:
  - Low-level request functions (optional) inside feature `api/client.ts`.
  - Query hooks: `useXxxQuery`, `useXxxInfiniteQuery`.
  - Mutation hooks: `useXxxMutation`.
- Query keys MUST be centralized and typed (feature-local `api/query-keys.ts` or shared factory in `src/lib/query`).
- All cache invalidation MUST happen in mutation hooks (never inside components).
- Components consume only hook outputs (`data`, `isLoading`, `error`, callbacks).

### 4) Global UI vs Feature UI
- `src/components/ui/`:
  - Contains dumb Shadcn primitives only.
  - No domain knowledge.
  - No server calls.
  - No business logic.
- `src/components/shared/`:
  - Cross-feature reusable composites.
  - Still domain-neutral.
- `src/features/[module]/components/`:
  - Domain-aware, feature-specific components.
  - Can orchestrate feature hooks, feature stores, and feature types.
- Rule of thumb:
  - If it contains domain nouns (OrgUnit, Meeting, LegacyTicket), it belongs to feature components.

## Next.js App Router Governance

### Server/Client Separation
- Default to Server Components.
- Add `"use client"` only where interactivity/browser APIs are required.
- Route-level data prefetch for SEO/initial render may occur in server layer, but client cache hydration must still map to TanStack Query boundaries.
- Providers (`QueryClientProvider`, Zustand context wrappers if needed, Theme provider) live in top-level app/provider composition.

### Routing and Layouts
- Global shell (sidebar/header/app switcher) belongs to `src/app/(shell)/layout.tsx` or equivalent route group.
- Feature pages under `src/app/...` should be thin orchestration wrappers that compose feature components.
- Avoid embedding business logic directly in route files.

## State Management Rules

### Zustand (Client State)
- Use Zustand only for client/UI state that is not server cache (panel visibility, transient filters, local workspace mode).
- Do not duplicate server entities in Zustand when TanStack Query already owns them.
- Prefer feature-local stores under `src/features/[module]/store/`.
- Promote to global store only for truly app-wide concerns (auth shell state, theme mode if not from existing provider).

### TanStack Query (Server State)
- Server entities and async lifecycle belong to TanStack Query.
- Every query/mutation must define:
  - Stable key.
  - Typed return shape.
  - Typed error handling contract.
- Retry and stale times should be configured with domain intent, not defaults everywhere.

## API Contract Fidelity (OrgCore as Source of Truth)
- `OrgCore` (`./OrgCore`) is authoritative for org/talent contracts.
- Frontend `src/features/org-core/types/` must mirror backend DTO/response semantics.
- Current base controller scope from backend:
  - `api/v1/org/tree`
  - `api/v1/org/units/:id/members`
  - `api/v1/org/users/:legacyId/units`
  - `api/v1/org/units` (POST)
  - `api/v1/org/memberships` (POST)
  - `api/v1/org/memberships/:id/terminate` (PATCH)
  - `api/v1/org/units/:id/move` (PATCH)
- Any backend contract drift requires synchronized update:
  - Feature API hook types.
  - Contract tests or schema assertions.
  - Changelog entry in PR notes.

## Migration Governance (Strangler Fig)
- Never copy legacy monolith patterns into new feature modules.
- Migrate vertical slices:
  - Route shell -> feature components -> feature hooks -> backend wiring.
- For not-yet-migrated capabilities, preserve launch/access via app launcher and isolate under `legacy-erp` feature boundaries.
- Avoid temporary shortcuts that cross boundaries; temporary code must still respect isolation.

## Import and Dependency Rules
- Use absolute imports (`@/`) consistently.
- Avoid circular dependencies; each feature should be acyclic internally where possible.
- `src/app` may import from `src/features`, `src/components`, `src/lib`, `src/providers`.
- `src/features/*` may import from `src/components/ui`, `src/components/shared`, `src/lib`.
- `src/features/*` MUST NOT import from another `src/features/*`.

## Testing and Quality Gates
- Required layers:
  - Unit tests for feature utils/mappers.
  - Hook tests for query/mutation behavior.
  - Component tests for domain interactions.
- Minimum checks before merge:
  - Typecheck passes.
  - Lint passes.
  - Contract-impacting changes reviewed against backend DTO/controller.
- Regressions in isolation/data-fetching rules block merge.

## Naming Conventions
- Feature folders use kebab-case matching backend bounded context names (`org-core`).
- Hooks: `use<Resource><Action><Query|Mutation>`.
- Query keys: tuple-based, feature-prefixed (e.g., `['org-core', 'tree', rootId]`).
- Shared components use neutral names (`EntityTable` only if generic; otherwise keep in feature).

## Definition of Done for Any Frontend Feature
- Located in correct feature folder.
- No cross-feature imports.
- No direct HTTP call from UI components.
- Query and mutation hooks implemented in feature `api/`.
- Types aligned with backend contract.
- UI primitives sourced from `components/ui` and feature smart components located correctly.
- Tests updated and passing.

## Enforcement
- These rules are mandatory, not guidelines.
- Violations must be refactored before merge.
- If an exception is proposed, it requires written ADR approval with explicit expiry date.

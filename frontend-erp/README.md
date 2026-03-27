# Frontend ERP

Next.js frontend for the ERP module in the `QV/Microservices` workspace.

Architecture and code organization are governed by [ARCHITECTURE_RULES.md](/c:/Users/Admin/Documents/Sistemas/QV/Microservices/frontend-erp/ARCHITECTURE_RULES.md).

## Requirements

- Node.js 20+ recommended
- pnpm `10.30.2` (defined in `packageManager`)

## Quick Start

From `C:\Users\Admin\Documents\Sistemas\QV\Microservices\frontend-erp`:

```bash
pnpm install
pnpm dev
```

Then open:

- `http://localhost:3000`

## Scripts

- `pnpm dev` - Run local development server (Next.js)
- `pnpm build` - Create production build
- `pnpm start` - Start production server after build
- `pnpm lint` - Run lint checks

## Environment Variables

Create `.env` from `.env.example` (or reuse existing `.env`) and define:

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
NEXT_PUBLIC_ORG_ROOT_ID=441aeb7c-8ab5-421c-8843-53ded3e57028
NEXT_PUBLIC_USE_ORG_MOCKS=false
NEXT_PUBLIC_LEGACY_ERP_URL=http://legacy-erp.local
NEXT_PUBLIC_LEGACY_LOGIN_URL=http://legacy-erp.local/#/login
NEXT_PUBLIC_ORG_AUTH_TOKEN=
```

`NEXT_PUBLIC_API_BASE_URL` must point to the new API Gateway and is used by [client.ts](/c:/Users/Admin/Documents/Sistemas/QV/Microservices/frontend-erp/src/lib/http/client.ts).

## Project Structure

Current top-level app structure:

```text
src/
├─ app/
├─ components/
├─ config/
├─ features/
├─ lib/
└─ providers/
```

Follow [ARCHITECTURE_RULES.md](/c:/Users/Admin/Documents/Sistemas/QV/Microservices/frontend-erp/ARCHITECTURE_RULES.md) for module boundaries and layering decisions.

## Verified Local Status

- Dependencies installed successfully (`pnpm install`)
- Production build passes (`pnpm build`)

If `pnpm dev` cannot reach backend data, verify API availability and the `.env` values above.

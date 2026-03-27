# API Gateway

Centralized SSO and reverse proxy for ERP microservices.

## Responsibilities

- Validates Legacy JWT (`HS512`) using `LEGACY_JWT_SECRET`.
- Hydrates user profile from Legacy ERP `GET /api/v1/users/:id`.
- Sanitizes sensitive fields (`password`, internal flags).
- Injects trusted headers to downstream services:
  - `X-User-Id`
  - `X-User-Role`
  - `X-User-Profile` (Base64 JSON)
- Proxies requests to `OrgCore` and future services.
- Exposes `GET /api/gateway/auth/me`.

## Local

```bash
npm install
npm run build
npm run start:dev
```

Create `.env` from `.env.example` before running.

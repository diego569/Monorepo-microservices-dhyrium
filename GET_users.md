# ERP API Reference — `GET /users`

> **Target Audience:** OrgCore Microservice developers  
> **Source System:** DHYRIUM ERP Backend  
> **Last Updated:** 2026-02-24

---

## Endpoint Overview

| Property        | Value                                      |
| --------------- | ------------------------------------------ |
| **Method**      | `GET`                                      |
| **URL**         | `{ERP_BASE_URL}/api/v1/users`              |
| **Auth**        | `Bearer <JWT>` (header `Authorization`)    |
| **Content-Type**| `application/json`                         |
| **Description** | Returns the full list of active users in the organization, ordered by `lastName ASC`. Results are split internally by role hierarchy (admin/mod roles first, then employees), but delivered as a single flat array. |

---

## Authentication

The request **must** include a valid JWT token issued by the ERP's `/auth/login` endpoint.

```
Authorization: Bearer <token>
```

### JWT Details

| Property      | Value                               |
| ------------- | ----------------------------------- |
| Algorithm     | `HS512`                             |
| Payload       | `{ id: number }` — the user's PK   |
| Secret env var| `SECRET`                            |

> ⚠️ The middleware (`authenticateHandler`) verifies the token, loads the full user record via `UsersServices.find(id)`, and checks that `user.status === true`. Inactive users will receive a `401`.

---

## Request

### Headers

| Header          | Required | Description                      |
| --------------- | -------- | -------------------------------- |
| `Authorization` | ✅        | `Bearer <JWT>`                   |

### Query Parameters

None.

### Request Body

None.

---

## Response

### `200 OK`

Returns a JSON array of user objects. The `password` field is **excluded** from the response.

```jsonc
[
  {
    // ---- Core User Fields ----
    "id":                    1,              // Int (PK, autoincrement)
    "status":                true,           // Boolean — account active flag
    "userType":              "REGULAR",      // Enum: "INTERINO" | "REGULAR" | "REMOTO"
    "email":                 "user@mail.com",
    "createdAt":             "2025-01-15T05:00:00.000Z",
    "updatedAt":             "2025-06-10T12:30:00.000Z",
    "contract":              ["contract_file.pdf"],  // String[] — uploaded contract filenames
    "cv":                    "cv_file.pdf",          // String | null
    "declaration":           "decl_file.pdf",        // String | null
    "withdrawalDeclaration": null,                   // String | null
    "ruc":                   "10712345678",           // String | null
    "address":               "Av. Example 123",      // String | null
    "roleId":                2,                       // Int | null — FK to Role

    // ---- Profile (1:1 relation) ----
    "profile": {
      "id":           1,
      "firstName":    "Juan",
      "lastName":     "Pérez",
      "firstNameRef": "Carlos",
      "lastNameRef":  "Gómez",
      "addressRef":   "Jr. Reference 456",
      "dni":          "72345678",        // VarChar(8), unique
      "phone":        "987654321",       // String | null, unique
      "phoneRef":     "912345678",
      "updatedAt":    "2025-06-10T12:30:00.000Z",
      "degree":       "Ingeniero",
      "description":  "Senior engineer",
      "department":   "Lima",
      "province":     "Lima",
      "district":     "Miraflores",
      "room":         "201",
      "gender":       "M",              // Enum: "M" | "F"
      "userPc":       "PC-012",
      "usuario":      null,
      "userId":       1,                // Int — FK back to Users

      // NOTE: `job` is transformed from a UUID string into a Profession object
      "job": {
        "label":  "Ingeniero Civil",
        "value":  "a1b2c3d4-...",       // UUID — profession identifier
        "amount": 3500
      }
    },

    // ---- Role (processed via MenuPoints) ----
    "role": {
      "id":   2,
      "name": "ADMIN",
      "menuPoints": [
        {
          "id":      1,
          "route":   "home",
          "title":   "Inicio",
          "typeRol": "MOD",
          "menu":    null           // SubMenu[] | null
        }
        // ... more menu entries
      ]
    },

    // ---- Offices (M:N via UserToOffice) ----
    "offices": [
      {
        "isOfficeManager": true,
        "office": {
          "id":   3,
          "name": "Gerencia"
        }
      }
    ],

    // ---- Equipment (1:1 optional) ----
    "equipment": {
      "id":            5,
      "name":          "Laptop Dell",
      "doc":           null,
      "description":   "Assigned laptop",
      "userId":        1,
      "workStationId": 2,
      "workStation": {
        "id":          2,
        "name":        "Estación A",
        "total":       10,
        "doc":         null,
        "description": null,
        "price":       "2500"
      }
    }
  }
  // ... more user objects
]
```

### Error Responses

| Status | Condition                              | Body Example                                                  |
| ------ | -------------------------------------- | ------------------------------------------------------------- |
| `401`  | Missing or invalid JWT token           | `{ "message": "¡Usted no se ha identificado!..." }`          |
| `401`  | Token owner is inactive (`status=false`)| `{ "message": "El propietario de este token ya no está disponible." }` |
| `404`  | No users found in the database         | `{ "message": "No se pudo encontrar el registro de usuarios" }` |

---

## Data Type Reference (for FK mapping)

These are the relevant ID types that **OrgCore** must use when storing foreign-key references:

| Entity       | PK Field | Type                  | Notes                         |
| ------------ | -------- | --------------------- | ----------------------------- |
| `Users`      | `id`     | `Int` (autoincrement) | Main user identifier          |
| `Role`       | `id`     | `Int` (autoincrement) | Referenced via `Users.roleId`  |
| `Office`     | `id`     | `Int` (autoincrement) | Referenced via `UserToOffice`  |
| `Profiles`   | `id`     | `Int` (autoincrement) | 1:1 with `Users` via `userId` |

---

## Business Logic Notes

1. **Ordering:** Users with role hierarchy `1–2` (admin/mod tiers) are returned first, followed by hierarchy `≥ 3` (employees). Within each group, results are sorted by `profile.lastName ASC`.

2. **Excluded users:** Three specific DNIs are hardcoded as excluded from the response (`76137511`, `71449908`, `72883345`). These are likely system/test accounts.

3. **Password stripping:** The `password` field is destructured out before the response is sent — it will **never** appear in the payload.

4. **Profession enrichment:** The raw `profile.job` field (a UUID string stored in the DB) is resolved against a local JSON file (`jsonData/professions.json`) and returned as an object `{ label, value, amount }`.

5. **Role → MenuPoints transformation:** The raw `Role` with its `menuPoints` relation is processed through `MenuPoints.getHeadersOptions()`, which maps numeric menu IDs to human-readable route/title objects with access-control metadata.

---

## Integration Example (OrgCore → ERP)

```typescript
// orgcore/src/erp/erp-client.ts
import axios from 'axios';

const ERP_BASE_URL = process.env.ERP_BASE_URL; // e.g. http://172.16.10.250:8082/api/v1

export async function fetchErpUsers(jwtToken: string) {
  const { data } = await axios.get(`${ERP_BASE_URL}/users`, {
    headers: { Authorization: `Bearer ${jwtToken}` },
  });
  return data; // UserDTO[]
}
```

---

## Related Endpoints

| Method | Path                        | Description                          |
| ------ | --------------------------- | ------------------------------------ |
| `GET`  | `/api/v1/users/:id`         | Get a single user by ID              |
| `POST` | `/api/v1/auth/login`        | Authenticate and obtain a JWT token  |
| `GET`  | `/api/v1/users/menupoints`  | Get users filtered by menu permissions |

# Contexto de Autenticación del Monolito Legacy (Dhyrium ERP)

Este documento contiene el análisis exhaustivo del sistema de autenticación, esquema de usuarios y configuración de red del monolito legacy (Express.js + Prisma). Será utilizado como guía arquitectónica para la integración del nuevo ecosistema (NestJS y Next.js) en otra máquina de la misma red local.

---

## 1. Lógica de Generación y Validación del JWT

### Generación del JWT
El archivo que gestiona la creación de tokens es `src/services/auth.services.ts`.

*   **Algoritmo de firma:** Utiliza explícitamente **`HS512`** en lugar del predeterminado.
*   **Payload:** El payload del token es muy simple y contiene únicamente el `id` del usuario (un número entero).
    *   *Ejemplo de código fuente:*
        ```typescript
        const token = jwt.sign({ id }, secret, { algorithm: 'HS512' });
        ```

### Validación del JWT
El middleware que protege las rutas es `authenticateHandler` ubicado en `src/middlewares/auth.middleware.ts`.

*   **Mecanismo de Verificación:** Los endpoints esperan el header `Authorization` con el formato `Bearer <token>`. Utiliza `jwt.verify(token, SECRET)`.
*   **Gestión del Fallback y Secret:** 
    *   El secreto está definido en las variables de entorno como `SECRET`.
    *   **⚠️ ADVERTENCIA (Fallback Hardcodeado):** Si `process.env.SECRET` no está definido en el entorno de ejecución, el sistema usará un string hardcodeado como fallback para las validaciones: `'helloWorld'` o `'patito juan'` (el servicio de autenticación tiene `'patito juan'`, pero el middleware tiene `'helloWorld'`. El middleware prevalece durante la verificación de entrada, y usa `SECRET = process.env.SECRET || 'helloWorld';`).
*   **Validación Posterior:** Una vez validadas la firma del JWT, el middleware consulta a Prisma usando el `id` (`UsersServices.find(id)`).
    *   Valida si el estatus del usuario sigue activo (`user.status`). Si es falso (suspendido o inactivo), rechaza la petición.
    *   Inyecta toda la información cruda del usuario en `res.locals.userInfo`.

---

## 2. Endpoints de Extracción de Usuario

Para que los microservicios en NestJS obtengan la identidad completa del usuario ("Diego Adolfo", "Roles", etc.), existe un endpoint ya implementado: `GET /users/:id`

*   **Ruta API:** `GET /users/:id` (Definida en `src/routes/users.routes.ts`)
*   **Cabeceras requeridas:**
    ```http
    Authorization: Bearer <token_jwt>
    ```

### Estructura del JSON que devuelve el backend legacy (Extraído de Prisma)

El servicio `UsersServices.find(id)` ensambla y devuelve este payload complejo.
Incluye los cruces entre de datos (Profile, Roles, listado de menús o módulos y asignación a oficios).

```json
{
  "id": 1,
  "status": true,
  "userType": "REGULAR",
  "email": "usuario@ejemplo.com",
  "password": "$2b$10$hashedPasswordHere", 
  "roleId": 2,
  "profile": {
    "id": 1,
    "firstName": "Diego Adolfo",
    "lastName": "Pérez",
    "dni": "72883345",
    "phone": "987654321",
    "degree": "Egresado",
    "job": "Ingeniero",
    "gender": "M",
    "userId": 1
  },
  "role": {
    "id": 2,
    "name": "ADMIN",
    "hierarchy": 2,
    "menuPoints": [
      {
        "id": 12,
        "typeRol": "MOD",
        "menuId": 5
      }
    ]
  },
  "offices": [
    {
      "officeId": 2,
      "office": {
        "name": "Oficina Central",
        "_count": {
          "users": 1
        }
      }
    }
  ],
  "isAccessReception": false
}
```
*⚠️ **ADVERTENCIA DE SEGURIDAD**: El método `UsersServices.find(id)` retorna también el string encriptado de la contraseña y otros campos internos en algunos casos, a no ser que el controlador lo limpie. La migración debería evitar copiar este anti-patrón.*

---

## 3. Esquema de Base de Datos (Prisma)

A continuación, se encuentran los modelos extractados de `prisma/schema.prisma` que definen la identidad del usuario y cómo se enlazan relacionalmente:

```prisma
model Users {
  id                    Int                     @id @default(autoincrement())
  status                Boolean                 @default(false)
  userType              UserType                @default(REGULAR)
  password              String
  email                 String                  @unique

  profile               Profiles?
  roleId                Int?
  role                  Role?                   @relation(fields: [roleId], references: [id])
  offices               UserToOffice[]

  // ... (otros campos de la base de datos)
}

model Profiles {
  id           Int      @id @default(autoincrement())
  firstName    String
  lastName     String
  dni          String   @unique @db.VarChar(8)
  phone        String?  @unique
  degree       String   @default("Egresado")
  job          String?
  gender       Gender   @default(F)
  userId       Int      @unique
  user         Users    @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model Role {
  id         Int          @id @default(autoincrement())
  name       String       @unique
  hierarchy  Int          @default(1)
  users      Users[]
  menuPoints MenuPoints[]
}

model UserToOffice {
  usersId         Int
  officeId        Int
  isOfficeManager Boolean @default(false)
  user            Users   @relation(fields: [usersId], references: [id], onDelete: Cascade)
  office          Office  @relation(fields: [officeId], references: [id], onDelete: Cascade)

  @@id([usersId, officeId])
}
```

### Relaciones:
1.  **Users ↔ Profiles:** Relación `1 a 1`. Cada usuario tiene un perfil (que incluye `dni`, `firstName`, `lastName`). Si el usuario se elimina, su perfil se elimina en cascada.
2.  **Users ↔ Role:** Relación de `1 a N` (pero invertida en el query). `Users` tiene un `roleId`. El `Role` contiene el nombre del nivel y a través de la tabla `MenuPoints` los permisos a los distintos módulos de UI del ERP legacy.
3.  **Users ↔ Office:** Relación de `Muchos a Muchos` operada por la tabla explícita relacional pre-configurada `UserToOffice`. En ella se define en qué oficinas está el usuario y además posee un boolean extra llamado `isOfficeManager`.

---

## 4. Contexto de Red y Docker

En el entorno actual preexistente, la configuración indica lo siguiente:

*   **Variables de Entorno (.env):** 
    *   `PORT = 8081` (Puerto interno del clúster Express en la misma LAN abstracta).
    *   `ROUTE = "api/v1"` (Prefijo de sufijo URL).
    *   `HOST = "172.16.10.250"`
*   **Exposición en Docker (`docker-compose.yml`):**
    ```yaml
    ports:
      - '3000:8083'
    ```

### Llamadas HTTP Internas (Comunicaciones Inter-Microservicio)
Si una máquina o container de NestJS (Ej: alojada en `192.168.1.X` o en otra LAN accesible via VPN) tuviese que interactuar con el contenedor de manera transparente para verificar el JWT, la base a solicitar desde la PC Anfitriona sería:

**URL Base:**
`http://<IP_HOST_DEL_LEGACY>:3000/api/v1`

*(El puerto expuesto en el equipo local/host por Docker con el mundo exterior o la red de área local es el **3000**, mientras que la ruta global se inyecta con prefijo según `.env` como **api/v1**).*

### Ejemplo Petición Externa Desde NestJS o C-URL:
```bash
curl -X GET 'http://<IP_HOST_DEL_LEGACY>:3000/api/v1/users/1' \
  -H "Authorization: Bearer <TUPLE_TOKEN>"
```

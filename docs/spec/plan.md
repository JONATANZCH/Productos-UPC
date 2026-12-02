# Plan técnico

## Estructura del repo
- api/ (NestJS) · web/ (Next.js) · data/productos.csv · docs/spec · ia/
- docker-compose.yml, .env, README.md

## Base de datos (TypeORM + migraciones, migrationsRun: true)
- categories(code PK varchar, name)
- subcategories(code PK varchar, category_code FK -> categories)
- products(id serial PK, source_row int UNIQUE, source_id int,
  upc_code bigint NULL con índice no único, upc_raw text,
  upc_description text, subcategory_code FK NULL, date_added timestamptz,
  updated_date timestamptz, added_by, modified_by)
- users(id, username UNIQUE, password text legible, role)
- Fechas: timestamptz; la API serializa a ISO con Z (sin milisegundos).
- La categoría de un producto se obtiene por su subcategoría.
- source_row, source_id y upc_raw son internos: no se exponen en la API.

## Módulos NestJS
- config: ConfigModule con .env
- auth: AuthController (login), JwtAuthGuard (lee Bearer o body.token y
  X-Jwt-Secret, verifica HS256), RolesGuard + decorador @Roles
- products: CRUD, DTOs con class-validator, regla de subcategoría-categoría,
  409 por UPC repetido (ignorando el propio id al editar)
- catalog: GET /categories y GET /categories/:code/subcategories
- load: servicio de carga reutilizable por script (npm run load) y POST /load
- common: filtro global de excepciones (500 con message, detail, stack),
  interceptor de fechas

## Carga (idempotente)
1. Leer el CSV tolerando filas con columnas de más (Id 118).
2. Asignar source_row (1..120) y normalizar según spec.md; acumular advertencias.
3. Upsert de categorías y subcategorías (por code).
4. Upsert de productos por source_row.
5. Upsert de los 2 usuarios.
6. Devolver resumen: categorías, subcategorías, productos, usuarios,
   advertencias.

## Endpoints
- GET /auth/login (público)
- GET /products, GET /products/:id (admin, manager). /products devuelve todos
  los registros, sin paginación.
- POST /products, PATCH /products/:id, GET /products/:id/delete (admin)
- GET /categories, GET /categories/:code/subcategories (admin, manager)
- POST /load (sin token)
- Todos con X-Jwt-Secret. Opcional: GET /health.

## Errores
- Falta X-Jwt-Secret: 400 en login, 401 en endpoints protegidos.
- 400 validación (indica el campo), 401 token, 403 rol, 404 no existe,
  409 UPC repetido.
- 500: { statusCode, message, detail, stack, path, timestamp }.
Borrado: JwtAuthGuard acepta token en body.token o Authorization (para GET /products/:id/delete).

## Frontend (Next.js App Router)
- /login: formulario, guarda token y rol en localStorage
- /products: tabla (todos los productos), detalle, formulario crear/editar,
  confirmación de borrado; botones ocultos si rol = manager
- lib/api.ts: cliente que añade X-Jwt-Secret y token (header en GET, body
  en POST/PATCH/delete)
- Validación en cliente y revisión de UPC contra el listado completo

## Variables de entorno
DATABASE_URL, JWT_SECRET, NEXT_PUBLIC_JWT_SECRET, NEXT_PUBLIC_API_URL.
JWT_EXPIRES_IN no se usa (el token no expira según el PDF).

# Catálogo de Productos UPC

Aplicación full-stack para administrar un catálogo de productos identificados por
código UPC. Carga `data/productos.csv` a PostgreSQL, expone una API REST con JWT y
roles, y ofrece un Front para consultar y administrar los productos.

## Stack
- Backend: Node.js + NestJS (TypeScript) + TypeORM, puerto 3000
- Frontend: React + Next.js, puerto 3001
- Base de datos: PostgreSQL 16 (docker-compose.yml)

## Requisitos
- Node.js 20 o 22 LTS y npm
- Docker Desktop (o Docker Engine + Compose v2)
- Puertos libres: 5432, 3000, 3001 (8080 opcional para Adminer)

## Estructura
- `api/`: API NestJS
- `web/`: Front Next.js
- `data/productos.csv`: datos de entrada
- `docs/spec/`: especificación (SDD): constitución, spec, plan y tareas
- `ia/`: documentación del uso de IA

## Variables de entorno
El archivo `.env` está incluido en el repositorio, no hay que configurar nada.
`.env.example` sirve de referencia.

| Variable | Uso |
|---|---|
| POSTGRES_DB, POSTGRES_USER, POSTGRES_PASSWORD, POSTGRES_PORT | Base de datos (docker-compose) |
| DATABASE_URL | Conexión de la API |
| JWT_SECRET | Secreto JWT usado por la API de forma auxiliar |
| NEXT_PUBLIC_JWT_SECRET | Secreto que el Front envía en X-Jwt-Secret |
| NEXT_PUBLIC_API_URL | URL de la API para el Front |

## Cómo levantar el proyecto

### 1. Base de datos
```bash
docker compose up -d
docker compose ps        # el servicio db debe estar (healthy)
```
Probar la conexión:
```bash
docker exec -it prueba-upc-db psql -U prueba -d productos_upc -c "select 1"
```
Opcional, Adminer en http://localhost:8080 (sistema PostgreSQL, servidor `db`,
usuario `prueba`, contraseña `prueba123`, base `productos_upc`):
```bash
docker compose --profile tools up -d
```

### 2. API
```bash
cd api
npm install
npm run start:dev        # [VERIFICAR] http://localhost:3000
```
Las tablas se crean al arrancar mediante migraciones. [VERIFICAR]

### 3. Carga inicial
Con la base de datos y la API configuradas:
```bash
cd api
npm run load             # [VERIFICAR]
```
También disponible como endpoint sin token:
```bash
curl -X POST http://localhost:3000/load    # [VERIFICAR]
```
La carga devuelve un resumen con categorías, subcategorías, productos y usuarios
cargados, más las advertencias de datos del CSV. Se puede ejecutar varias veces sin
duplicar información. Crea los usuarios de prueba.

### 4. Front
```bash
cd web
npm install
npm run dev -- -p 3001   # [VERIFICAR] http://localhost:3001
```

### Reiniciar desde cero
```bash
docker compose down -v
docker compose up -d
```
Luego repetir la carga inicial.

## Credenciales de prueba

| Usuario | Contraseña | Rol | Permisos |
|---|---|---|---|
| admin@prueba.local | Admin123! | admin | Consultar, crear, editar y eliminar |
| manager@prueba.local | Manager123! | manager | Solo consultar (GET) |

### Ejemplo de login
El Front envía el secreto en el header `X-Jwt-Secret`:
```bash
curl -H "X-Jwt-Secret: cambia-este-secreto" \
  "http://localhost:3000/auth/login?username=admin@prueba.local&password=Admin123!"
```
Respuesta:
```json
{ "accessToken": "<jwt>" }
```
Usar el token en consultas:
```bash
curl -H "X-Jwt-Secret: cambia-este-secreto" -H "Authorization: Bearer <jwt>" \
  http://localhost:3000/products
```
El valor del secreto debe coincidir con `NEXT_PUBLIC_JWT_SECRET` del `.env`. [VERIFICAR]
En PowerShell usar `curl.exe` en lugar de `curl`.

## Endpoints principales

| Método | Ruta | Rol |
|---|---|---|
| GET | /auth/login?username=&password= | público |
| GET | /products, /products/:id | admin, manager |
| POST | /products | admin |
| PATCH | /products/:id | admin |
| GET | /products/:id/delete | admin |
| GET | /categories, /categories/:code/subcategories | admin, manager |
| POST | /load | público |

Todas las peticiones llevan `X-Jwt-Secret`. En GET el token va en
`Authorization: Bearer`; en crear y editar va en el body (campo `token`).

## Especificación y uso de IA
- Especificación (SDD): [docs/spec](docs/spec/README.md)
- Documentación del uso de IA: [ia/README.md](ia/README.md)

## Estado de avance
Entrega con el tiempo límite. Ajusta las casillas según lo que funcione:
- [x] Especificación SDD (docs/spec/)
- [x] Base de datos, proyecto NestJS y modelo (T1, T2)
- [ ] Carga inicial del CSV (T3 a T5)
- [ ] Autenticación JWT y roles (T6, T7)
- [ ] API de productos y categorías (T8 a T12)
- [ ] Front en Next.js (T13 a T17)

Lo pendiente está especificado en docs/spec/tasks.md. Los comandos marcados con
[VERIFICAR] no se llegaron a comprobar.

## Supuestos y decisiones
[Pega aquí la sección "Supuestos y decisiones" que ya tienes, y añade la D11:
el borrado es GET y no admite body, por eso el token se acepta en Authorization.]
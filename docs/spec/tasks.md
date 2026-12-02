# Tareas (un commit por tarea)

Formato: [ ] tarea — verificación — commit

## Base
- [ ] T1 Crear proyecto NestJS en api/, conectar a PostgreSQL — arranca en :3000 —
  feat(api): inicializar NestJS con conexión a PostgreSQL
- [ ] T2 Entidades y migración (migrationsRun) — tablas creadas al arrancar —
  feat(db): modelo categorías, subcategorías, productos y usuarios

## HU-01
- [ ] T3 Servicio de carga con normalización y advertencias (D1-D6) — resumen
  con 120 productos — feat(load): carga inicial del CSV
- [ ] T4 Idempotencia por source_row y usuarios — 2ª ejecución no duplica —
  feat(load): idempotencia y usuarios iniciales
- [ ] T5 Script npm run load y POST /load — ambos funcionan —
  feat(load): comando y endpoint de carga

## HU-03
- [ ] T6 Login HS256 sin expiración con X-Jwt-Secret — 401 distinguiendo causa,
  400 sin secreto — feat(auth): login con JWT HS256
- [ ] T7 JwtAuthGuard (Bearer y body.token) y RolesGuard — 401/403 —
  feat(auth): guards de token y roles

## HU-02 / HU-04 (API)
- [ ] T8 GET /categories y subcategorías — feat(catalog): consulta de categorías
- [ ] T9 GET /products (sin paginar) y /products/:id con 404 — feat(products): consulta
- [ ] T10 POST /products con validación, 400/409, regla de subcategoría —
  feat(products): crear con validaciones
- [ ] T11 PATCH y GET /products/:id/delete — feat(products): editar y eliminar
- [ ] T12 Filtro global de errores (message, detail, stack), CORS —
  feat(api): manejo global de errores y CORS

## Front
- [ ] T13 Next.js en web/ (puerto 3001), cliente API — feat(web): base y cliente API
- [ ] T14 Login/logout con localStorage — feat(web): login y logout
- [ ] T15 Listado y detalle — feat(web): listado y detalle de productos
- [ ] T16 Formulario crear/editar con selects, validación y UPC duplicado —
  feat(web): formulario de productos
- [ ] T17 Eliminar con confirmación; ocultar acciones al manager —
  feat(web): eliminar y permisos por rol

## Cierre
- [ ] T18 README raíz (con "Supuestos y decisiones") e ia/README.md completos —
  docs: README y documentación de IA
- [ ] T19 Prueba desde cero (down -v, up, load, login, 401/403/404) — fix: ajustes finales

## Extras (solo si sobra tiempo)
- [ ] E3 Selects dependientes · E2 /health · E1 pruebas Jest
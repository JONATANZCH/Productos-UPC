# Constitución del proyecto

## Contexto
Prueba técnica "Catálogo de Productos UPC". Entrega antes de las 10:00 p. m.
(hora de El Salvador, UTC-6). Solo cuentan commits hasta esa hora.

## Stack obligatorio (no negociable)
- Backend: Node.js 20/22 + NestJS + TypeScript (puerto 3000)
- Frontend: React + Next.js (puerto 3001)
- Base de datos: PostgreSQL 16 con el docker-compose.yml entregado (puerto 5432)
- ORM: TypeORM con migraciones

## Reglas del proceso
- Repositorio público; commits incrementales con Conventional Commits.
- El .env se versiona en el repo.
- Carpeta ia/ con README.md, prompts/ y planes/. Documentar qué se aceptó,
  modificó y descartó de la IA.
- README raíz: levantar BD, API y Front; ejecutar la carga; variables de
  entorno; credenciales y ejemplo de login; sección "Supuestos y decisiones".
- Prioridad: HU-01 a HU-04. Extras (E1 tests, E2 /health, E3 selects
  dependientes) solo si lo obligatorio está completo.

## Convenciones técnicas
- Fechas: UTC ISO 8601 (YYYY-MM-DDTHH:mm:ssZ) en entrada y salida de la API.
- Campos JSON en camelCase (upcDescription, upcCode, categoryCode...).
- UpcCode: BIGINT en BD; string de 12 dígitos (padStart) en la API.
- Validación con class-validator; errores HTTP coherentes: 400, 401, 403, 404, 409.
- Error inesperado (500): devuelve mensaje técnico completo, detalle y stack
  (el PDF lo exige para soporte). Se documenta como riesgo.
- CORS abierto a cualquier origen.
- No exponer en la API los campos internos source_row, source_id ni upc_raw.

## Decisiones impuestas por el PDF (se implementan aunque no sean ideales)
- Token JWT HS256 sin expiración; el secreto llega en el header X-Jwt-Secret.
- Token en body (campo token) para crear, editar y eliminar; en
  Authorization: Bearer para GET.
- Eliminar se hace con GET /products/:id/delete.
- Contraseñas legibles desde la BD (soporte las consulta).
Cada una se documenta como riesgo en el README raíz ("Supuestos y decisiones").

## Prohibido
- Frameworks distintos de NestJS y Next.js.
- Código que no esté respaldado por una tarea de tasks.md.
- Inventar datos al cargar el CSV (ver spec.md, D2).
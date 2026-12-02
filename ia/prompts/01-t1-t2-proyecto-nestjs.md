Lee constitution.md, spec.md, plan.md y tasks.md adjuntos.
Ejecuta SOLO T1 y T2:
- T1: proyecto NestJS en api/ (TypeScript), ConfigModule leyendo el .env de la raíz
  del repo, TypeORM con DATABASE_URL, puerto 3000.
- T2: entidades Category, SubCategory, Product y User según plan.md (incluye
  source_row, source_id, upc_raw, upc_code bigint nullable) y una migración
  con migrationsRun: true.
No implementes carga, auth ni endpoints. No agregues dependencias fuera de
NestJS, TypeORM, pg, class-validator y class-transformer.
Al terminar, dime los comandos para arrancar y cómo verificar que las tablas
se crearon en PostgreSQL.
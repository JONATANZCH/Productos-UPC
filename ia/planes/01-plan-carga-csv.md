# Plan de carga del CSV

Sin dependencias nuevas. Parser propio: respeta comillas y `""`. Si una fila queda con más de 9 columnas, lo que sobra se une con coma a la descripción (Id 118). `source_row` es 1..120, sin contar el encabezado.

## Pasos
1. Parsear `data/productos.csv` y normalizar cada fila. Acumular advertencias.
2. En una transacción: upsert de categorías y subcategorías por `code`, de productos por `source_row` y de los dos usuarios por `username`.
3. Devolver los conteos de la base y la lista de advertencias.
4. Exponer el mismo servicio en `POST /load` (sin token) y en `npm run load`.

## Archivos
- `api/src/load/csv.ts` — parser y normalización pura
- `api/src/load/csv.spec.ts`
- `api/src/load/load.service.ts`
- `api/src/load/load.controller.ts` — `POST /load`
- `api/src/load/load.module.ts`
- `api/src/load/load-command.ts` — entrada de `npm run load`
- `api/src/app.module.ts` — importar el módulo
- `api/package.json` — script `load`

## Normalización
- Códigos de categoría y subcategoría en mayúsculas (`lac` → `LAC`). El nombre de la categoría es el código.
- `upc_raw` guarda el texto de la celda. `upc_code` solo si, tras `trim`, quedan 12 dígitos. Si no, queda NULL.
- Categoría vacía con subcategoría: se infiere del prefijo anterior al guion (`LIM-PAP` → `LIM`).
- Categoría distinta del prefijo de la subcategoría: se reemplaza por ese prefijo.
- Subcategoría vacía: el producto queda con FK nula. La categoría indicada sí se guarda.
- Fechas ISO con `Z` se aceptan. `dd/MM/yyyy HH:mm` se interpreta como UTC.
- Los UPC repetidos se cargan todos. No hay restricción única en base.

## Anomalías D1–D6
- D1. Id de CSV repetido (2 y 50, incluida la fila 2 idéntica): se cargan las 120 filas. La idempotencia usa `source_row`. Advertencia en cada Id ya visto.
- D2. UPC que no queda en 12 dígitos (Id 103, 104, 105): `upc_code` NULL, `upc_raw` original, advertencia. No se inventan dígitos. Id 107 solo pierde espacios.
- D3. Id 112, `BEB` con `LAC-LEC`: la categoría pasa a `LAC`. Advertencia.
- D4. Id 114 sin subcategoría: FK nula. Advertencia.
- D5. Id 111 con descripción vacía: se guarda vacía. No se descarta la fila.
- D6. Id 117 con `UpdatedDate` anterior a `DateAdded`: se guardan tal cual. Advertencia.

## Resumen
`{ categories, subcategories, products, users, warnings }`. La segunda ejecución deja los mismos conteos (120 productos y 2 usuarios: `admin@prueba.local` / `Admin123!` / admin y `manager@prueba.local` / `Manager123!` / manager, contraseña en texto).

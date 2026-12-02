# Prompt T3-T5: carga inicial del CSV

Lee constitution.md, spec.md, plan.md y tasks.md adjuntos.
Paso 1: antes de escribir código, crea el archivo ia/planes/01-plan-carga-csv.md con un
plan breve (pasos, archivos a crear, manejo de las anomalías D1-D6). No lo cambies después.
Paso 2: ejecuta T3, T4 y T5 siguiendo ese plan:
- Servicio de carga de data/productos.csv (tolerar la fila con columnas de más, normalizar,
  advertencias), idempotente por source_row, que crea los usuarios
  admin@prueba.local / Admin123! (admin) y manager@prueba.local / Manager123! (manager).
- Script npm run load en api/ y POST /load sin token.
- Devuelve resumen con categorías, subcategorías, productos, usuarios y advertencias.
No implementes auth ni endpoints de productos. No agregues dependencias fuera de lo
indicado en la constitución, salvo un parser CSV si es necesario.

## Resultado
Plan en ia/planes/01-plan-carga-csv.md. La carga devolvió 5 categorías, 17 subcategorías,
120 productos y 2 usuarios, con 9 advertencias. La segunda ejecución no duplicó.
[Añade aquí qué revisaste y qué corregiste.]
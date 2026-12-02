# Especificación funcional

## Objetivo
Cargar data/productos.csv a PostgreSQL, exponer una API para gestionar
productos y ofrecer un Front donde usuarios autenticados consulten y
administren el catálogo.

## Modelo de dominio
Categoría 1—N SubCategoría 1—N Producto. Un producto pertenece a una sola
subcategoría; la subcategoría pertenece a una sola categoría.

## Roles
- admin: consultar, crear, editar y eliminar.
- manager: solo consultar (GET). Cualquier escritura devuelve 403 en la API
  y el Front oculta crear/editar/eliminar.

## Usuarios iniciales (creados por la carga)
- admin@prueba.local / Admin123! (admin)
- manager@prueba.local / Manager123! (manager)

## HU-01 Carga inicial
- CA1 Desde una categoría se conocen sus subcategorías; desde una subcategoría
  sus productos y su categoría.
- CA2 Cada producto pertenece a una sola subcategoría.
- CA3 Se cargan todas las filas del CSV (120 filas de datos).
- CA4 La carga devuelve un resumen: categorías, subcategorías, productos y
  usuarios cargados, más la lista de advertencias.
- CA5 Ejecutarla de nuevo no duplica información.
- CA6 Al terminar existen admin y manager.
- Un comando documentado en el README: npm run load (en /api).

## HU-02 CRUD de productos
- CA1 Tabla con todos los productos: upcDescription, upcCode, categoría,
  subcategoría, fecha de alta y de modificación.
- CA2 Detalle con toda la información.
- CA3 Id inexistente en consultar/editar/eliminar: 404 con mensaje claro.
- CA4 upcCode, categoryCode y subCategoryCode obligatorios al crear y editar;
  validado en Front y API (400) indicando el campo.
- CA5 upcCode repetido: no se guarda (409). El Front, antes de enviar, obtiene
  el listado completo y revisa si el código ya existe.
- CA6 Selects de categoría y subcategoría; la subcategoría debe pertenecer
  a la categoría (validado en API).
- CA7 El formulario envía también dateAdded, addedBy, updatedDate y modifiedBy
  tal como el usuario los ve; tras guardar hay confirmación y listado actualizado.
- CA8 Eliminar pide confirmación y el producto desaparece del listado.
- CA9 Crear/editar/eliminar envían el token en el body (campo token).
- CA10 Un error inesperado devuelve el mensaje técnico completo con detalle.

## HU-03 Autenticación
- CA1 GET /auth/login?username=&password= con header X-Jwt-Secret devuelve
  { accessToken }: JWT HS256 firmado con el secreto recibido, con el rol, sin exp.
- CA2 Credenciales inválidas: 401 indicando "usuario no existe" o
  "contraseña incorrecta".
- CA3 Productos/categorías sin token o con token inválido: 401.
- CA4 El Front guarda el token en localStorage y envía token y X-Jwt-Secret
  en cada petición.
- CA5 Manager intentando crear/editar/eliminar: 403.
- CA6 Logout: descarta el token y vuelve al login.
- El JWT_SECRET del Front está en NEXT_PUBLIC_JWT_SECRET.

## HU-04 Consulta (manager)
- CA1 Listado con los mismos campos que HU-02 CA1.
- CA2 Detalle accesible.
- CA3 No se muestran crear, editar ni eliminar.
- CA4 La API devuelve 403 en escrituras (no basta con ocultar en el Front).

## Calidad de datos del CSV (decisiones tomadas)
El CSV es la fuente oficial: se cargan las 120 filas. Se conserva el valor
original de lo que se corrige y no se inventan datos. Anomalías y tratamiento:

- Id duplicado (2 y 50) y fila 2 idéntica repetida: se cargan ambas. La
  idempotencia usa source_row (número de fila del archivo, asignado por la
  carga), no el Id del CSV, que se guarda en source_id.
- UPC duplicado (731135748917 en Id 9 y 101; 778100434956 en Id 2 x2): se
  cargan todas. La unicidad se exige en la API (crear/editar), no como
  restricción de BD, para no perder filas.
- UPC inválido (Id 103 con 11 dígitos, 104 "4.24E+11", 105 con letra O,
  107 con espacios): se guarda el texto original en upc_raw. Solo se aplica
  trim (Id 107). Si no queda un número de 12 dígitos (103, 104, 105),
  upc_code queda NULL y se reporta en el resumen. No se inventan dígitos.
- Descripción vacía (Id 111): se carga vacía.
- Categoría en minúscula ("lac"): se normaliza a mayúsculas.
- Categoría vacía con subcategoría (Id 113): se infiere la categoría de la
  subcategoría (LIM-PAP -> LIM).
- Subcategoría vacía (Id 114): el producto queda sin subcategoría (FK nullable).
  Al editarlo, la subcategoría pasa a ser obligatoria (HU-02 CA4).
- Categoría y subcategoría incoherentes (Id 112, BEB con LAC-LEC): la
  categoría se deriva de la subcategoría (LAC). Se reporta advertencia.
- Fecha con formato dd/MM/yyyy HH:mm (Id 116): se parsea y convierte a UTC ISO.
- UpdatedDate anterior a DateAdded (Id 117): se carga tal cual con advertencia.
- Descripción con coma sin comillas (Id 118): la fila tiene columnas de más;
  se unen con coma las sobrantes en la descripción
  ("Cereal Maíz Azucarado 500g, Pack 2").
- Nombres de categoría: el CSV solo trae códigos; el nombre = el código.

## Registro de decisiones

| # | Tema | Decisión | Motivo |
|---|---|---|---|
| D1 | Fila Id 2 repetida (idéntica) | Cargar las 120 filas con advertencia | El PDF exige no perder ninguna fila |
| D2 | UPC de 11 dígitos (Id 103) | upc_code NULL, upc_raw conservado, advertencia | No inventar datos |
| D3 | Id 112, categoría BEB con subcategoría LAC-LEC | Categoría derivada de la subcategoría (LAC) | El producto no tiene FK propia a categoría |
| D4 | Id 114 sin subcategoría | FK nullable; obligatoria al editar | Es dato legado; la regla aplica a altas y ediciones |
| D5 | Id 111 descripción vacía | Se carga vacía | No se pierde la fila |
| D6 | Id 117 fechas invertidas | Se carga tal cual con advertencia | El CSV es la fuente oficial |
| D7 | Migraciones | TypeORM con migrationsRun: true; si se complica, synchronize documentado | Reproducibilidad (DoD HU-01) |
| D8 | Error 500 | Respuesta con message, detail y stack | El PDF lo exige (HU-02 CA10); riesgo documentado |
| D9 | Falta X-Jwt-Secret | 400 en login, 401 en endpoints protegidos | Semántica HTTP |
| D10 | GET /products | Sin paginación | El Front revisa el UPC contra el listado completo |
| D11 | Token en el borrado (GET no admite body) | El guard acepta el token en el body o en Authorization: Bearer; el Front lo envía en el header al eliminar | Limitación técnica de GET; se documenta como desviación de HU-02 CA9 |

## Fuera de alcance
CRUD de categorías y subcategorías; administración de usuarios desde el Front.
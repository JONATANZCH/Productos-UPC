# Uso de IA en la prueba

## Herramientas
- Chat de IA (Perplexity): apoyo en la planificación y en el borrador de la spec SDD.
- Cursor (plan gratuito): implementación del código por tareas.

## Metodología
Spec-Driven Development: constitution -> spec -> plan -> tasks -> código.
La especificación final está en docs/spec/. Cada tarea se pidió a Cursor con la spec
adjunta y se revisó el diff antes de hacer commit.

## Prompts y planes
- prompts/: prompts enviados a Cursor, numerados.
- planes/: planes generados por Cursor antes de programar (si los hubo).

## Qué acepté, modifiqué y descarté

| Qué | Decisión | Por qué |
|---|---|---|
| Duplicar la spec en docs/spec/ e ia/planes/ | Descartado | Crea archivos que se desincronizan |
| source_row como clave de idempotencia | Aceptado | El Id y el UPC del CSV se repiten |
| Rellenar con ceros el UPC de 11 dígitos (Id 103) | Descartado (D2) | Inventa datos; queda NULL y se conserva upc_raw |
| Staging table para la carga | Descartado | Costo en tiempo; se documenta como mejora |
| Error 500 con stack | Aceptado con riesgo (D8) | Lo exige el PDF |
| Token en body para el borrado por GET | Modificado (D11) | GET no admite body; se acepta en Authorization |
| Conteo de subcategorías (17) | Verificado | Comprobé contra el CSV: 19 valores distintos menos la vacía (Id 114) y `lac-yog`, que normaliza a `LAC-YOG`. La carga es correcta |

## Limitaciones
Por tiempo, no se completó todo lo planeado. Ver "Estado de avance" en el README raíz.
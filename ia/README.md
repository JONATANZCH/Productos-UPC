# Uso de IA en la prueba

## Herramientas
- Chat de IA (Perplexity): apoyo en la planificación y en el borrador de la spec.
- Cursor: implementación del código por tareas.

## Metodología
Spec-Driven Development: constitution -> spec -> plan -> tasks -> código.
Cada tarea se pidió a la IA con la spec como contexto y se revisó el diff.

## Estructura
- prompts/: prompts usados (uno por archivo, numerados).
- planes/: borradores originales generados por la IA.
- docs/spec/: versión final vigente que sigo.

## Qué acepté, modifiqué y descarté

| Qué | Decisión | Por qué |
|---|---|---|
| Estructura docs/spec + ia/planes duplicando archivos | Descartado | Duplicaba y se desincronizaría; ahora ia/planes guarda solo borradores originales |
| source_row como clave de idempotencia | Aceptado | El Id del CSV está repetido y el UPC también |
| Id 103: rellenar con ceros el UPC de 11 dígitos | Modificado (D2) | Inventa datos; upc_code queda NULL y se conserva upc_raw |
| Staging table para la carga (enfoque "producción") | Descartado | Costo en tiempo sin cambiar el resultado evaluado; se documenta como mejora |
| Error 500 con stack completo | Aceptado con riesgo (D8) | El PDF lo exige; se documenta como riesgo de seguridad |
| [Agrega lo que cambies al revisar el código generado] | | |

## Revisión de lo generado
[Anota hallazgos reales: errores que detectaste en el código de la IA y cómo los corregiste.]
# docs/spec — Especificación (Spec-Driven Development)

## Qué es esta carpeta
Contiene la especificación del proyecto: qué se construye, cómo y en qué orden.
En Spec-Driven Development (SDD) la spec se escribe antes que el código y es
la fuente de verdad. La IA genera código a partir de ella y yo reviso el
resultado contra ella.

## Por qué está aquí
- No es parte de la aplicación y no se despliega a producción.
- Es documentación de desarrollo. Vive en el repo para que cualquier persona
  (o agente de IA) entienda las decisiones y el alcance sin leer todo el código.
- La prueba técnica no la exige. La añadí por la metodología de trabajo.

## Cómo se usa con IA
En cada tarea se da a la IA como contexto: constitution.md + spec.md + plan.md
+ la tarea concreta de tasks.md. Después reviso el diff contra la spec.

## Archivos (orden de lectura)
1. constitution.md — reglas fijas y restricciones. No cambian.
2. spec.md — qué debe hacer el sistema (historias, criterios) y el registro
   de decisiones (D1–D10) sobre los datos y ambigüedades del PDF.
3. plan.md — cómo se construye (arquitectura, datos, endpoints).
4. tasks.md — tareas pequeñas, una por commit.

## Relación con otros documentos
- docs/spec/ = versión final y vigente que sigo.
- ia/planes/ = borradores originales generados por la IA.
- ia/README.md = qué acepté, modifiqué y descarté entre ambas versiones.
- README.md (raíz) = sección "Supuestos y decisiones" para el evaluador.
Si la spec cambia durante el desarrollo, se actualiza aquí primero y luego el código.
Lee constitution.md, spec.md, plan.md y tasks.md adjuntos.
Paso 1: antes de escribir código, crea ia/planes/02-plan-auth.md con un plan breve
(archivos, flujo del login y de los guards). No lo cambies después.
Paso 2: ejecuta T6 y T7:
- GET /auth/login?username=&password= que lee el header X-Jwt-Secret y devuelve
  { accessToken }: JWT HS256 firmado con ese secreto, con el rol, SIN expiración.
  401 distinguiendo "usuario no existe" y "contraseña incorrecta"; 400 si falta
  X-Jwt-Secret.
- JwtAuthGuard: toma el token de Authorization: Bearer o de body.token, y el secreto
  de X-Jwt-Secret; 401 si falta o es inválido (en endpoints protegidos).
- RolesGuard con decorador @Roles: 403 si el rol no está permitido.
- CORS abierto a cualquier origen.
No implementes endpoints de productos ni de categorías. Usa solo @nestjs/jwt o
jsonwebtoken como dependencia nueva.
Al terminar, dame los curl para probar: login admin, login con contraseña incorrecta,
login con usuario inexistente, y un endpoint protegido sin token.
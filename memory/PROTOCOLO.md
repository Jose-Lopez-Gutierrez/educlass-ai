# Protocolo de memoria (time-machine)

## Reglas para guardar memoria
Guarda memoria cuando ocurra algo de esto:
1. **Hecho nuevo** sobre el sistema, hardware, o preferencias de José.
2. **Decisión importante** con su razón (para no repetirla o revertirla sin saber).
3. **Aprendizaje/lección** (bug, truco, comando que funciona).
4. **Contexto de sesión** que una sesión futura necesitará.

## Formato
En `MEMORIA.md`, bajo `### YYYY-MM-DD`, agrega líneas:
- `- [hecho] ...`
- `- [decisión] ...`
- `- [aprendizaje] ...`
- `- [contexto] ...`

Detalles largos → `categorias/<tema>.md`.

## Cuándo escribir
- **Antes** de empezar una tarea grande: lee MEMORIA.md + categorías relevantes.
- **Durante**: si aprendes algo crítico, escribe al momento.
- **Al final** de la sesión: resumen de lo hecho, decisiones y pendientes.

## Qué NO guardar
- Secretos/credenciales (en `.gitignore`, y en `memory/` tampoco)
- Contenido trivial (comandos de una sola vez)
- Datos personales de terceros innecesarios

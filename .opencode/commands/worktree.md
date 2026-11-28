---
description: Crea un worktree local con un nombre derivado del contexto
---

Determina internamente un nombre corto y descriptivo para un worktree a partir de este contexto: $ARGUMENTS
Analiza el argumento(puede contener espacios) y deriva un nombre corto en kebab-case (minúsculas, sin sin espacios ni acentos) que reprecente el contexto.
Reglas del nombre: minúsculas, palabras separadas por guiones, sin espacios, barras ni caracteres especiales; 2 a 4 palabras; solo ASCII.

Ejecuta con la herramienta de shell exactamente este comando y nada más:

`git worktree add .worktrees/<nombre-elegido>`

No cambies de directorio, no ejecutes otros comandos, no modifiques archivos, no expliques el resultado ni hagas nada adicional.

Si los argumentos son muy largos simplificalos a un nombre significativo.
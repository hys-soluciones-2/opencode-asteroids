# Asteroids

Clon del clásico arcade **Asteroids** implementado en canvas HTML5 puro, sin dependencias ni bundler.

## Descripción

Nave espacial en un campo de asteroides con envolvimiento de bordes (el espacio es toroidal). Destruye asteroides para sumar puntos: los grandes se parten en medianos, los medianos en pequeños. Incluye los power-ups **lelocidad** (tecla `L`) y **velocodad** (ítem aleatorio), que duplican la velocidad de la nave durante 5 segundos, una **estrella fugaz** que aparece periódicamente desde un borde, **cazas enemigos** que persiguen y disparan a la nave, y un **escudo** que se recoge como ítem y protege de proyectiles, asteroides y cazas.

## Tecnologías

- **HTML5 Canvas** — renderizado 2D
- **JavaScript (ES6+)** — lógica del juego en un solo archivo `game.js`
- Sin frameworks, sin bundler, sin dependencias

## Cómo correr

Abre `index.html` directamente en el navegador (doble clic), o usa un servidor local:

```bash
npx serve .
```

Luego visita `http://localhost:3000`.

## Controles

| Tecla     | Acción     |
| --------- | ---------- |
| `←` `→`   | Rotar nave |
| `↑`       | Propulsar  |
| `Espacio` | Disparar   |
| `L`       | Activar lelocidad (5 s) |

## Puntuación

| Asteroide | Puntos |
| --------- | ------ |
| Grande    | 20     |
| Mediano   | 50     |
| Pequeño   | 100    |
| Caza      | 150    |

## Características

- 3 vidas con invencibilidad temporal al reaparecer (parpadeo)
- Asteroides se parten en fragmentos más pequeños al ser destruidos
- Partículas de explosión al destruir asteroides
- Power-up **lelocidad**: pulsa `L` para duplicar el empuje (y por tanto la velocidad) durante 5 segundos, con 10 segundos de enfriamiento
- Ítem **velocodad**: aparece aleatoriamente cada 8–15 segundos (máximo uno a la vez); al recogerlo duplica la velocidad durante 5 segundos
- **Estrella fugaz**: aparece cada 12–20 segundos desde uno de los bordes, viaja 3 veces más rápido que un asteroide pequeño y se desvanece a los 5 segundos; al destruirla suma 100 puntos y no se fragmenta
- **Cazas enemigos**: aparecen cada 12–18 segundos (máximo 2 a la vez), persiguen a la nave y le disparan proyectiles rojos; al destruirlas suman 150 puntos
- **Ítem escudo**: aparece cada 12–20 segundos; al recogerlo protege durante 6 segundos de proyectiles enemigos, asteroides y cazas (los destruye al contacto sin quitar vidas)

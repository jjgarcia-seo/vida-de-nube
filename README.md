# Vida de Nube

Juego web tranquilo: eres una nube pequeña sobre un valle enorme. Bebes del lago, comes otras
nubes para crecer, llueves sobre campos y ciudades, lanzas rayos y tornados, y vives las cuatro
estaciones. Puedes ser una nube buena o una mala nube: el valle recuerda lo que haces. Cuando el
valle se te queda pequeño, las corrientes de viento te llevan a un mundo cuatro veces mayor.

Se juega en el navegador, en ordenador y en móvil, y se puede instalar en el móvil como una app.

## Jugar

- **Online**: cuando GitHub Pages esté activado, el juego está en
  `https://<tu-usuario>.github.io/<nombre-del-repositorio>/`.
- **En tu ordenador**: abre `index.html` en el navegador. Para probar la instalación como app
  hace falta servirlo: `npm start` y abre la dirección que aparece.

Controles: tocar o hacer clic en el mapa, o joystick en pantalla (se elige en Ajustes).
Teclado: WASD o flechas para moverte, espacio para llover, E rayo, Q tornado, Mayús ráfaga,
R granizo, F niebla densa, G nevada, O objetivos, Esc o P pausa.
Misiones, peticiones de los vecinos y forma de nube están en el botón **Objetivos**.

## Qué hay en el juego

- Historia en 5 capítulos contada por la vieja nube, con 35 misiones y una flecha que señala el objetivo,
  y un capítulo aparte, «El mundo grande», con 9 misiones que llevan a cada región.
- Peticiones de los vecinos que puedes cumplir o fastidiar: el valle recuerda si eres buena o mala nube.
- Siete formas de nube con habilidades distintas, y habilidades que se aprenden al subir de nivel:
  rayo, tornado, ráfaga, granizo, niebla densa y nevada.
- Cuatro nubes jefas, una por estación: Centella, Siroca, Galerna y Cierza.
- Nubes rivales, avioneta siembranubes y cañones antinube si te ganas mala fama.
- Un valle con ciudad, pueblo, granja, bosque, montañas, puerto, isla secreta, embalse, aeródromo,
  feria, playa, viñedo y un valle escondido; 20 gotas doradas y eventos con horario.
- El mundo grande alrededor del valle:
  - **Alta montaña**: estación de esquí, aludes, pueblo de montaña, lago helado con agujeros de pesca
    (agua para beber), glaciar y cordadas que se pierden.
  - **Zona industrial**: la gran fábrica, central térmica, puerto con grúas y tren; humo que llena
    pero ensucia, incendios, boina de humo y apagones.
  - **Valle del Deshielo**: bosque, lago, castores y osos, regado por el agua del glaciar.
  - **Desierto**: Arenales y su pozo, oasis que crece, huerto solar, riadas en el cañón y tormentas de arena.
  - **Base secreta** en mitad del desierto (de noche, sigue las luces).
  - **Mar abierto y archipiélago**: Isla Grande, volcán que entra en erupción, faro, Isla Privada,
    regata, ballenas y, si eres enorme, ciclogénesis explosiva.
- Puertas de viento: corrientes largas que salen del valle hacia cada región y que unen los sitios
  de cada una (con vapor, nubecillas y algún encuentro por el camino).
- Los sucesos grandes se ven de lejos: humo o luz en el horizonte, un punto que palpita en el
  minimapa y un aviso discreto cuando empiezan en otra región.
- Corrientes de viento que se surfean, sucesos cerca de ti que caducan, rachas y tormenta desatada.
- Ciudad con edificios con volumen, semáforos y tráfico; pueblo, puerto y naturaleza que cambian
  con las estaciones.
- Día y noche, cuatro estaciones y 130 logros (con medallas, compuestos y secretos) que salen con
  calma, más un cuaderno de pequeños momentos.

## Publicarlo en GitHub Pages

1. En el repositorio: **Settings → Pages**.
2. En *Build and deployment*, elige **Deploy from a branch**, rama `main` y carpeta `/ (root)`.
3. Guarda. En un par de minutos aparece la dirección del juego en esa misma página.

Cada vez que se suben cambios a `main`, la web se actualiza sola. Antes de publicar cambios grandes,
sube el número `VERSION` de `sw.js` para que los móviles con la app instalada reciban la versión nueva.

## Instalar en el móvil

Abre la dirección del juego en el móvil:

- **Android (Chrome)**: menú ⋮ → *Instalar aplicación* o *Añadir a pantalla de inicio*.
- **iPhone (Safari)**: botón Compartir → *Añadir a pantalla de inicio*.

## Cómo está hecho

Todo el juego es un único archivo, `index.html`: HTML, CSS y JavaScript sin librerías ni paso de
compilación. Dibuja con Canvas 2D y el sonido se genera con Web Audio, sin archivos de audio.
La partida se guarda en el navegador de cada jugador (`localStorage`).

| Archivo | Para qué sirve |
|---|---|
| `index.html` | El juego entero |
| `manifest.webmanifest`, `sw.js`, `icons/` | Que se pueda instalar en el móvil y jugar sin conexión |
| `tests/smoke.js` | Prueba automática: `npm install` y luego `npm test` |
| `tests/bot.js` | Bot que juega solo y mide el ritmo: `npm run bot` |
| `tests/viajes.js` | Mide cuánto se tarda del valle a los sitios del mundo grande: `node tests/viajes.js` |
| `CLAUDE.md` | Guía para agentes de IA que trabajen en el proyecto |
| `.claude/skills/` | Guías de desarrollo de juegos que usan esos agentes |

## Ideas pendientes

- Misiones de capítulo para los lugares nuevos (embalse, feria, valle escondido…).
- Las jefas en el minimapa.
- Animales algo más grandes o con más detalle cuando la cámara está lejos (la gente ya se agranda en el móvil).
- Modo barrio: generar el mapa con datos reales de OpenStreetMap (parques, colegios, calles).

## Derechos de autor

© 2026 jjgarcia-seo. Todos los derechos reservados. Puedes jugar y proponer cambios, pero no
copiar, modificar ni publicar el juego en otro sitio sin permiso. Condiciones completas en
[`LICENSE`](LICENSE).

## Créditos

Las guías de `.claude/skills/` vienen de
[awesome-gamedev-agent-skills](https://github.com/gamedev-skills/awesome-gamedev-agent-skills)
(licencia Apache 2.0, ver `.claude/skills/LICENSE` y `NOTICE`).

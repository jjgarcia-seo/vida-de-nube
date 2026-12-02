# Vida de Nube

Juego web tranquilo: eres una nube recién nacida sobre el lago de un valle. Bebes, comes otras
nubes para crecer, llueves sobre campos y ciudades y vives las cuatro estaciones. Tu vida de nube
se cuenta en **diez capítulos**: cada uno abre una parte del mundo, te enseña un poder y acaba con
un jefe que se vence con ingenio, no a lo bruto. Puedes ser una nube buena o una mala nube: el valle
recuerda lo que haces.

Se juega en el navegador, en ordenador y en móvil, y se puede instalar en el móvil como una app.

## Jugar

- **Online**: cuando GitHub Pages esté activado, el juego está en
  `https://<tu-usuario>.github.io/<nombre-del-repositorio>/`.
- **En tu ordenador**: abre `index.html` en el navegador. Para probar la instalación como app
  hace falta servirlo: `npm start` y abre la dirección que aparece.

Controles: tocar o hacer clic en el mapa, o joystick en pantalla (se elige en Ajustes).
Teclado: WASD o flechas para moverte, espacio para llover, E rayo, T trueno, Mayús ráfaga,
G nevada, F niebla densa, R granizo, Q tornado, M mapa, O objetivos, Esc o P pausa.
Misiones, jefe del capítulo, peticiones de los vecinos y forma de nube están en el botón **Objetivos**.

## Cómo se juega ahora (modo historia)

- **Empiezas pequeña**: solo el lago y el pueblo. Alrededor hay barreras naturales (muro de viento,
  banco de niebla, bruma marina, paso con tormenta, humo, arena) que te devuelven si intentas pasar;
  cada una dice en qué capítulo se abre. Un mini tutorial de cinco consejos (moverte, beber, comer
  nubes, llover y abrir Objetivos); lo demás lo descubres jugando.
- **Capítulos**: cumple las misiones del capítulo, prepárate (Objetivos dice qué te falta) y vence
  a su jefe. Entonces la vieja nube te cuenta qué viene, la barrera siguiente se deshace delante de ti
  y ganas un poder nuevo.
- **Poderes por capítulo**: 1 llover, beber y comer nubes · 2 rayo · 3 trueno (onda que aturde a las
  rivales y espanta a todo el mundo) · 4 ráfaga · 5 nevada · 6 niebla densa · 7 granizo · 8 formas
  sigilosas (cirro y niebla) · 9 tornado · 10 todo el mundo. Las **Mejoras** de nivel ya no enseñan
  poderes nuevos: hacen más fuertes los que tienes.
- **El primer jefe, el Glotón**: una nube enorme que se traga a las nubecitas del valle y que no se
  puede comer. Rescata a las nubecitas (pásales por encima; te siguen hasta tres) y llévalas al
  refugio del campanario del pueblo. Hambriento, encoge: su punto débil solo se ve con la lluvia, y
  lloviéndole encima lo empujas hasta el portillo del norte para sacarlo del valle. Si te gana, no
  pasa nada: pierdes algo de tamaño y vuelve al rato.
- **Mapa grande**: toca el minimapa o pulsa M. Se mueve arrastrando, se amplía pellizcando o con la
  rueda, tiene leyenda con capas (regiones, lugares, misiones, jefes, corrientes, sucesos y
  peticiones), nubes sobre lo que no has visto, zonas cerradas rayadas con su capítulo, y al tocar un
  sitio puedes elegir **Ir aquí**: la flecha dorada te lleva.
- **Partidas de antes**: se colocan en el capítulo que corresponde a lo que ya habías hecho (poderes,
  regiones vistas, jefas vencidas) y conservan todo.

## Qué hay en el juego

- Historia en 10 capítulos contada por la vieja nube, con 44 misiones y una flecha que señala el objetivo.
  El primer jefe, el Glotón, ya está; los otros nueve llegan en la siguiente fase (mientras, esos
  capítulos se completan con sus misiones).
- Peticiones de los vecinos que puedes cumplir o fastidiar: el valle recuerda si eres buena o mala nube.
- Siete formas de nube con habilidades distintas, y poderes que se ganan con los capítulos:
  rayo, trueno, ráfaga, nevada, niebla densa, granizo y tornado.
- Cuatro nubes jefas de estación (Centella, Siroca, Galerna y Cierza), que ya no salen al azar: se
  convertirán en jefes de capítulo.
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
- Día y noche, cuatro estaciones y 133 logros (con medallas, compuestos y secretos) que salen con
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
| `tests/bot.js` | Bot que juega solo desde una partida nueva (capítulo 1 y el Glotón incluidos) y mide el ritmo: `npm run bot` |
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

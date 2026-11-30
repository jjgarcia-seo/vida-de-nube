# Vida de Nube: guía para agentes

Juego web en español. Todo el juego vive en `index.html` (HTML + CSS + JS, sin librerías ni build).
Lee este archivo antes de tocar código.

## Reglas

- Textos del juego, mensajes y documentación: **en español**, tono cercano y claro.
- Sin dependencias en tiempo de ejecución. Nada de frameworks ni CDNs nuevos (solo Google Fonts,
  que ya está). El juego debe abrirse con doble clic en `index.html`.
- Debe funcionar en móvil (desde 360 px de ancho, táctil) y en ordenador (ratón y teclado).
- No romper partidas guardadas: el guardado está en `localStorage` con la clave `vidanube.v2`.
  Si añades campos, dales un valor por defecto en `fresh()`; no cambies la clave.
- Colores solo desde las variables de `:root` (`--ink`, `--paper`, `--amber`, `--water`, `--rust`…).
- Si cambias algo que se ve, sube `VERSION` en `sw.js`.

## Mapa del código (`index.html`)

Busca estos comentarios `/* ---------- … ---------- */` dentro del `<script>`:

- **Geografía**: tamaño del mundo (`W`×`H` = 20800×15200; el valle de siempre es `W0`×`H0` = 10400×7600, en el
  noroeste), zonas (`zoneAt`), lago, ríos, ciudad, isla y costa: `coastY` (norte), curva `CO`, `coastX` (este),
  `seaD(x,y)` (distancia a la orilla, positiva en el mar), `nearSea` y `coastPts` (puntos de la orilla a la vista).
- **Suelo por trozos**: el suelo se pinta en trozos de 1040 px y se guarda en caché.
- **Entidades**: árboles, casas, gente, animales, coches, barcos, pájaros.
- **Mundo grande** (`REG`, `reg*`, estado `save.reg`): las regiones nuevas alrededor del valle viejo (alta montaña,
  zona industrial, valle del deshielo, desierto, base secreta, mar abierto y archipiélago). El comentario de la sección
  tiene el mapa con coordenadas. Cada región tiene sus ganchos con nombre fijo, una línea por región en cada sitio:
  `regXPaint(g,b)` en `paint()`, `regXUpdate(dt,z,Rd,A,C)` en `update()`, `regXDraw(vis)` y `regXCielo(vis)` en `draw()`
  (X = Nieve, Valle, Industria, Desierto, Base, Mar). Para trabajar en una región, toca solo sus funciones.
  Nubes, vapor y rivales nacen en una caja del tamaño del valle viejo alrededor de la nube, así la densidad no cambia.
  El minimapa (248×182) enseña el mundo entero o, tocándolo o con M, la vista cercana a la escala de siempre.
- **Mapa conectado** (`vj*`, `VJ`, estado `save.vj` con `stVj()`; va justo antes de "Acciones"): lo que une las regiones.
  Puertas de viento y rutas nuevas en `REG.rutas` (5.º valor de opciones: `p:1` puerta que solo sale con el mundo grande
  abierto, `vjAbierto()` = capítulo 2 o nivel 6; `r` radio; `a`/`b` nombres de los extremos). Las corrientes largas van
  más rápido (B 440) y solo te llevan si no tiras hacia otro lado. Encuentros de viaje (globo, bandada, nube viajera).
  Sucesos grandes `VJE` (volcán, fábrica, cordada, alarma, arena, riada, ciclogénesis): columna/penacho en el cielo,
  sombra en el suelo, resplandor en el borde, punto que palpita en el minimapa, un aviso al empezar en otra región y
  UNA flecha al más cercano (todas con `cfg.edgeAll`); `vjDirector` enciende de vez en cuando uno en otra región.
  Agua en la nieve (`VJ_HOYO`, cascada, glaciar). Capítulo aparte `VJM` «El mundo grande» en el panel Objetivos
  (`#objMun`, se puede "seguir" una misión con la flecha dorada; envuelve `hMisCalc` y `buildMisAll`), tarjetas
  `w_ini`/`w_fin` de la vieja nube (en `stH().seen`), pistas `VJP` y peticiones de vecinos en las regiones (`PET` con
  `reg:1`, no cuentan para `h_todos`). Ganchos: `vjUpdate` en `update()`, `vjSuelo`/`vjCielo` en `draw()`, `vjMini` en
  `drawMini()`. Para un suceso grande nuevo de una región, añade su entrada en `VJE` (`pos()` y, si quieres aviso, `av`).
- **Logros**: lista `ACH` (`[id, título, descripción]`) y `unlock(id)`.
- **Estado**: objeto `P` (la nube del jugador) y `save` (partida guardada).
- **Ajustes**, **Sensación** (temblor, pausa de impacto) y **Sonido** (todo sintetizado).
- **Progreso**: experiencia (`gain`, tabla `NEED`), mejoras (`UPS`), reputación (`karma`).
- **Estaciones**, **Formas de nube** (`FM` = efectos, `FORMS` = textos, `FST` = barras).
- **Peligros**: nubes rivales, avioneta siembranubes, cañones (`world2`).
- **Misiones y contadores**: capítulos `MIS`, contadores `cnt(k)` y logros por niveles `TIERS`.
- **Lugares y secretos** (`mundo*`, estado `save.mundo`): embalse, aeródromo, feria, playa, viñedo,
  valle escondido, gotas doradas y eventos con horario.
- **Habilidades y jefes** (`mec*`, estado `save.mec`): granizo, niebla densa, nevada y las 4 jefas.
- **Historia y peticiones** (`historia*`, `PET`, `MIS_WHERE`, estado `save.hist`): vieja nube,
  flecha de objetivo y favores de los vecinos.
- **Animación** (`AN`, `anim*`, `draw*` auxiliares): nube viva, lluvia, gente, árboles y cielo.
- **Jugabilidad** (`jug*`, estado `save.jug`): consejos de los primeros minutos y menú de pausa.
- **Ritmo de logros** (`rl*`, estado `save.rl`): pequeños momentos, logros compuestos, con niveles y
  secretos, y avisos agrupados (como mucho uno cada 50 s). Para logros nuevos, revisa esta sección.
- **Diversión** (`fun*`, estado `save.fun`): corrientes de viento, sucesos, rachas, maniobras,
  tormenta desatada y el director de ritmo.
- **Gente en el móvil**: `person()` y los esquiadores se pintan más grandes con zoom bajo (`pSc()`).
- **Ciudad y pueblo** (`URB`, `urb*`): edificios, calles, tráfico, pueblo y puerto. Lo fijo se pinta
  en el suelo cacheado.
- **Naturaleza** (`nat*`): terreno por estaciones, agua, bosques, montañas y campos.
- **Pantalla limpia** (`#btnObj`, `#objPanel`, `cfg.edgeAll`): misiones, peticiones y forma en el
  panel Objetivos; en el mapa solo la flecha de la misión. No añadas paneles fijos al HUD: usa este panel.

Cada módulo guarda su estado con una función `stX()` que crea su objeto en `save` si falta, así
no hace falta tocar `fresh()`. Los logros nuevos se añaden con `ACH.push(...)` dentro del módulo.
- **update(dt)**: toda la simulación. **draw(dt)**: todo el dibujo.

`window.__nube` expone el estado para pruebas (no lo uses dentro del juego).

## Comprobar cambios

```bash
npm install
npm test
```

`npm test` abre el juego en un Chromium sin ventana, simula un rato de partida y falla si hay
errores de JavaScript. `node tests/viajes.js` mide cuánto se tarda del valle viejo a los sitios del mundo grande (con
`VIAJE_HTML=otra/index.html` mide otra versión); úsalo al tocar rutas o corrientes. `npm run bot` juega una partida de 25 minutos y mide el ritmo (niveles,
capítulos, logros por minuto, huecos sin nada que hacer); úsalo al tocar números de equilibrio. El bot no sale del
valle viejo (mide el principio del juego) y da resultados bastante distintos de una vez a otra: compara varias semillas. Pásalo siempre antes de subir cambios. Si el cambio es visual, haz además
una captura con Playwright a 1280×760 y a 400×780 y revísala.

## Guías disponibles

En `.claude/skills/` hay guías de desarrollo de juegos (sensación de juego, sonido, interfaz,
controles, cámara, IA de enemigos, generación procedural, diseño de niveles, guardado,
rendimiento, publicar en itch.io). Úsalas cuando la tarea encaje.

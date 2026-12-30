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
  El estanque del parque de la ciudad (`PARKW`) es zona `"lago"`: se bebe ahí (está en `nearWater` y `H_WAT`).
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
  abierto, `vjAbierto()` = capítulo 5 del modo historia; `r` radio; `a`/`b` nombres de los extremos). Las corrientes largas
  salen desde el capítulo 4 y solo si todo su recorrido está abierto (`stRutaVista`, `stLibre`). Las corrientes largas van
  más rápido (B 440) y solo te llevan si no tiras hacia otro lado. Encuentros de viaje (globo, bandada, nube viajera).
  Sucesos grandes `VJE` (volcán, fábrica, cordada, alarma, arena, riada, ciclogénesis): columna/penacho en el cielo,
  sombra en el suelo, resplandor en el borde, punto que palpita en el minimapa, un aviso al empezar en otra región y
  UNA flecha al más cercano (todas con `cfg.edgeAll`); `vjDirector` enciende de vez en cuando uno en otra región
  (solo en zonas abiertas). Agua en la nieve (`VJ_HOYO`, cascada, glaciar). Las misiones de `VJM` ya están repartidas en
  los capítulos 5–9 de `MIS`: `VJM` solo cuenta para el logro `m_mundo` (sin sección en Objetivos ni tarjetas
  `w_ini`/`w_fin`). Pistas `VJP` y peticiones de vecinos en las regiones (`PET` con `reg:1`, no cuentan para `h_todos`). Ganchos: `vjUpdate` en `update()`, `vjSuelo`/`vjCielo` en `draw()`, `vjMini` en
  `drawMini()`. Para un suceso grande nuevo de una región, añade su entrada en `VJE` (`pos()` y, si quieres aviso, `av`).
- **Logros**: lista `ACH` (`[id, título, descripción]`) y `unlock(id)`.
- **Avisos y textos flotantes**: `toast()` encola; `toastPump` saca uno cada vez. Durante un combate (`jfActivo()`: jefe del
  capítulo o jefa de estación) solo salen los de `TQ_JEFE` (Jefe, Aviso…): los del valle, logros agrupados (`rlBusy`),
  anuncios de `announce` y el vendaval esperan. `floatSep()` evita que los `floats` se pisen (no repite el mismo texto
  cerca, los apila y deja como mucho 6, o 4 con un jefe).
- **Táctil**: `COARSE` (`pointer: coarse`). `KH("tecla E")` devuelve "" en táctil (bajo los botones de acción no se ven
  atajos de teclado) y `sinTeclas()` quita "(tecla T)" y similares de los textos de `MIS` y `CAPI[c].pt` al arrancar.
- **Estado**: objeto `P` (la nube del jugador) y `save` (partida guardada).
- **Ajustes**, **Sensación** (temblor, pausa de impacto) y **Sonido** (todo sintetizado).
- **Progreso**: experiencia (`gain`, tabla `NEED`), mejoras (`UPS`), reputación (`karma`).
- **Estaciones**, **Formas de nube** (`FM` = efectos, `FORMS` = textos, `FST` = barras).
- **Peligros**: nubes rivales (muerden: tras cada bocado tienes `P.salvo` = 6 s a salvo y la rival se aparta), avioneta siembranubes, cañones (`world2`). Sin agua (`world2`): cada 6 s seca pierdes 1 de
  tamaño, como mucho 2 seguidos (`P.seca`, vuelve a 0 al pasar del 30 % de agua); después `evaporate()` te deja sobre el agua
  más cercana (`nearWater`) con el tamaño que te quede (logro "evaporada"). Vencida la Escuadrilla, la avioneta siembranubes
  ya no avisa como peligro: solo sale alguna rezagada, mucho más rara.
- **Misiones y contadores**: `MIS` = `[capítulo 1–10, id, texto, valor(), meta]` (ids `k…`; los `a1…e7` de antes ya no
  se usan), `CAPS` (nombres), `curCap()` = `stS().cap`, `misDe(c)`, `misHechas(c)`, contadores `cnt(k)`, logros `TIERS`.
- **Lugares y secretos** (`mundo*`, estado `save.mundo`): embalse, aeródromo, feria, playa, viñedo,
  valle escondido, gotas doradas y eventos con horario.
- **Habilidades y jefes** (`mec*`, estado `save.mec`): granizo, niebla densa, nevada y las 4 jefas de estación. Las jefas
  ya no salen al azar (`MEC_ALEATORIAS=false`); `window.__mec.jefaSpawn(s)` las trae para probar. La fase B las pasa al
  molde de jefes.
- **Historia y peticiones** (`historia*`, `PET`, `MIS_WHERE`, estado `save.hist`): vieja nube (`HIST`: `h1…h10` al empezar
  cada capítulo, `v1…v10` al completarlo; si el capítulo tiene jefe se usa su `carta`), flecha de objetivo y favores de
  los vecinos (solo en sitios abiertos).
- **Animación** (`AN`, `anim*`, `draw*` auxiliares): nube viva, lluvia, gente, árboles y cielo.
- **Jugabilidad** (`jug*`, estado `save.jug`): consejos en el bocadillo `#jugTip` (`TIPS`) y menú de pausa. En una partida
  nueva, los primeros `TIPS` son los pasos de la presentación del capítulo 1 (`preTips()`, ver "Modo historia"); "mover",
  "comer", "beber" y "llover" se dan por vistos al empezarla (quedan para partidas de antes). Después salen el aviso de sed
  (solo con agua a la que se puede llegar: `nearWater` mira `stLibre`) y el de abrir Objetivos, tras la tarjeta del Glotón.
  Durante un jefe no salen consejos.
- **Ritmo de logros** (`rl*`, estado `save.rl`): pequeños momentos, logros compuestos, con niveles y
  secretos, y avisos agrupados (como mucho uno cada 50 s). Para logros nuevos, revisa esta sección.
- **Diversión** (`fun*`, estado `save.fun`): corrientes de viento, sucesos, rachas, maniobras,
  tormenta desatada y el director de ritmo.
- **Gente en el móvil**: `person()` y los esquiadores se pintan más grandes con zoom bajo (`pSc()`).
- **Ciudad y pueblo** (`URB`, `urb*`): edificios, calles, tráfico, pueblo y puerto. Lo fijo se pinta
  en el suelo cacheado.
- **Naturaleza** (`nat*`): terreno por estaciones, agua, bosques, montañas y campos.
- **Pantalla limpia** (`#btnObj`, `#objPanel`, `cfg.edgeAll`): misiones, "Este capítulo" (`#objCapI`: poder, jefe y lo
  que falta), peticiones, forma y botón del mapa en el panel Objetivos; en el mapa solo la flecha de la misión. No añadas
  paneles fijos al HUD: usa este panel o el mapa grande.
- **Modo historia** (`st*`, `jf*`, `JEFES`, `CAPI`, estado `save.story` con `stS()`; va justo antes de "Mapa grande"):
  - `CAPI[c]`: nombre, zona, poder (clave de `UPS` o `"sigilo"`), cómo se usa, jefe (id de `JEFES` si ya existe), nombre
    del jefe y tipo de barrera (`MURO`: viento, niebla, bruma, tormenta, humo, arena). `save.story`: `cap` (1–10; 11 = fin),
    `jef` (jefes vencidos), `vis` (celdas de 400 px vistas, hexadecimal), `ir` (destino de "Ir aquí"), `migr`.
  - `capAt0(x,y)`: capítulo en que se abre cada punto (capítulo 1 = `stCh1z`: la cápsula del lago y el pueblo, `stCh1`, que es
    el valle del Glotón, más la granja con su pasto y su molino, las praderas del oeste, el paso entre el aeródromo y la feria
    y el río abajo; ciudad, aeródromo y feria = 2 (`ST_AER`, `ST_FER`); bosque con su linde y viñedo = 3; costa, puerto e
    isla = 4; montañas y alta montaña = 5; industria y deshielo = 6; desierto = 7; base = 8; mar abierto y archipiélago = 9).
    `capCell/capAt` lo guardan en una rejilla de 128 px (con ella se pinta el velo). `stLibre(x,y)`: ya está abierto según
    las dos (lo que se ve tapado nunca es zona abierta); `stLibreR` solo mira la rejilla (rápido, para cada paso). Úsalo para
    que nada nuevo (sucesos, peticiones, rivales, avisos, corrientes) aparezca tras una barrera.
  - Nada tras las barreras (`stLimpia`, desde `stUpdate`): las nubes sueltas que nacen tras una barrera se mudan a lo
    abierto (como mucho `stNubesMeta()`: 42 × 0,75 × la parte abierta del valle alrededor) y las que derivan hasta el muro se
    deshacen; el vapor se esfuma; las rivales dan media vuelta; las bandadas viran; el fuego no pasa. Las corrientes, el
    frente de nubes, el fuego de Diversión, las gotas doradas y la avioneta del aeródromo (no despega) miran `stLibre`/`stLibreR`
    donde nacen. `node tests/barreras.js` lo comprueba en 10 minutos de partida.
  - Flecha dorada (`hMisCalc` → `hMis = [x,y,r,texto?]`): un 4.º valor opcional es una línea corta que se pinta junto a la
    flecha (`hLabel`). La usan las misiones del rayo del capítulo 2 (`escAntes`: si aún no tienes tamaño 3 o agua, primero
    a comer nubes o a beber) y la pista de los rincones.
  - Rumbo (`stRumbo(tx,ty)`): si una barrera se interpone, la flecha dorada (`hMisCalc`) señala antes el paso para rodearla
    (mapa de distancias por la rejilla). El bot lo usa para no atascarse.
  - Capítulo 1, presentación (`pre*`, `PRE`, `save.story.pre`): en una partida nueva, la vieja nube enseña paso a paso en el
    bocadillo de los consejos, y cada paso espera: flotar → atrapar una nubecita (aparece delante) → beber → llover sobre el
    huerto de la granja (un campo sembrado, con borde que palpita) → recoger vapor. La flecha dorada señala cada paso.
    Mientras dura no hay sucesos, corrientes, peticiones, vendaval ni avisos del valle, el agua no baja del 12 % y las misiones
    esperan (`checkProg`); al acabar, la tarjeta `h1` presenta al Glotón y empiezan las misiones (k1d pueblo, k1b
    comer 6 nubes, k1e vacas, k1f cuatro rincones, k1g ayudar a un vecino; la primera petición llega a los 70 s).
    Partidas que ya tenían algo hecho la saltan (`preP()`).
  - Rincones del capítulo 1 (`RIN`, `rin*`, `save.story.rin`): seis detalles escondidos (espantapájaros, corro de setas,
    puente de piedra, garza, columpio del roble, colmenas) que brillan un poco hasta que pasas por encima. Cuatro = misión
    k1f; todos = logro `c1_rincones`. Se dibujan en `preSuelo` (desde `stSuelo`), con un destello y un hilo de luz. Pista: si
    con k1f en marcha pasan `RIN_PISTA` s (75) sin descubrir ninguno, Objetivos dice hacia dónde queda el más cercano
    (`rinPista`) y la flecha lo señala cuando no hay otra cosa (`MIS_WHERE.k1f` → `rinCerca`).
  - Barreras (`stBarrera`, al final de `update()`): te devuelven al último sitio abierto; `stMuro()` las pinta (velo suave
    y muro animado) y `STB.abre` las disuelve al abrirse un capítulo (después de la tarjeta de la vieja nube).
  - Al abrir un capítulo (`stAbreYa`) se da su poder (`stPoderes`). Las mejoras de nivel no enseñan acciones nuevas
    (`openLv` filtra `act` sin tener), solo las mejoran. Trueno nuevo: `trueno()`, tecla T, `UPS.trueno`, `TRU`.
  - Capítulos sin jefe todavía (6–10): se completan al cumplir sus misiones (`stMisionesHechas` → `stCompleta`).
  - Partidas de antes: `stCapViejo()` las coloca en el capítulo más alto que justifiquen sus poderes, sitios vistos o jefas
    vencidas; marca hechas las misiones anteriores, da los poderes y una tarjeta "El cielo por capítulos". No se quita nada.
  - Ganchos: `stUpdate` en `update()` (al final llama a `stLimpia`, `preUpdate` y `stBarrera`); `stSuelo(vis)` tras `natArboles`, `stAire(vis)` tras `mecDraw`, `stMuro()` antes
    del velo de la noche, `stCielo()` tras `vjCielo`; `stMini` en `drawMini()`. Pruebas: `window.__nube.story`
    (`stSaltar(c)` salta al capítulo c con todo lo anterior hecho).
  - Capítulo 2 (`esc*`, `ESC`, estado `save.esc` con `stEsc()`; subsección "Capítulo 2: la Escuadrilla", tras `JEFES.gloton`):
    misiones `k2ra…k2rd` (rayos, pararrayos `ESC.PAR`, transformador mojado `ESC.TRF`, susto a la avioneta del aeródromo),
    vigías de la ciudad `ESC.VIG` (preparación del jefe y voces que avisan en el combate) y `JEFES.escuadrilla` (torre
    `ESC.TWR`, generador `ESC.GEN`, avionetas en `b.pl`). Se engancha envolviendo `stUpdate`, `stSuelo`, `stAire`, `stCielo`
    y `airTarget`; no toca el código compartido.
  - Capítulo 3 (`h3*`, `H3`, `JEFES.humareda`; subsección "Capítulo 3: la Humareda"): los focos de los rescoldos y de la
    Humareda llevan su orden en grande (`h3Numeros`, desde `h3Luces`, encima del velo): 1, 2, 3… de donde viene el viento
    hacia abajo; el siguiente en ámbar palpitando ("apaga este"), los apagados tachados y el que va a volver a prender en rojo.
  - Capítulo 4 (`h4*`, `H4`, estado `save.c4` con `stH4()`, `JEFES.galerna`; subsección "Capítulo 4: la Galerna", tras el 3):
    `h4Molino(x,y,R,dt)` es un corro de viento que empuja hacia fuera a tu velocidad máxima sin ráfaga (`h4V()`, vale para
    todas las formas): solo se llega al centro con la ráfaga. Lo usan las boyas (`k4f`) y el ojo de la jefa. `h4Empuja` =
    empujar barcas con la ráfaga (`k4g` y fase 2). Pistas de la isla (`k4d`, `H4.PIS`): la flecha solo ayuda a los 45 s.
    Galerna va por ciclos (`h4Etapa`: sopla → aire → abre → cierra); `h4Golpe` cuenta los arrastrones (6 = derrota); en la
    fase 2 los faroles de las barcas salvadas señalan el ojo y hacen el golpe más fuerte; en la 3 el humo de la hoguera
    (`h4Humo`) va hacia el ojo bueno. Pruebas: `window.__nube.h4` y `tests/capitulo4.js` (`TORPE=1` = piloto novato).
- **Nubecita señuelo** (`sen*`, `SEN`, contador `cnt("sen")`; va justo después del capítulo 4): se pone el dedo sobre la nube, se
  arrastra y se suelta (`senLanza(dx,dy,largo)`; los toques se capturan en `window` antes que los de `cv`). Al apuntar, `senLento`
  frena el tiempo en `frame()`. Cuesta tamaño (`senCoste`: 1, 2 o 3; la primera, gratis), 12 s de espera, y se recupera al
  recogerla. Carga (`senCarga`): `cebo`, `agua` (lloviendo) o `rayo` (con el rayo listo). `senCebo(x,y,R)` da el señuelo que atrae a
  quien esté en ese punto: lo usan las rivales grandes, `seedPlane`, la Escuadrilla (`escPasada`, `escBomba`) y el Glotón (`gloCebo`).
  Para que un jefe nuevo pique, llama a `senCebo` en su `update` y a `senRompe` cuando se la coma. Se enseña con el consejo `sen_1`
  antes del Glotón (a los 75 s él llega aunque no la sueltes). Pruebas: `window.__nube.sen` y `tests/nubecita.js`.
- **Capítulo 5: Cierza** (`h5*`, `H5`, estado `save.c5` con `stH5()`, `JEFES.cierza`; va justo después de la nubecita):
  - Bola de nieve (`H5.bol`, `h5Bolas`): una nubecita que cae sobre nieve fresca (`h5Fresca`: la que deja la nevada, en la montaña y
    desde el capítulo 5) rueda hacia el sur y crece mientras la pisa (`g`; con 0,7 o más rompe cosas). Aplasta rivales.
  - Misiones: `k5f` tres pistas, `k5g` tapones de hielo (`H5.TAP`), `k5h` las dos cornisas a tiempo (envuelve `nvAludFin`), `k5i` la
    cordada (envuelve `nvCordada`; se pierde sola al acercarte al glaciar).
  - Cierza: su soplo (`h5Sopla`) llena el frío (`H5.fr`; al completarse te congela, `H5_HEL` = 3 veces y pierdes). Fase 1: hacer de
    abrigo a la cordada, que enciende las hogueras (`H5.HOG`; si se apaga la antorcha `H5_APA` = 6 veces, pierdes). Fase 2: coraza que
    solo rompen las bolas. Fase 3: `b.co` carga la gran cornisa (`H5.COR`) y un rayo o un trueno la suelta (`h5Alud`); si cae sola,
    nunca la remata. Junto a una hoguera se quita el frío y se bebe unos 5 s, y luego se queda en brasas. Tras cada derrota sopla
    algo menos a menudo en la fase 1 (`H5.der`). Pica con la nubecita. Pruebas: `window.__nube.h5` y `tests/capitulo5.js`.
- **Crecer** (`cre*`, `CRE`, estado `save.crecer` con `stCre()`; va justo antes de "Capítulos (menú de pausa)"): formas de crecer
  además de comer nubes. `grow(1)` = una nube pequeña (vale menos cuanto más grande eres). Vapor (`CRE.vap` por brillo), aire
  caliente (`CRE.sit`: al entrar te levanta; sitios con carga que se gasta en 5 s y vuelve en 110; `sol:1` solo de día y sin invierno; una línea por
  sitio nuevo), mar templado (verano, y otoño a media fuerza, con el depósito lleno y moviéndote), fusión (nubes seguidas valen
  más, `creFusion`, con un solo cartel `creCartel`; a menudo llegan en fila; la ráfaga empuja y junta las de delante, `c.emp`) y premios de misiones y peticiones (`crePremio`). En el
  capítulo 1 suman menos (`creK`). La fracción hacia el siguiente tamaño es `P.mf` (se guarda en `save.mf`; hilo `#mfBar` bajo
  "Tamaño"). Ganchos: `creUpdate`, `creSuelo`, `creAire`. Pruebas: `window.__nube.cre`. Si tocas estos números, compara tamaños
  con `BOT_HTML` en varias semillas: el vapor se recoge a unos 30 brillos por minuto.
- **Capítulos** (`cap*`, `CAPN`; menú de pausa → Capítulos): lista de los 10 capítulos; "Ir allí" lleva a la zona de un
  capítulo ya abierto (`capCentro(c)`: celda libre más céntrica de ese capítulo); "Probar" guarda la partida en
  `vidanube.respaldo`, borra `vidanube.v2`, apunta `vidanube.prueba` y recarga: al pulsar empezar se salta a ese capítulo.
  "Volver a mi partida" lo deshace. Antes de recargar se pone `started=false` para que el guardado al salir no pise nada.
  Al probar un capítulo del 2 en adelante se empieza con tamaño 3 como mínimo y el depósito lleno.
- **Modo desarrollador** (`dev*`, `DEV`; va justo antes de "Bucle"): botón "Desarrollador" del menú de pausa. Sube niveles,
  tamaño, mejoras al máximo, todas las formas, completa el capítulo, vence al jefe, abre todos los capítulos, descubre el mapa,
  agua infinita y tiempo ×3 (`DEV.inf`/`DEV.x3`, en `frame()`). "Partida nueva" y "Partida nueva con todo" usan el respaldo de
  Capítulos (`vidanube.prueba` = `"1"` o `"todo"`). No regala logros. Pruebas: `window.__nube.dev`.
- **Noche** (`skyNight`): velo azul suave (que se vea el suelo); con un jefe en marcha, aún más claro. Lo que deba leerse de
  noche se pinta encima del velo (en `stCielo`/`h3Luces`, como los números de los focos y el brillo de la Humareda).
- **Mapa grande** (`mapa*`, `MAPA`): tocar el minimapa, M o el botón de Objetivos. Pausa el juego y `draw()` pinta solo el
  mapa. Fondo `paint(g,ALL)` a escala `MAPA_S` (se hace la primera vez), niebla de lo no visto (`mapaNiebla`), zonas
  cerradas rayadas (`mapaRayado`) con candado y capítulo, leyenda `MLEY` (en `cfg.mapLey`), sitios con nombre `MLUG`,
  regiones `MREG`. Tocar → `mapaElegir` → "Ir aquí" pone `stS().ir` (la flecha dorada va allí hasta llegar).

## Molde de jefes (para crear un jefe nuevo)

Cada jefe es una entrada de `JEFES` (sección "Modo historia", junto a `JEFES.gloton`, que sirve de ejemplo completo).
El molde (`jf*`) se encarga del aviso y la aparición, la barra (`#bossBar`: abajo en ordenador; en el móvil, arriba, justo bajo
Objetivos (`jfHud` mide su sitio), y entonces `#game.jefeOn` baja los avisos), las fases, los ataques avisados, el punto
débil, la derrota sin muerte con reintento, la recompensa, la tarjeta y abrir el capítulo siguiente. Pasos:

1. Pon su id en `CAPI[c].jefe` (p. ej. `"escuadrilla"` en el capítulo 2). Mientras no exista `JEFES[id]`, el capítulo se
   completa con sus misiones.
2. Escribe `JEFES.id = { … }` con:
   - `id`, `cap`, `n` (nombre), `t` (título), `col` ("r,g,b"), `r` (radio), `arena {x,y,r}` (si te vas a más de
     `r+1500`, espera allí sin atacar), `aviso` (al acercarse) y `h` (cómo se vence, sale al aparecer y en Objetivos).
   - `prep: [[texto, ()=>bool, ()=>"progreso"?], …]`: hasta cumplirlo todo no aparece; Objetivos lo lista con ✓.
     `prepDonde()` → `[x,y,r]` para la flecha dorada mientras te preparas. Suele empezar por
     `["Cumple las misiones del capítulo", ()=>misHechas(c)]`.
   - Vida 100. Fase 2 al bajar de 66 y fase 3 al bajar de 30 (la fase solo sube; `fases {2:"…",3:"…"}` son los avisos y
     `fase(b,ph)` lo que cambia). `textoFase(b)`: línea bajo la barra. `flecha(b)`: adónde apunta la flecha dorada.
   - `ini(b)`, `update(b,dt,E)` (con `E = {Rd,A,C,z,rcx,rcy}`), `suelo(b,vis)` (dibujo en el suelo, bajo los árboles) y
     `draw(b,vis)` (cuerpo en el aire; `b.out` > 0 mientras se va: desvanécelo).
   - Ataques avisados: `jfAviso(b,{k:"circulo",x,y,r,t,golpe(o)})` o `{k:"franja",x,y,a,l,w,t,golpe(o)}`: se pintan en el
     suelo `t` segundos y luego se llama a `golpe`; `jfDentro(o,x,y)` dice si alguien está dentro. `sigue:1` mueve el
     aviso con el jefe si lo haces en `update`.
   - Punto débil: `debil:{poder, pos(b)→[x,y,r] o null, golpe(b,dt,p)}`. Solo se ve (y `b.dv`=1) mientras ese poder le da:
     `lluvia`, `granizo`, `nevada`, `niebla` (escondida), `rafaga`, `tornado` (continuos, `dt` real) o `rayo`, `trueno`
     (un golpe, `dt`=1; llegan por `jfEvento`).
   - Derrota sin muerte: pon `b.pierde="texto"` (también pasa sola si te quedas sin agua pegada a él 7 s): pierdes 1 de tamaño
     y agua, el jefe se va y vuelve a los `espera` s (`perder(b)` limpia lo suyo).
   - Victoria: `b.hp<=0` o `b.gana=1` → `exp` y `tam` de premio, `premio(b)` (logros…), `premioTxt`, y la tarjeta
     `carta:[título, texto]` de la vieja nube; al cerrarla se disuelve la barrera del capítulo siguiente.
3. Pruébalo con `window.__nube.story.stSaltar(c)`, cumple las misiones y mira `window.__nube.story.b` (o adapta el piloto
   de `tests/bot.js`, `pilotoJefe`).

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
errores de JavaScript; también comprueba el modo historia (la presentación del capítulo 1 paso a paso, la zona abierta, que no
quede nada tras las barreras, la barrera, el Glotón, capítulo 2 con el rayo, la Escuadrilla que abre el capítulo 3, el mapa grande y una partida de antes).
`node tests/barreras.js [minutos] [semilla]` juega el capítulo 1 paseando junto a los bordes y falla si algo con lo que se
puede jugar (nubes, vapor, rivales, sucesos, corrientes, peticiones, fuego, avionetas, la flecha) queda tras una barrera. `node tests/viajes.js` mide cuánto se tarda del valle viejo a los sitios del mundo grande (con
`VIAJE_HTML=otra/index.html` mide otra versión); úsalo al tocar rutas o corrientes. `npm run bot` juega una partida de 25 minutos y mide el ritmo (niveles,
capítulos, logros por minuto, huecos sin nada que hacer, cuándo llega y cuándo cae el Glotón); úsalo al tocar números de
equilibrio (con `BOT_CAP=2` empieza en el capítulo 2 y juega hasta la Escuadrilla; con `BOT_CAP=3`, en el 3 hasta la Humareda). `npm test` encadena `tests/smoke.js`, `tests/capitulo3.js`, `tests/capitulo4.js` y `tests/capitulo5.js` (los capítulos 3, 4 y 5 de principio a fin) y `tests/nubecita.js` (el señuelo).
El bot suelta nubecitas cuando está en apuros; con `BOT_SEN=0` no las usa, para comparar. El bot juega la presentación y las misiones del capítulo 1, rodea las barreras con `stRumbo`, no sale del valle viejo (mide el principio del juego) y da resultados bastante distintos de una vez a otra: compara varias semillas. Pásalo siempre antes de subir cambios. Si el cambio es visual, haz además
una captura con Playwright a 1280×760 y a 400×780 y revísala.

## Guías disponibles

En `.claude/skills/` hay guías de desarrollo de juegos (sensación de juego, sonido, interfaz,
controles, cámara, IA de enemigos, generación procedural, diseño de niveles, guardado,
rendimiento, publicar en itch.io). Úsalas cuando la tarea encaje.

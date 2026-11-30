# Mapas reales en Vida de Nube: Google Maps, OpenStreetMap y el «modo barrio»

*Investigación hecha en noviembre de 2026. No es asesoramiento legal: antes de publicar, lee tú
mismo las condiciones enlazadas al final, porque cambian a menudo.*

## Respuesta corta

- **Google Maps no sirve para construir el mundo del juego.** Sus condiciones prohíben descargar,
  guardar o copiar su contenido, y también «sacar» de él dónde están los parques, los edificios o
  las calles. Solo deja *mostrar* su mapa tal cual, con su marca, pagando por uso a partir de cierta
  cantidad.
- **OpenStreetMap (OSM) sí sirve, es gratis y es lo que usa Pokémon GO desde finales de 2017.**
  Hay que poner en pantalla «© OpenStreetMap» con enlace a su licencia y publicar el archivo de datos
  que saquemos con la misma licencia abierta (ODbL). El código y los dibujos del juego siguen siendo
  tuyos.
- **Plan:** un pequeño script que descarga *una sola vez* el recorte de Leganés desde OSM y lo
  convierte en un archivo compacto (parques, colegios, calles, edificios, agua, campos). El juego lo
  carga y lo pinta con su propio estilo. Sin servidor y sin claves.

## Comparativa

| Opción | ¿Se puede usar en el juego? | Coste | Licencia | Notas |
|---|---|---|---|---|
| **Google Maps Platform** (Maps JS, Map Tiles 2D) | **No** para crear el mundo. Solo para *mostrar* el mapa de Google tal cual. | Por uso. Desde marzo de 2025 hay cupo gratis por producto (10.000 llamadas/mes en «Essentials», 5.000 en «Pro», 1.000 en «Enterprise»; las teselas 2D figuran con 100.000/mes, dato visto en una copia de su FAQ). Pide cuenta de facturación con tarjeta. | Privativa | Prohíbe extraer, precargar, guardar en caché y usar sus teselas para «interpretar» la imagen (detectar objetos). El juego no podría saber dónde hay un parque. |
| **Google Photorealistic 3D Tiles** | **No** para nuestro caso. | SKU «Enterprise»: ~1.000 eventos gratis/mes; máximo 10.000 sesiones diarias. Precio exacto: no lo he podido confirmar. | Privativa | Pensado para 3D (Cesium, Unity, three.js). Puedes poner objetos tuyos encima, pero no copiados ni calcados de las teselas. Nada que ver con un Canvas 2D visto desde arriba. |
| **Google Maps Gaming Services / Playable Locations** | **Ya no existe.** | — | — | Retirado el 18 de octubre de 2021; acceso hasta el 31 de diciembre de 2022. Era lo que usaba *The Walking Dead: Our World*. |
| **OpenStreetMap (datos)** | **Sí** | Gratis | ODbL 1.0 | Atribución obligatoria. El archivo de datos derivado se publica con ODbL. Es la opción recomendada. |
| **Overpass API** (consultar OSM por zona) | **Sí**, con moderación | Gratis | ODbL (los datos) | Servidores voluntarios y saturados en 2025. Regla orientativa: menos de 10.000 consultas/día y de 1 GB/día *sumando a todos tus jugadores*. Para uso desde una app, dividir entre 100. |
| **Geofabrik / BBBike** (extractos descargables) | **Sí** | Gratis | ODbL | Geofabrik: Comunidad de Madrid ≈ 74 MB (.osm.pbf). BBBike: recorte a medida, pide correo y tarda unos minutos. |
| **OpenFreeMap** (teselas vectoriales alojadas) | **Sí** | Gratis, sin límites declarados | Datos ODbL + estilo OpenMapTiles | Pensado para MapLibre (una librería): choca con la regla de «sin dependencias». Útil solo si un día quieres un mapa de fondo de verdad. |
| **Protomaps / PMTiles** | **Sí** | Gratis si lo alojas tú (un único archivo) | Datos ODbL | Necesita la librería `pmtiles` para leerlo. Su versión alojada es gratis solo sin fines comerciales. |
| **VersaTiles** | **Sí** | Gratis | Datos ODbL | Sin más condiciones que la atribución a OSM. En 2024 avisaban de que no garantizaban disponibilidad 24/7. |
| **Teselas de openstreetmap.org** | Solo para mirar, nunca para descargar | Gratis | ODbL | Su política prohíbe expresamente precargar y el uso sin conexión; bloquean sin aviso. |
| **Mapbox** | Con condiciones | 50.000 cargas de mapa/mes gratis en web; luego unos 5 $ por cada 1.000 | Privativa (datos de OSM + propios) | Hay que usar su SDK y su logo. No he confirmado qué permite exactamente sobre guardar datos. |
| **MapTiler Cloud** | Con condiciones | Plan gratis **solo sin fines comerciales** (cupos exactos sin confirmar en su web) | Privativa | Logo de MapTiler obligatorio en el plan gratis; si te pasas del cupo, el mapa se corta hasta el mes siguiente. |
| **Stadia Maps** | Con condiciones | 200.000 créditos/mes gratis, **solo sin fines comerciales**; de pago desde 20 $/mes | Privativa (datos de OSM) | Para ellos, un juego con anuncios ya es comercial. |
| **Esri ArcGIS Location Platform** | Con condiciones | 2 millones de teselas de mapa base/mes gratis; luego 0,15 $ por cada 1.000 | Privativa | Pide cuenta y clave. Más de lo que necesitamos. |
| **Overture Maps** | **Sí** | Gratis | Por fuente: CDLA 2.0, Apache 2.0 o ODbL (lo que viene de OSM) | Edificios y calles salen en buena parte de OSM. Archivos enormes en formato GeoParquet: excesivo para un barrio. |
| **IGN / CNIG** (BTN25, etc.) | **Sí** | Gratis | Compatible con CC BY 4.0 | Hay que citar, por ejemplo, «Obra derivada de BTN25 CC-BY 4.0 ign.es». Buena para ríos, términos municipales y usos del suelo; peor para parques o colegios. |
| **Catastro** (edificios INSPIRE) | **Sí**, con cita | Gratis | Condiciones propias + CC BY 4.0 (según sus metadatos) | Contornos de edificios muy precisos (no cubre País Vasco ni Navarra). Lo derivado no puede presentarse como «cartografía catastral». En España, muchos edificios de OSM ya vienen de aquí. |

## 1. Google Maps: por qué no

Lo que dicen las condiciones (búsqueda contrastada con las páginas oficiales de Google; ver nota
sobre las fuentes al final):

- **Nada de descargar ni guardar.** La política de uso de Google Maps y Earth prohíbe precargar,
  guardar en caché, indexar o almacenar su contenido sin permiso por escrito. Las condiciones de
  Map Tiles API incluyen en la lista de prohibiciones la precarga, el caché, la extracción de datos
  y el uso sin conexión. Solo dejan respetar el caché normal del navegador (cabeceras HTTP).
- **Nada de sacar información del mapa.** No se puede calcar ni digitalizar calles o contornos de
  edificios a partir de la vista de satélite o de Street View. Tampoco crear modelos 3D a partir de sus
  imágenes. Map Tiles API solo se puede usar para *ver* el mapa, no para «análisis de imagen,
  interpretación automática o detección de objetos».
- **Nada de mezclarlo con mapas que no sean de Google.** Varias APIs (Directions, Distance Matrix,
  Geocoder…) prohíben usar sus resultados sobre un mapa que no sea de Google.
- **Atribución de Google siempre visible**, sin taparla.
- **Coste y cuenta:** desde el 1 de marzo de 2025 Google cambió el crédito de 200 $ al mes por cupos
  gratis por producto (10.000 / 5.000 / 1.000 llamadas al mes según la categoría). Hace falta cuenta
  de facturación y una clave que, en una web de GitHub Pages, queda a la vista de todos. Hay que
  limitarla a tu dominio para que nadie te la gaste.

**¿Y el juego de zombis?** *The Walking Dead: Our World* (Next Games, 2018) usaba la solución para
juegos de Google (Gaming Services: Maps SDK para Unity + Playable Locations API), con un acuerdo
específico. Google la declaró obsoleta el 18 de octubre de 2021 y la cortó el 31 de diciembre de
2022. Algunos juegos, como *Dragon Quest Walk*, tuvieron que cambiar de proveedor. Hoy esa vía
no existe para nadie.

**Conclusión:** con Google podrías, como mucho, poner su mapa de fondo y dibujar la nube encima.
Pero el juego no sabría qué hay debajo (ni parques, ni colegios, ni ríos), no podría pintarlo con su
estilo, no funcionaría sin conexión y pagarías por uso. Para Vida de Nube **no merece la pena y
«descargar Google Maps» está prohibido**.

## 2. OpenStreetMap: la opción buena

### Qué exige la licencia (ODbL)

OSM es un mapa hecho por voluntarios, con licencia abierta ODbL. En la práctica, para nosotros:

1. **Atribución en pantalla:** «© OpenStreetMap» (o «© colaboradores de OpenStreetMap») con
   enlace a <https://www.openstreetmap.org/copyright>, donde se explica la licencia. Vale una nota en
   una esquina si se ve tanto como el resto de la interfaz. Propuesta: en la pantalla de inicio del modo
   barrio y fija en el menú de pausa, en `--ink` sobre `--paper`.
2. **«Obra producida» vs. «base de datos derivada».** El juego en sí (lo que se ve: imágenes, partida)
   es una *obra producida*: puede seguir con «todos los derechos reservados», como dice tu `LICENSE`.
   Pero el **archivo de datos** que generemos a partir de OSM (el JSON del barrio) es una *base de
   datos derivada*, porque de él se pueden volver a sacar los datos. Ese archivo hay que publicarlo
   con licencia ODbL. Como el repositorio ya es público en GitHub, basta con dejar el archivo ahí con
   una nota de licencia. Lo que inventemos aparte (misiones, secretos, frases de los vecinos) puede
   ir en otro archivo separado y seguir siendo tuyo.
3. **Sin garantías:** los datos pueden tener errores. El juego debe aguantar que falte un parque o
   que un colegio no tenga contorno.

*Nota:* ninguna guía oficial de OSM habla de videojuegos en concreto. Lo anterior es la lectura
habitual de sus guías sobre «obra producida». La OSM Foundation dice que, en caso de duda, decidiría
un juez.

### Cómo conseguir los datos de un barrio

- **Overpass API** (la mejor para un barrio): se le pide «todo lo que tenga estas etiquetas dentro
  de este rectángulo» y devuelve JSON. Normas de uso justo: identificarse con un `User-Agent`
  propio, pocas consultas y, si es desde el navegador, con *referer*. Es un servicio de voluntarios y
  en 2025 hubo saturación, bloqueos de clientes genéricos y errores 429 («demasiadas peticiones»).
  Hay servidores alternativos, como el de private.coffee, con normas parecidas.
- **Geofabrik**: archivos por región, actualizados a diario. La Comunidad de Madrid pesa unos
  74 MB en `.osm.pbf`. Se recorta Leganés en local con herramientas como `osmium`.
- **BBBike extract**: eliges un rectángulo o polígono en la web y te mandan el enlace por correo
  en 2–7 minutos.
- **Teselas vectoriales gratis** (OpenFreeMap, Protomaps, VersaTiles): útiles para mostrar un mapa
  «de verdad» con MapLibre. Para nuestro juego son más complicadas que un JSON propio y meten
  dependencias.

### Etiquetas de OSM que sirven al juego

| Etiqueta OSM | Qué es en el juego | Vida que se puede generar |
|---|---|---|
| `leisure=park`, `leisure=garden` | Parque | Corredores, gente con perro, bancos, picnic en verano; al llover, todos corren a los árboles. |
| `leisure=playground` | Columpios | Niños con sus padres por la tarde; charcos que hacen felices a los niños. |
| `leisure=pitch` (+ `sport=soccer`, `basketball`, `tennis`…) | Pista o campo | Partidos según el deporte; si llueve, se suspenden (reto o travesura). |
| `leisure=sports_centre`, `leisure=stadium` | Polideportivo, estadio | Partido grande en fin de semana: «no llueva sobre la final». |
| `amenity=school`, `amenity=kindergarten` | Colegio, guardería | Recreo a media mañana, entrada y salida con atasco de padres, vacaciones en verano. |
| `building=*` (y `building:levels`) | Edificio (alto o bajo) | Tejados, sombras, ropa tendida que se moja. |
| `highway=*` (`primary`, `residential`, `footway`, `cycleway`) | Calles, aceras, carriles bici | Tráfico según el tipo de calle, peatones, ciclistas. |
| `railway=rail`, `railway=station` | Tren / Cercanías | Trenes que pasan; gente con paraguas en el andén. |
| `waterway=river`, `stream`, `canal` | Río, arroyo | Recargar agua, crecidas si llueve mucho. |
| `natural=water`, `water=pond`, `reservoir` | Estanque, embalse | Patos, barcas, recarga de la nube. |
| `landuse=farmland`, `meadow`, `orchard`, `vineyard`, `allotments` | Campos, huertos, viñedo | Riego, cosechas (ya existen en el juego). |
| `natural=wood`, `landuse=forest` | Bosque | Incendios que apagar en verano. |
| `landuse=residential`, `commercial`, `retail`, `industrial` | Barrio, centro, polígono | Densidad de gente, camiones en el polígono. |
| `amenity=marketplace`, `shop=*` | Mercadillo, tiendas | Mercadillo semanal: toldos que se mojan. |
| `amenity=hospital`, `place_of_worship`, `landuse=cemetery` | Hospital, iglesia, cementerio | Ambulancias; bodas en primavera; usar con respeto. |

## 3. Otras alternativas, en breve

- **Mapbox, MapTiler, Stadia, Esri:** son servicios para *mostrar* mapas con su librería, su clave y su
  logo. Sus planes gratis son generosos, pero varios son solo sin fines comerciales (MapTiler,
  Stadia). Además, todos te atan a su SDK, que choca con «sin dependencias». Casi todos usan datos
  de OSM por debajo, así que no aportan nada que no tengamos gratis.
- **Overture Maps:** datos abiertos de Amazon, Meta, Microsoft y TomTom. Buenos, pero son archivos
  globales enormes. Lo que nos interesa (calles, edificios) viene en buena parte de OSM y lleva ODbL.
- **IGN/CNIG:** licencia compatible con CC BY 4.0 y muy fiable para ríos, términos municipales,
  curvas de nivel y usos del suelo. Buen complemento si algún día haces «tu comarca» en vez de tu
  barrio.
- **Catastro:** el mejor contorno de edificios de España, reutilizable citando la fuente. Para un
  juego, OSM ya trae casi lo mismo y más cómodo.

## 4. Cómo lo hacen los juegos conocidos

- **Pokémon GO:** empezó con datos de Google. Entre noviembre y diciembre de 2017 cambió el
  mapa base a OpenStreetMap, sin anunciarlo, usando datos de agosto de 2017. Las zonas de hábitat
  («biomas»), los nidos y las zonas bloqueadas también salen de datos de OSM. Efecto secundario:
  hubo jugadores que inventaron parques, playas o senderos en OSM para que salieran más Pokémon.
  Pasó en 2016–2017 y otra vez en 2024 con playas falsas, y los voluntarios de OSM lo tratan como
  vandalismo. En marzo de 2025 Niantic vendió sus juegos (Pokémon GO incluido) a Scopely por
  3.500 millones de dólares. La parte de mapas 3D quedó en una empresa aparte, Niantic Spatial.
- **The Walking Dead: Our World:** usaba la solución de juegos de Google Maps (2018), con
  monumentos y edificios reales. Esa solución desapareció en 2022. No he podido confirmar qué usa
  el juego hoy ni si sigue activo.
- **Lección para nosotros:** los grandes usan OSM o acuerdos especiales con Google que ya no se
  ofrecen. Y si el juego premia «que haya parques», alguien acabará inventándolos en OSM. Por eso
  conviene **congelar los datos** en un archivo revisado, en vez de leerlos en vivo.

## 5. Diseño técnico recomendado para Vida de Nube

### Idea general

```
OSM (Overpass, una vez) ──► script herramientas/barrio.mjs ──► barrios/leganes.js (datos compactos, ODbL)
                                                                         │
index.html ◄──── <script src="barrios/leganes.js"> (opcional, modo barrio) ┘
```

Un archivo `.js` (no `.json`), que haga `window.BARRIO = {...}`. Así funciona también **abriendo
`index.html` con doble clic**, porque el navegador bloquea `fetch()` de archivos locales y una
etiqueta `<script>` no. Añádelo a la lista de caché de `sw.js`.

### Escala: Leganés cabe entero

- En el juego, una manzana de la ciudad mide `CELL = 140` unidades. Una manzana real mide unos
  80–120 m, así que **1 m ≈ 1,2–1,7 unidades** mantiene el aspecto actual.
- El mundo mide 10.400 × 7.600 unidades. A 1,5 unidades por metro equivale a unos 6,9 × 5,1 km
  (≈ 35 km²).
- Leganés mide unos 43 km² y tiene unos 196.000 habitantes (INE 2025). **El casco urbano de
  Leganés cabe casi entero en el mundo actual.** Un barrio concreto (2–3 km de lado) se puede
  ampliar más para que la nube «vea» cada portal.

### Qué hace el script (una vez, en tu ordenador)

1. Pide a Overpass las etiquetas de la tabla anterior dentro del rectángulo elegido, con un
   `User-Agent` propio («VidaDeNube-script/1.0» sin datos personales). Es **una sola consulta**.
2. Pasa latitud/longitud a metros (proyección local sencilla, sin librerías) y luego a unidades del
   juego.
3. **Simplifica** polígonos (Douglas-Peucker a ~1–2 m) y **redondea** coordenadas a enteros.
   Guarda los puntos como diferencias respecto al anterior: cuesta pocos bytes.
4. Genera una **rejilla de zonas** (por ejemplo, una celda cada 10 m: 700 × 510 celdas para
   7 × 5 km), con un número por celda (0 prado, 1 calle, 2 edificio, 3 parque, 4 colegio,
   5 agua…). Se comprime muy bien. `zoneAt(x, y)` pasa a ser una consulta inmediata a esa rejilla,
   y el resto del juego sigue igual.
5. Guarda listas aparte de **lugares con vida**: cada parque, colegio, pista o estanque, con su
   centro, contorno simplificado y tipo (`sport=soccer`…). Sin nombres de personas ni de portales.
6. Escribe al principio del archivo la atribución y la licencia ODbL.

### Tamaño estimado (sin medir: hay que comprobarlo con el script)

- Respuesta de Overpass con geometría para todo Leganés: probablemente **decenas de MB**.
- Archivo final simplificado y compacto: entre **0,5 y 1,5 MB**, y **unos cientos de KB** comprimido
  por GitHub Pages. Es parecido a lo que ya pesa `index.html` (≈ 430 KB).
- La mayor parte son los edificios. Si pesa demasiado, se agrupan en manzanas o se guardan solo
  los de más de cierto tamaño.

### Cómo pintarlo

- El suelo ya se pinta **por trozos de 1040 px y se guarda en caché**. El modo barrio solo cambia
  *qué* se pinta en cada trozo: polígonos de parques, agua y edificios, con los colores de `:root`
  (`--water` para el agua, etc.), una vez por trozo. Así el rendimiento no cambia.
- Edificios con `building:levels` alto → sombra más larga y tejado más oscuro. Así se nota el «centro».
- Las cosas que se mueven (gente, coches, niños) se generan *alrededor* de los lugares con vida, y
  solo cerca de la cámara.

### Vida según las etiquetas (encaja con el ciclo de día `DAYLEN`)

- **Parque:** corredores por la mañana, familias por la tarde, perros a todas horas; si llueve,
  salen paraguas y alguien se enfada (karma).
- **Colegio:** recreo a media mañana en días laborables, salida a mediodía y por la tarde con coches
  en doble fila; en verano, vacío. Petición típica: «no llueva durante el recreo».
- **Pista deportiva:** partido según `sport=*`. La lluvia suspende el partido; el sol en día de
  final da logro.
- **Campos y huertos:** se riegan y maduran, como la granja actual.
- **Río o estanque:** recarga de agua.
- **Mercadillo:** un día fijo a la semana, toldos que se mojan.

### Cuando el barrio no tiene mar ni montañas

Leganés no tiene costa ni montañas, y el juego tiene barcos, isla, faro y nevadas. Propuesta: el
barrio real ocupa el centro y **el mundo inventado lo rodea** (montañas al norte, mar al sur). Así no
se pierde nada de lo que ya funciona: misiones, jefas, puerto.

### Elegir otro barrio (más adelante, opcional)

- **Opción A (recomendada):** tú generas 3–10 barrios ya revisados (Leganés y los que te pidan) y
  el jugador elige de una lista. Cero dependencias de servidores ajenos durante la partida.
- **Opción B:** «elige tu barrio» en vivo. El navegador consulta Overpass una sola vez, convierte
  los datos con el mismo código que el script y los guarda en el navegador (IndexedDB, porque
  `localStorage` se queda pequeño). Riesgos: Overpass saturado o caído, el límite de consultas se
  suma entre todos los jugadores y las peticiones salen hacia un servidor de terceros (en Alemania).

### Privacidad de la ubicación

- **No pedir el GPS.** La nube no necesita saber dónde está el jugador: basta con elegir el barrio
  en una lista o escribir el nombre del pueblo.
- Si algún día se usa el GPS, que sea opcional, una vez y **redondeado** (por ejemplo, al km). Que
  nunca salga del dispositivo salvo para pedir el recorte, y explicándolo en una frase.
- Nada de nombres de calles exactas de casas ni de «tu casa» en el mapa. Para un niño es
  especialmente sensible: que el juego no muestre «tu colegio: nombre exacto» junto a horarios. Mejor
  «el colegio» genérico.
- El guardado sigue en `localStorage` (`vidanube.v2`): guarda **qué barrio** (un identificador), no
  coordenadas. Ojo: es un campo nuevo, así que necesita un valor por defecto en `fresh()` o en su
  `stX()`.

### Riesgos

- **Datos incompletos:** zonas sin parques etiquetados o colegios como un simple punto. Solución:
  ese lugar se da por perdido, o se dibuja un círculo con un tamaño razonable.
- **Rendimiento en móvil:** miles de polígonos. Solución: simplificar, pintar en los trozos cacheados
  y nunca recorrer todos los edificios en cada fotograma.
- **Licencia mal cumplida:** olvidar la atribución o no publicar el archivo de datos con ODbL. Es fácil
  de evitar, pero hay que hacerlo desde el primer día.
- **Equilibrio:** el mundo actual está diseñado a mano (distancias entre lago, granja, ciudad…). Un
  mapa real puede dejar el agua muy lejos o los campos fuera. Habrá que pasar `npm run bot` y
  quizá añadir «fuentes de agua» de fantasía.
- **Animar a editar OSM para ganar:** si el juego premia lugares, que el archivo sea congelado y
  revisado (ver Pokémon GO).
- **Marcas y nombres:** no usar logos de comercios reales ni nombres de personas.

### Plan por pasos

1. **Prototipo de una tarde:** script que descarga un rectángulo pequeño de Leganés (1 × 1 km) y
   genera `barrios/leganes.js` con rejilla de zonas, parques, colegios y calles. Medir el tamaño.
2. **Pintarlo:** un modo «barrio» escondido en Ajustes que, si existe `window.BARRIO`, cambia
   `zoneAt` y el pintado del suelo. Captura a 1280×760 y 400×780.
3. **Atribución y licencia:** nota en pantalla con enlace, cabecera ODbL en el archivo y un párrafo
   en el README.
4. **Vida por etiquetas:** parques, colegios y pistas generan gente y peticiones (`PET`) propias.
5. **Ampliar a todo el casco de Leganés** y rodearlo del mundo inventado. Pasar `npm test` y
   `npm run bot`.
6. **Probarlo con gente del barrio.** Si gusta, añadir 3–5 barrios más (opción A).
7. Solo si hay demanda, «elige tu barrio» en vivo (opción B).

## Mi opinión

**La idea es buena, y mucho mejor con OpenStreetMap que con Google.** Lo que hace especial al
modo barrio es reconocer *tu* sitio desde arriba: «¡ese es mi parque!», «ahí está el cole de mi
hermana». Esa emoción la da la forma de las calles y los parques, no la foto de satélite. Y la forma
de las calles es justo lo que OSM nos da gratis y podemos pintar con el estilo propio del juego. Con
Google tendríamos un mapa más bonito, pero ajeno, de pago, y el juego no sabría qué hay debajo de
la nube.

**Qué la haría divertida:**
- Que el barrio **reaccione a la nube**: los niños del recreo, el partido del sábado, la señora del
  tendedero. Las etiquetas de OSM dan para mucho de eso casi sin esfuerzo.
- Peticiones con sabor local, generadas a partir de los lugares («riega los huertos de al lado del
  arroyo», «no llueva en la pista de baloncesto»).
- Un pequeño reto de reconocimiento: «encuentra tu calle» o «visita los 5 parques del barrio».
- Mantener el mundo de fantasía alrededor, para no perder el mar, las jefas ni las nevadas.

**Qué la puede estropear:**
- Querer «cualquier lugar del mundo» desde el principio: se multiplican los fallos de datos, los
  problemas de rendimiento y la dependencia de Overpass. Mejor un Leganés muy cuidado que mil
  barrios mediocres.
- Que el mapa real sea aburrido de jugar: en una ciudad real hay mucho tejado y poca agua.
  Habrá que hacer trampas de diseño (más fuentes, estanques mágicos) sin miedo.
- Descuidar la privacidad con niños: nada de GPS ni de «tu casa». Basta con «tu barrio».
- Olvidar la atribución: es lo único obligatorio y lo más fácil de cumplir.

Mi recomendación sincera: **hacer el prototipo de un kilómetro cuadrado de Leganés** antes de
decidir nada más. En una tarde se ve si «reconocer tu barrio» engancha. Si engancha, el resto del
plan es trabajo conocido.

## Nota sobre las fuentes

Desde el entorno donde se hizo la investigación no se pudieron abrir directamente las páginas de
`cloud.google.com` ni `developers.google.com`. Los datos de Google salen de búsquedas que
devolvían extractos de esas páginas oficiales (y de sus copias en `developers.google.cn`).
Conviene comprobar en la página en vivo:
- Las cifras exactas de cupo gratis por producto (sobre todo las 100.000 teselas 2D).
- El precio de las teselas 3D.
- La numeración actual de las cláusulas (la prohibición de «extraer/caché/calcar» se cita como
  sección 3.2.3 en fuentes de terceros).

Tampoco he podido confirmar en fuentes oficiales: los cupos exactos del plan gratis de MapTiler, qué
permite Mapbox sobre guardar datos, la situación actual de *The Walking Dead: Our World* ni el
tamaño real de los datos de Leganés (las cifras de tamaño son estimaciones).

## Fuentes

**Google Maps Platform**
- Condiciones del servicio: <https://cloud.google.com/maps-platform/terms>
- Condiciones específicas por servicio: <https://cloud.google.com/maps-platform/terms/maps-service-terms>
- Política de uso universal de Google Maps y Earth: <https://cloud.google.com/maps-platform/terms/other/universal-aup>
- Políticas de Map Tiles API: <https://developers.google.com/maps/documentation/tile/policies>
- Uso y facturación de Map Tiles API: <https://developers.google.com/maps/documentation/tile/usage-and-billing>
- Photorealistic 3D Tiles: <https://developers.google.com/maps/documentation/tile/3d-tiles>
- Cambios de precios de marzo de 2025: <https://developers.google.com/maps/billing-and-pricing/march-2025>
- Preguntas frecuentes de facturación: <https://developers.google.com/maps/billing-and-pricing/faq>
- Funciones retiradas (Gaming Services): <https://developers.google.com/maps/deprecations>
- Anuncio de Gaming Services (con aviso de retirada): <https://cloud.google.com/blog/products/maps-platform/google-maps-platform-gaming-services-now-available-everyone>
- Juegos que tuvieron que cambiar de proveedor (Automaton, 2021): <https://automaton-media.com/en/news/20211019-4449/>
- Caso de Next Games / The Walking Dead: Our World: <https://cloud.google.com/customers/next-games>

**OpenStreetMap**
- Copyright y licencia: <https://www.openstreetmap.org/copyright>
- Guía oficial de atribución (OSMF): <https://osmfoundation.org/wiki/Attribution>
- Consejos de atribución de la comunidad: <https://wiki.openstreetmap.org/wiki/Attribution>
- Guía de «obra producida»: <https://osmfoundation.org/wiki/Community_Guidelines/Produced_Work_-_Guideline>
- Preguntas frecuentes legales de la OSMF: <https://osmfoundation.org/wiki/Licence_and_Legal_FAQ>
- Overpass API: <https://wiki.openstreetmap.org/wiki/Overpass_API>
- Manual de Overpass (uso compartido, límites): <https://dev.overpass-api.de/overpass-doc/en/preface/commons.html>
- Hilo sobre saturación de Overpass (2025): <https://community.openstreetmap.org/t/overpass-api-performance-issues/140598>
- Política de teselas de openstreetmap.org: <https://operations.osmfoundation.org/policies/tiles/>
- Política de teselas vectoriales de OSM: <https://operations.osmfoundation.org/policies/vector/>
- Geofabrik, España: <https://download.geofabrik.de/europe/spain.html>
- BBBike extract: <https://extract.bbbike.org/>
- OpenFreeMap: <https://openfreemap.org>
- Protomaps: <https://protomaps.com/about>
- VersaTiles: <https://versatiles.org/overview.html>

**Otras alternativas**
- Precios de Mapbox: <https://www.mapbox.com/pricing/>
- Condiciones de MapTiler Cloud: <https://www.maptiler.com/cloud/terms/>
- Atribución de MapTiler: <https://docs.maptiler.com/guides/map-design/attribution/add-attribution/>
- Precios de Stadia Maps: <https://stadiamaps.com/pricing/>
- Preguntas frecuentes de Stadia Maps: <https://stadiamaps.com/faqs/>
- Precios de Esri: <https://developers.arcgis.com/pricing>
- Overture Maps (licencias por fuente): <https://docs.overturemaps.org/blog/2025/09/24/release-notes/>
- Overture en AWS: <https://registry.opendata.aws/overture/>
- Licencia de los productos del IGN: <https://www.ign.es/resources/licencia/Condiciones_licenciaUso_IGN.pdf>
- Política de datos del IGN: <https://www.ign.es/web/en/politica-datos>
- Centro de descargas del CNIG en datos.gob.es: <https://datos.gob.es/es/aplicaciones/centro-de-descargas>
- Catastro INSPIRE: <https://www.catastro.hacienda.gob.es/webinspire/index.html>
- Edificios INSPIRE del Catastro en datos.gob.es: <https://datos.gob.es/es/catalogo/e05250001-servicio-de-edificios-inspire>
- Condiciones de descarga del Catastro: <https://www.catastro.hacienda.gob.es/pdf/ovc/licdescargaES.pdf>

**Juegos**
- Pokémon GO y OSM (wiki de OSM): <https://wiki.openstreetmap.org/wiki/Pok%C3%A9mon_Go>
- 2017: Niantic pasa a OSM (OSM 20 años): <https://birthday20.openstreetmap.org/timeline/2017-niantic-switches-to-openstreetmap-as-the-base-map-for-pokemon-go>
- Playas falsas por Pokémon GO (foro de OSM, 2024): <https://community.openstreetmap.org/t/beware-of-fake-beaches-pokemon-go/112413>
- Niantic vende sus juegos a Scopely (TechCrunch, 2025): <https://techcrunch.com/2025/03/12/pokemon-go-maker-niantic-is-selling-its-games-division-to-scopely-for-3-5b>
- Niantic, «el siguiente capítulo»: <https://nianticlabs.com/blog/niantic-next-chapter>
- Next Games: Google Maps en The Walking Dead: Our World: <https://www.nextgames.com/articles/google-maps-will-power-next-games-and-amcs-upcoming-location-based-augmented-reality-mobile-game-the-walking-dead-our-world-first-gameplay-trailer-released>

**Leganés**
- Población y superficie: <https://en.wikipedia.org/wiki/Legan%C3%A9s> (cifra del INE 2025 no comprobada
  directamente en ine.es)

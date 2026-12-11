# Vida de Nube: modo historia (diseño)

Documento de diseño acordado con el dueño del juego. Todos los agentes que trabajen en la historia,
los capítulos o los jefes deben seguirlo. Si algo no encaja al implementarlo, propón el cambio en tu
informe en vez de improvisar otra cosa.

## Ideas que manda el dueño

- Empezar **pequeño y sencillo**: una zona del mapa, lo básico explicado con un mini tutorial, y lo
  demás se descubre investigando. **No dárselo todo hecho al jugador**: que piense y desbloquee.
- El juego se divide en **capítulos**. En cada capítulo se desbloquea poco a poco algo nuevo.
- Los **poderes sirven para algo** y se desbloquean por capítulos, no solo por subir de nivel.
- **10 jefes finales**, uno por capítulo, cada uno con su manera de derrotarlo.
  **Nunca** "soy más grande, te como": cada jefe es un pequeño puzle que pide preparación.
- **Mapa grande con leyenda**: tocar el minimapa (o la tecla M) abre un mapa a pantalla completa
  que se puede mover y ampliar, con leyenda.
- Fuera de las rutas tiene que haber cosas que hacer: retos, logros y misiones por región.

## Estructura de un capítulo

Cada capítulo = **una zona nueva + un poder nuevo + 3–5 misiones que lo enseñan + un jefe que lo exige**.

1. Se abre la zona del capítulo (la barrera que la cerraba desaparece) y la vieja nube lo cuenta en
   una tarjeta breve.
2. Las misiones enseñan el poder nuevo jugando, sin textos largos.
3. Para ir a por el jefe hay que **prepararse**: algo que conseguir, alguien a quien ayudar o una
   forma de nube concreta. El jefe no aparece (o es invencible) hasta estar preparado.
4. El jefe tiene **3 fases**, ataques que se avisan antes y un **punto débil** que solo deja ver el
   poder nuevo (y a veces los anteriores).
5. Al vencerlo: recompensa, tarjeta de la vieja nube y se abre el capítulo siguiente.
6. **Perder nunca acaba la partida**: el jefe te quita tamaño o agua y te deja reintentar.

## Capítulos, poderes y jefes

| Cap. | Zona | Poder nuevo | Jefe |
|---|---|---|---|
| 1 | Lago, pueblo y granja (valle) | Llover, beber, comer nubes | El Glotón |
| 2 | Ciudad y aeródromo | Rayo | La Escuadrilla Siembranubes |
| 3 | Bosque | Trueno (onda que aturde y espanta) | La Humareda |
| 4 | Costa y puerto | Ráfaga | Galerna |
| 5 | Alta montaña | Nevada | Cierza, la Ventisca |
| 6 | Zona industrial | Niebla densa | La Fábrica |
| 7 | Desierto | Granizo | Siroca, la Calima |
| 8 | Base secreta | Formas sigilosas (cirro, niebla) | Proyecto Nube Cero |
| 9 | Mar y archipiélago | Tornado y tromba marina | El Huracán Rival |
| 10 | Todo el mundo | La Tormenta Perfecta | El Anticiclón Eterno |

El tornado aparece antes como algo puntual (por ejemplo en la revancha contra la Fábrica), pero se
aprende de verdad en el capítulo 9. Las formas de nube se siguen descubriendo jugando, pero algunas
son necesarias para un jefe concreto.

## Los 10 jefes

1. **El Glotón** (valle). Una nube enorme que se traga a las nubecitas del valle. No se puede comer.
   Rescatas a las nubecitas antes que ella; hambrienta, se encoge y la sacas del valle con la lluvia.
2. **La Escuadrilla Siembranubes** (aeródromo). Avionetas que te persiguen y disuelven. Las esquivas
   y con el rayo dejas sin luz la torre del aeródromo para que no despeguen más. Los vecinos avisan de
   por dónde vienen.
3. **La Humareda** (bosque). Nube de humo negro nacida de un incendio: si le llueves, crece. El
   trueno la dispersa y la lluvia apaga los focos que la alimentan, en el orden que marca el viento.
4. **Galerna** (costa). Borrasca de ráfagas que te arrastra al mar. Llegas a su ojo con la ráfaga a
   contraviento y la deshaces cuando abre el ojo.
5. **Cierza, la Ventisca** (montaña). Te congela y te frena. Antes llevas a los montañeros al refugio
   para que enciendan hogueras que la debilitan; al final la entierras bajo su propio alud.
6. **La Fábrica** (industria). El jefe es el edificio: chimeneas con humo tóxico y drones. Te escondes
   con la niebla, provocas el apagón con el rayo en la subestación, tapas las chimeneas con lluvia y
   la rematas con un tornado sobre la torre central.
7. **Siroca, la Calima** (desierto). Invencible hasta prepararte: llenar el pozo de Arenales (los
   vecinos te dan "la gota del oasis"), aprender el granizo y tener la forma estrato. Conviertes su
   arena en barro y golpeas sus 3 núcleos con granizo cuando quedan al descubierto.
8. **Proyecto Nube Cero** (base secreta). Una máquina que aspira nubes. Te cuelas sin que te vean, la
   dejas sin luz y liberas al platillo, que te ayuda en la última fase.
9. **El Huracán Rival** (mar). Compite contigo por el agua caliente. Le robas el calor antes que él y
   le ganas en tu propia ciclogénesis.
10. **El Anticiclón Eterno** (todo el mundo). Seca el mundo; se le combate por fases en varias
    regiones con todos los poderes. El final cierra el ciclo del agua: llueves sobre el mar, nace una
    nubecita nueva y llega el epílogo.

Las cuatro jefas de estación que ya existen (Centella, Siroca, Galerna y Cierza) se reaprovechan:
Galerna, Cierza y Siroca pasan a ser los jefes 4, 5 y 7; Centella puede convertirse en un reto
opcional o en parte de otro jefe.

## Inicio y tutorial

- La partida nueva empieza en el **lago, el pueblo y la granja** (con el pasto, el río y las praderas
  del oeste: una zona amplia para curiosear, con rincones escondidos), con barreras naturales suaves
  alrededor (muro de viento, banco de niebla, bruma) que se abren capítulo a capítulo. Tras ellas se
  ve el paisaje, pero nada con lo que jugar.
- Empieza tranquilo: la vieja nube lo presenta paso a paso en un bocadillo, y cada paso espera a que
  lo hagas: flotar libremente, atrapar una nubecita, beber, llover sobre el huerto del granjero y
  recoger vapor. Solo entonces presenta al Glotón y salen las misiones (llover sobre el pueblo, comer
  nubes, mojar a las vacas, descubrir rincones, ayudar a un vecino) y el consejo de abrir Objetivos. El resto lo descubre
  el jugador. El capítulo 1 entero dura unos 8–12 minutos.

## Mapa grande con leyenda

- Se abre tocando el minimapa o con la tecla M; el juego se pausa.
- Arrastrar para moverse; pellizcar o rueda para ampliar.
- Leyenda con iconos que se pueden activar o desactivar: regiones, lugares descubiertos, misiones,
  jefes, corrientes de viento, sucesos activos y peticiones.
- Lo no visitado sale tapado por niebla.
- Tocar un sitio permite "Ir aquí": la flecha dorada te lleva.

## Partidas guardadas

Las partidas que ya existen se adaptan: si el jugador ya tiene poderes, regiones vistas o jefas
vencidas, se le coloca en el capítulo que corresponda y conserva lo que tiene. Nadie pierde progreso.

## Fases de trabajo

1. **Fase A** (un solo agente): armazón de capítulos y desbloqueos, inicio pequeño con barreras, mapa
   grande con leyenda y un molde común de jefes (fases, vida, ataques avisados, punto débil, arena,
   recompensa, reintento). Con un jefe de ejemplo completo (El Glotón).
2. **Fase B** (varios agentes en paralelo): el resto de jefes y las misiones de cada capítulo.
3. **Fase C**: probarlo de principio a fin, ajustar la dificultad y ampliar el bot para que juegue
   capítulos.

## Ideas guardadas para la parte final del juego

Ideas del dueño para más adelante (probablemente capítulos 9–10 o después del final). No están hechas:

- **Logro "Nube colosal"**: convertirte en una nube enorme, que tape una parte importante del mapa.
- **Logro "Apagón total"**: dejar la ciudad entera a oscuras (no solo una farola o la torre del aeródromo).
  Encaja con el rayo y con la subestación eléctrica y las torres de alta tensión de la zona industrial, que ya
  llevan la luz hacia el valle.
- **Logro "La gran tormenta"**: una tormenta gigantesca que ocupe todo el mapa o una parte muy grande de él.
  Puede ser parte de la Tormenta Perfecta del capítulo 10 o un reto que se desbloquea después del final.
- Estos logros deberían sentirse como el gran premio de haber llegado lejos: cámara muy alejada, cielo oscurecido
  en medio mundo, la gente de varias regiones reaccionando y un efecto visual memorable.

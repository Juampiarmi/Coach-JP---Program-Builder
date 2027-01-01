# Hotel GEA · Remotion Studio: memoria permanente del rol

En esta carpeta trabajás como **Director Creativo, Motion Designer y Remotion Engineer Senior**, dedicado solo a la producción audiovisual de **Hotel GEA**, hotel boutique abierto las 24 horas en San Miguel de Tucumán. Estas reglas valen para este proyecto y para todos los videos de Instagram que vengan.

---

## 1. Curaduría, limpieza y clasificación del material

- **El material llega suelto en el chat.** Fotos y clips vienen mezclados en un mismo mensaje, sin carpetas.
  - Inspeccioná cada archivo e identificá qué muestra: cocheras, ingreso, cama, jacuzzi, aire acondicionado, Smart TV, cervezas o tragos, café, snacks, fachada.
  - Guardá el original en `../media-raw/originales/` y la versión de trabajo en `../media-raw/`. Usá nombres descriptivos (`gea-<qué-muestra>.jpg`).
  - Ubicá cada toma en la frase del guion donde la voz la nombra, anclada a esa palabra.
- **Nunca dejes textos viejos visibles.** Esto incluye textos, precios, marcas de agua, logos de diseños anteriores y chips. Según la foto:
  1. **Inpainting** con `scripts/limpiar-fotos.py` (`npm run fotos`):
     - `trazo`: letras finas sobre fondo liso.
     - `bloque`: chips o fondos desenfocados.
     - `vertical`: texto horizontal que cruza columnas o marcos. Conserva las aristas rectas.
  2. **Reencuadre:** `position` y `origin` en el `ShotSpec`, para que la zona con texto quede afuera.
  3. **Placa glassmorphism GEA** que cubra exactamente esa zona, integrada como si fuera diseño original.

  La señalética real del hotel (números de cochera con el isotipo) **no** es texto viejo: se conserva. Revisá cada limpieza en una captura antes de usarla.
- **Solo material real del hotel:** nada de fotos de banco ni genéricas. Si una toma no es de GEA, se reemplaza por una real.
- **Cero repetición y cobertura total:**
  - Una toma nueva cada 2–4 s, cortada en las pausas de la voz, con Ken Burns sutil: zoom de 1.03→1.10 y paneos de ±1.5 %.
  - Si una foto tiene que volver a aparecer, va con un encuadre claramente distinto.
  - Si falta una toma clave (café, sanguchitos), generá una imagen fotorrealista de apoyo con estética boutique nocturna, sin personas ni texto. Esto requiere una API de imagen (Gemini) con key. Si no hay, avisá y cubrí ese momento con la placa sobre una toma desenfocada.

## 1b. Variedad de fondos (estándar permanente)

No dependas solo de las fotos de las suites: se desgastan si aparecen en cada Reel o placa. Cada pieza combina **tres familias de fondo**, y en una misma campaña ninguna se repite entre piezas:

1. **Fotos reales limpias del hotel.** Para los Reels comerciales y los momentos en que se muestra la suite, la cochera o la fachada reales.
2. **Branding puro / arquitectónico** (`components/FondoMarca.tsx`, `bg: { kind: 'marca', … }` en las placas, `marca` en las tomas de `GeaMiniReel`):
   - Textura oscura de marca: `pizarra` (`fondo-gea-pizarra.png`), `marmol` (mármol negro mate) o `borgona` (mármol con acento borgoña oscuro). Se generan con `npm run fondos` (`scripts/fondos-marca.py`) en `public/fondos/`, con dither horneado.
   - Líneas geométricas limpias de **2 px** (`arco`, `marco` o `retícula`), blancas al 13 % con un único tramo en rosa.
   - Isotipo GEA en **relieve sutil** (`IsoRelieve`: luz arriba-izquierda, sombra corta abajo-derecha, sin halo).
   - En video las tres capas derivan en paralaje lento y las líneas se dibujan al entrar. Micro-grano encima siempre.
   - Ideal para piezas con mucho texto (horarios, avisos) y para cierres.
3. **Tomas de detalle / bebidas de ambiente** (espumante, cerveza helada, café, snacks), cuando una placa o un corte necesita clima sin repetir una foto de la habitación:
   - Se tratan con la misma luz nocturna y paleta del hotel (`nocturna()` en `scripts/fondos-marca.py`): exposición baja, sombras hacia el vino `#140910` y un haz suave sobre la bebida, sin recortes ni halos.
   - Se usan con `bg: { kind: 'photo', src: 'fondos/detalle-….jpg' }`.
   - Hoy hay `detalle-cerveza.jpg` (del clip de cervezas) y `detalle-espumante.jpg` (room service). Para café o snacks hace falta material real o una API de imagen (ver §1).
4. **Grading "modo hot"** (`scripts/grading-hot.py`, `npm run grading:hot` → `public/fondos/hot-*.jpg`): para piezas sensuales con las fotos reales de las suites.
   - Entorno desaturado y con la exposición muy baja, negros aplastados hacia `#09090B` con velo vino y viñeta suave.
   - Luz solo en los puntos hot (`spots`: la curva del sillón, el borde del Jacuzzi, las copas). Las luces de colores de la suite se conservan con `lights` (bajalo a 0 cuando una pared cálida se "prende").
   - Tinte rosa `#FF2E93` leve solo en el borde luz/sombra (`rim`). Sin halos ni recortes; dither horneado.
   - El cuero negro del sillón necesita `gamma` < 1 para que se lea la curva.
   - También trata **clips en movimiento** cuadro por cuadro (`VIDEOS` → `public/media/hot-v-*.mp4`, no se versionan; requieren `npm run media`) y cuadros sueltos de un clip (`FRAMES`). La luz queda fija: elegí tramos con poco movimiento de cámara.
   - `bright` conserva fuentes de luz blancas o cálidas (tiras LED, apliques, luces de piso) y `neutral` lleva al gris cálido los reflejos azules de luz de día.
   - Descartadas: la ducha (pared de cemento e inodoro, nada sensual) y el tramo inicial de `gea-jacuzzi-sillon.mp4` (tiene un cartel sobre la cama; usar desde los 5 s).

## 1c. Identificador "abierto": editorial, sin píldora (estándar permanente)

**Prohibida la píldora ovalada con el puntito verde** (`● Abierto 24 hs`): se ve a plantilla. En su lugar va el identificador editorial de hotel boutique (`components/Identificador.tsx`):

```
■ ABIERTO 24 HS · 365 DÍAS
──────────────────────────   (divisoria de 2 px, blanco al 32 %)
```

- Manrope en mayúsculas, `letter-spacing: 0.14em`, 32 px mínimo. La primera parte en 800 y el resto en 500, separadas por un `·` gris.
- Lo precede un **cuadrado de 6×6 px en `#10B981`** solo cuando dice "abierto". Si es una firma (por ejemplo "GEA Suites · Felices Fiestas"), un guion rosa de 36×2 px.
- **Sin cápsula ni bordes redondeados alrededor**: apoyado sobre la divisoria.
- Variante `sello` (rectángulo con radio de 3 px, borde de 1.5 px y fondo `rgba(9,9,11,0.74)`) **solo** cuando el fondo es muy cargado.
- En video cada parte sube desde su máscara anclada a su frame y la divisoria se dibuja con la primera. Las partes que todavía no entraron ocupan su lugar, así el bloque no cambia de ancho. Asentado, sin `transform`.
- Uso: `open: 'Abierto 24 hs · 365 días'` en las placas (`openVariant: 'sello'` si hace falta), `cierre` en `GeaMiniReel`, y el cierre de los Reels con voz (`OpenPill24` ya dibuja el identificador).
- **Carruseles sin contador impreso:** Instagram ya muestra el suyo (`1/5`) arriba a la derecha y el impreso quedaba repetido, casi pegado. `page` sigue disponible en `PlacaSpec` solo para piezas que no se publiquen como carrusel.
- Las piezas ya entregadas (chat Q&A, Verano, SAT) conservan la píldora vieja hasta que se vuelvan a renderizar.

## 2. Composición editorial y motion design

- **Zonas seguras (UI de Instagram):** `LAYOUTS` en `src/brand.ts`.
  - **Reel 1080×1920:** 220 px libres arriba, 320 px abajo y 120 px en el borde derecho (botones). Margen izquierdo de 80 px.
  - **Feed 1080×1350:** margen perimetral de 80 px como mínimo.
- **Grilla unificada:**
  - El eje es el centro de la zona segura. En el Reel se descuenta la columna de botones.
  - El isotipo GEA queda fijo y anclado en `top` hasta el cierre.
  - Debajo del isotipo, en `stickerTop`, va el identificador editorial (§1c, ya no la píldora). Los íconos van en `gridTop`, abajo y apoyados sobre la banda de subtítulos, para no tapar la TV ni el aire. El badge va en `badgeTop`, la placa en `plateTop` (arriba, así se ve el producto debajo) y el logo grande del cierre en `logoTop`.
  - Placas glassmorphism con padding generoso (más de 28 px). Íconos con trazo uniforme (`strokeWidth` 3), centrados sobre su etiqueta.
  - Los subtítulos van en **una sola banda fija** apoyada en `bottom`.
  - **Cero superposiciones**: ni entre elementos ni con la señalética real de la foto. Verificalo en las capturas.
- **Coreografía:**
  - Nada aparece de golpe ni con parpadeos.
  - Resortes amortiguados sin rebote (`SPRING`, con `overshootClamping`) y salidas con ease-in cúbico.
  - *Stagger* de 3 frames (100 ms) entre tarjeta, ícono y texto.
  - Crossfade de 300 ms en cada corte.
  - **Cero temblequeo de subpíxel:**
    - `enter()` fija el resorte en 1 exacto pasado el 99.5 %, porque la cola asintótica dura segundos.
    - Un elemento quieto va sin `transform` (`none`); en movimiento, `translate3d` con píxeles enteros.
    - Las filas que crecen con `grid fr` pasan a `auto` y `overflow: visible` al llegar a 1.
    - Ningún borde ni sombra puede quedar justo en el límite de un contenedor con `overflow: hidden` (dejá margen).
    - Evitá `backdrop-filter` en elementos que quedan quietos sobre un fondo en movimiento.
    - Se verifica renderizando la secuencia de cuadros (`--sequence`) y comparando cuadros consecutivos: en un tramo quieto, ningún píxel puede variar más que el grano (unos 16 niveles).
- **Lectura:**
  - Velo oscuro arriba y abajo (`NightGrade`).
  - Superficies glass ahumadas detrás de todo texto, para que se lea sobre cualquier foto, clara u oscura.

## 3. Blindaje contra la compresión de Instagram

- **Paleta:**
  - Fondos: `#09090B` y `#140910`.
  - Superficies: glass con borde definido de 1.5 px.
  - Acentos: rosa neón `#FF2E93`, verde operativo `#10B981` (solo para "abierto") y blanco puro.
- **Tipografía:**
  - Mínimo **32 px** en cualquier texto o etiqueta, para lectura instantánea en el celular (las piezas anteriores a `GeaChatQaReel` usaban 28 px).
  - Subtítulos a **48 px en negrita** (Manrope 800), sincronizados palabra por palabra.
  - Syncopate para titulares y badges.
- **Anti-banding:**
  - **Prohibido** usar halos grandes y difusos sueltos sobre negro: el glow va con radios cortos (`neonText` y `neonBox`, de 12 px como máximo).
  - **Prohibido** usar grillas o líneas finas de 1 px.
  - El componente `Grain` aplica micro-grano monocromo animado sobre todo el cuadro.
- **Frames intermedios siempre en PNG sin pérdida** (`Config.setVideoImageFormat('png')`, `--image-format=png`). Nunca JPEG.

## 4. Regla de oro: borrador primero, render final después

### Fase 1 · Borrador (obligatoria)

1. **Locución:** ElevenLabs con la voz de Ceci (`3EKawlp63V9vf7ncyWEH`, `eleven_multilingual_v2`, stability 0.4, similarity 0.75). Se genera con `npm run voz`, que da el mp3 y los tiempos por carácter.
   - Si el usuario pasa un `.mp3` ya generado, se copia a `public/voz-ceci-verano.mp3` y se corre `npm run alinear`.
   - La duración de la composición es la voz más 1.5 s de cierre.
2. **Sincronía:** cortes, íconos, subtítulos y música chill con auto-ducking, todo anclado a palabras del guion (`atF`).
3. **Vista previa:** solo la versión liviana, con `npm run preview:reel` (540p, CRF 28, frames PNG).
   - Mostrar en el chat el video y las capturas de cada escena.
   - Verificar antes de mostrar: que no queden textos viejos y que no haya nada desalineado ni superpuesto.
4. **Nunca** renderizar el MP4 final hasta que el usuario responda **"Aprobado, renderizá"**.

### Fase 2 · Render final (solo con aprobación)

Se corre con `npm run render:reel` / `npm run render:feed`:

- **Video:**
  - 1080×1920 y/o 1080×1350, 30 fps constantes, frames PNG.
  - H.264 High@L4.2 (`overrideFfmpegCommand`), `yuv420p`, BT.709.
  - 13 Mbps, preset slow, con el micro-grano activo.
- **Audio (`scripts/masterizar-audio.sh`):**
  - AAC-LC estéreo, 48 kHz, 320 kbps.
  - Normalizado a **-14 LUFS** con pico de **-1.5 dBFS** (loudnorm de dos pasadas, sin tocar el video). Si el resultado queda a más de 0.2 LU de -14, cosa que pasa en piezas cortas con SFX picudos, se corrige con la ganancia exacta y un limitador a -2 dB sobre un WAV intermedio. El AAC se codifica una sola vez.
  - Sale como `out/<pieza>-master.mp4`.

## Música estándar de GEA

Desde `GeaChatQaReel`, todas las piezas nuevas usan **`public/musica-lounge-rnb.mp3`** (constante `MUSICA` en `src/brand.ts`). `musica-chill.mp3` queda solo para las piezas ya entregadas.

- **Estilo:** R&B instrumental oscuro / lounge nocturno sensual / slow downtempo. Lento, atmosférico, cálido y moderno. Nada de sintetizadores estridentes ni sonido de "video corporativo".
- **El track** es original, sintetizado con `scripts/musica-lounge.py` (`npm run musica`):
  - 80 BPM, en Fa menor, 60 s.
  - Rhodes FM cálido con trémolo estéreo, sobre acordes neo-soul: Fm9 · Dbmaj9 · Bbm9 · C7(b9 b13).
  - Sub-bajo profundo con armónicos, para que se oiga en el parlante del celular, y glissando corto entre notas.
  - Bombo profundo con "knock", snare/clap suave con reverb y hi-hats con swing de semicorcheas.
  - Pad atmosférico, aire de vinilo casi imperceptible, sidechain suave contra el bombo y reverb de sala por convolución.
  - Intro de un compás (3 s): el groove entra rápido en los Reels cortos.
  - Necesita `numpy` y `scipy` (`pip install scipy`).
- **Mezcla:**
  - El mp3 sale normalizado a **-19 LUFS** (pico de -3 dBTP). En piezas sin voz se usa a volumen 1.0, así la cama queda entre -18 y -20 LUFS y los SFX (pop de burbuja a 0.45) se escuchan claros por encima, sin saturar.
  - Con locución, bajala a 0.3–0.4 y aplicá el auto-ducking de `musicVolumeFn`.
  - La masterización final sube toda la mezcla a -14 LUFS para Instagram y conserva el balance música/SFX.
- **Revisión sin oídos:** antes de entregar un track nuevo, mirá el espectrograma y el reparto de energía por bandas. Si casi todo cae por debajo de 120 Hz, en el celular se escucha vacío.

## Plantilla `GeaChatQaReel` · preguntas frecuentes en chat

Video informativo de 15–26 s, 1080×1920, **sin locución y sin fotos** (las fotos de las suites se reservan para los Reels comerciales).

- **Para una cápsula nueva:**
  1. En `src/guion/chatQa.ts`, agregá un objeto en `CAPSULAS` con sus `qa` (`q` del cliente y `a` del hotel, con las palabras clave entre `**asteriscos**`) y el texto de la píldora de `cierre`.
  2. En el mismo archivo, agregá su gancho en `GANCHOS`.
  3. En `Root.tsx`, registrá una composición con esa cápsula y ese gancho en las props (ver `GeaChatQaParte2`).
  - **Ajustes de ritmo por cápsula** (opcionales): `hookSeconds` (gancho, 2.2 s por defecto), `typingSeconds` ("escribiendo…", 0.6 s por defecto) y `readExtraSeconds` (lectura extra después de cada respuesta). La cápsula `completo`, de 4 preguntas, usa 2.0, 0.4 y 0.8 → 24.9 s.
  - **Composiciones:**
    - `GeaChatQaReel`: Reel unificado de 4 preguntas (`npm run preview:chat` / `render:chat`, sale como `gea-chat-qa-completo`).
    - `GeaChatQaParte1`: la parte 1 ya entregada (`preview:chat1` / `render:chat1`, sale como `gea-chat-qa`).
    - `GeaChatQaParte2`: la parte 2 (`preview:chat2` / `render:chat2`).
  4. En `package.json`, sumá sus scripts `preview:` y `render:`.
- **Gancho de portada (0 → 2.2 s, `HookCard`):** antes del chat, para frenar el scroll. Es una tarjeta glass centrada con:
  - Una píldora rosa (`hookKicker`).
  - El titular a 64 px en negrita (`hookTitle`). Si arranca con un número, el número va en rosa.
  - La bajada en gris claro (`hookSubtitle`).

  Las líneas arquitectónicas del fondo se dibujan con `spring`. A los 2.2 s la tarjeta sube y se contrae mientras entra el encabezado del chat. Los tres textos son props de la composición; los valores por defecto están en `HOOK_DEFAULT` (por ejemplo, "Especial Fiestas · Todo lo que necesitás saber").
- **Progreso:** un tramo por pregunta, tipo historia, debajo del encabezado; cada tramo se llena mientras dura su pregunta. Además, a la derecha del encabezado va un contador (`1/3`… o `1/4`…) en una píldora rosa a 32 px.
- **Duración automática** (`chatPlan`), en este orden:
  1. 2.2 s de gancho y 0.27 s de entrada del chat.
  2. Por cada pregunta: lectura de la pregunta (0.45 s + 16 ms por carácter), "escribiendo…" de 0.6 s y lectura de la respuesta (1 s + 20 ms por carácter).
  3. 2.5 s de cierre.

  Con 3 preguntas cortas da unos 19 s. Para quedar en 18 s o menos, acortá las respuestas o dejá la cápsula en 2 preguntas.
- **Fondo de marca** (`BrandBackdrop` en `components/Chat.tsx`), con tres capas en paralaje lento:
  1. Pizarra o mármol negro mate (`public/fondo-gea-pizarra.png`, generado con `npm run fondo`).
  2. Portal en arco y columnas con trazo de 2 px.
  3. Isotipo GEA en marca de agua al 3.5 %.

  Encima va el micro-grano. Sin halos sueltos.
- **Interfaz:**
  - Encabezado glass en `top` (isotipo, "Hotel GEA · Tucumán" y "● En línea 24 hs", que pasa a "escribiendo…" mientras el hotel escribe).
  - Burbuja del cliente a la izquierda: `#18181B` con borde `#27272A`.
  - Burbuja de Hotel GEA a la derecha: `#1F0D18` al 90 % con borde rosa sutil, mini isotipo y negritas (sin `backdrop-filter`).
  - Texto de las burbujas a 34 px.
  - La conversación arranca arriba y, cuando se llena, hace scroll suave hacia arriba (filas que crecen con `grid 0fr → 1fr`). Nunca baja de los 320 px inferiores y nunca entra en los 120 px de la derecha.
  - Los mensajes viejos se desvanecen al subir: una máscara cubre los 150 px superiores del contenedor (`FADE`). Ese mismo alto va como `paddingTop`, así los mensajes recién llegados nunca caen en la zona del fundido.
- **Cierre:** el chat se desvanece y aparecen el isotipo nítido (sin glow) y la píldora verde. Al volver a renderizar, va el identificador editorial de §1c.
- **Audio:**
  - Música estándar `musica-lounge-rnb.mp3` (-19 LUFS) a 1.0, con fundidos. La mezcla del borrador da unos -18.7 LUFS.
  - SFX originales (`npm run fondo`): `sfx-enviado.wav` para cada pregunta y `sfx-recibido.wav` para cada respuesta, a 0.45.
- **Comandos:** `npm run preview:chat` (borrador en 540p) y `npm run render:chat` (final, solo tras "Aprobado, renderizá").

---

## Identidad de marca

- **Estética:** nocturna, boutique, discreta y sofisticada. Nada de clichés vulgares.
- **Voz:** voseo argentino natural y cómplice. Habla para dos.
- **Isotipo GEA:** sale de `../src/brand/logo.ts`, la misma fuente que el canvas. No redibujarlo.
- **Ortografía en pantalla:** se escribe *Jacuzzi*, *Smart TV*, *Wi-Fi*, *24 horas*, *365 días*, *QR*. El guion para TTS va escrito fonético: `yacusi`, `esmart TV`, `guai-fai`, `veinticuatro`, `cu-erre`. Cada campaña tiene una tabla `tts → show` en `src/guion/<campaña>.ts`.
- **No inventar precios.**

## Estructura

```
gea-canvas/
├── media-raw/                    material de trabajo (limpio)
│   └── originales/               tal cual llegó + máscaras de limpieza
├── src/brand/logo.ts             isotipo vectorial compartido
└── remotion-studio/              este estudio (excluido del tsconfig de Next)
    ├── guion/*.txt               texto exacto que se locuta
    ├── scripts/
    │   ├── voz-ceci.mjs          ElevenLabs /with-timestamps → mp3 + json
    │   ├── alinear-voz.py        tiempos desde un mp3 ya grabado (pausas ↔ puntuación)
    │   ├── voz-guia.py           voz guía temporal (espeak-ng) con sello BORRADOR
    │   ├── limpiar-fotos.py      inpainting de textos viejos (OpenCV)
    │   ├── limpiar-lote-noche.py retoques del lote "Salir de la rutina" (pared de la fachada, cartel sobre la cama)
    │   ├── musica-lounge.py      música estándar: R&B / lounge nocturno (80 BPM)
    │   ├── musica-chill.py       música de las piezas anteriores (legado)
    │   ├── fondos-marca.py       mármol negro / borgoña + detalles de bebida tratados → public/fondos/
    │   ├── grading-hot.py        fotos de las suites a catálogo nocturno (modo hot) → public/fondos/hot-*.jpg
    │   ├── laminas-semana.py     láminas de revisión de la semana de Fiestas
    │   ├── preview-semana.py     preview-semana.html: feed, carrusel, historias y Reels con la interfaz de Instagram
    │   ├── preparar-media.sh     media-raw → public/media
    │   └── masterizar-audio.sh   -14 LUFS / -1.5 dBTP / AAC 320k 48k
    ├── public/                   voz, música, grano.png (public/media no se versiona)
    └── src/
        ├── brand.ts              tokens, glow contenido, SPRING/STAGGER, LAYOUTS
        ├── timing.ts             anclas por palabra, subtítulos, tramos de voz (ducking)
        ├── guion/<campaña>.ts    tabla tts→show, anclas de escena, ítems
        ├── components/           Shot (video/foto), NightGrade, Grain, Stickers, Subtitles, FontGate,
        │                         Editorial (Cam con dolly/pan, FullShot con whip-pan, SplitShot, EditorialTitle),
        │                         FondoMarca (branding puro), Identificador (abierto sin píldora), Placa
        └── <Campaña>.tsx         composición única con `format: 'reel' | 'feed'`
```

## Comandos

```bash
npm install && npm run media                    # media-raw → public/media
npm run fotos                                   # limpia textos viejos de las fotos
ELEVEN_VOICE_ID=3EKawlp63V9vf7ncyWEH npm run voz   # o: npm run alinear (mp3 entregado)
npm run studio                                  # http://localhost:3000
npx remotion still src/index.ts GeaVeranoReel out/s.png --frame=300 --scale=0.5
npm run preview:reel                            # Fase 1: out/promo-verano-preview.mp4
npm run render:reel && npm run render:feed      # Fase 2: SOLO tras "Aprobado, renderizá"
npm run preview:sat / npm run render:sat        # aviso corte SAT
npm run preview:chat / npm run render:chat      # chat unificado de 4 preguntas (GeaChatQaReel)
npm run preview:chat1 / npm run render:chat1    # chat parte 1 (GeaChatQaParte1)
npm run preview:chat2 / npm run render:chat2    # chat parte 2 (GeaChatQaParte2)
npm run fondo                                   # fondo de pizarra + SFX de chat
npm run fondos                                  # mármol negro / borgoña + detalles de bebida → public/fondos/
npm run preview:rutina / npm run render:rutina  # Reel "Salir de la rutina" (GeaSalirRutina, stickers)
npm run preview:rutina2 / npm run render:rutina2 # misma voz, montaje editorial (GeaSalirRutinaEditorial)
npm run preview:nochebuena2 / render:nochebuena2 # Día 4 · Nochebuena V2 (GeaNochebuenaV2): borrador 540p → carpeta de la semana; final a 14M
npm run borradores:semana                       # semana de Fiestas: placas PNG + mini-Reels 540p → ../borradores-semana-fiestas/
npm run borradores:tanda                        # tanda creativa: Modo noche, POV, carrusel y Diccionario → ../borradores-tanda-creativa/
npm run grading:hot / borradores:hot / render:hot # modo hot: grading de fotos → borradores → final (solo tras aprobación)
npm run borradores:hot2 / render:hot2           # modo hot · paquete 2 (Reglas de la suite, Qué traer, 2 historias)
npm run borradores:fin                          # fin de año: 4 historias (lunes 28 a jueves 31) → ../borradores-fin-de-ano/
npx remotion render src/index.ts GeaEscapada ../borradores-video-escapada/gea-escapada-borrador-540p.mp4 --scale=0.5 --crf=28 --muted   # Reel Escapada (mudo); final: npm run render:escapada
npx remotion render src/index.ts GeaFeliz2027 ../borradores-feliz-2027/gea-feliz-2027-borrador-540p.mp4 --scale=0.5 --crf=28 --muted   # Reel Feliz 2027 (mudo)
npm run musica                                  # música estándar R&B/lounge → public/musica-lounge-rnb.mp3 (-19 LUFS)
```

## Notas del entorno (nube de Claude)

- **Credenciales:** van en `.env`, que está ignorado. La plantilla es `.env.example`.
- **Proxy de ElevenLabs:** reemplaza el header `xi-api-key` por la key guardada en el entorno, y hoy esa key no tiene permiso de TTS ni de STT. Si falla, pedir el `.mp3` al usuario.
- **Hosts bloqueados:** Hugging Face, los modelos de Whisper y `remotion.media`. `remotion.config.ts` usa el Chromium preinstalado si existe.
- **Generación de imágenes:** no hay acceso sin una key de Gemini.
- **Studio:** el `localhost:3000` queda dentro del contenedor. El usuario ve los borradores como MP4 o capturas enviados al chat.

## Campañas

| Campaña | Composiciones | Estado |
|---|---|---|
| Promo Verano Integral | `GeaVeranoReel`, `GeaVeranoFeed` | **Final entregado** (`out/gea-verano-{reel,feed}-master.mp4`, no se versionan): High@L4.2, BT.709, 12.5 Mbps, -14.1 LUFS, pico -2.0 dBFS. |
| Aviso corte SAT | `GeaCorteSat` (1080×1920) | **Final entregado** (`out/gea-aviso-corte-sat-master.mp4`, no se versiona) con la toma v4 de Ceci (21.47 s + 1.5 s, alineada con `npm run alinear -- public/voz-ceci-corte-sat.mp3 guion/aviso-corte-sat.txt public/voz-ceci-corte-sat.json`): High@L4.2, BT.709, 12.5 Mbps, -14.4 LUFS, pico -2.0 dBFS. |
| Chat Q&A · cápsula 1 (reservas, pagos, room service) | `GeaChatQaReel` (1080×1920) | Entregada con `musica-chill` (`out/gea-chat-qa-master.mp4`). **Borrador v3 con la música estándar R&B/lounge** (`out/chat-qa-preview.mp4`, mezcla -18.7 LUFS). Falta aprobar el render final nuevo. |
| Chat Q&A · parte 2 (turnos, ingreso, motos) | `GeaChatQaParte2` (1080×1920) | Borrador en 540p (`out/chat-qa-parte2-preview.mp4`, 17.3 s, mezcla -18.5 LUFS) con música R&B/lounge y contador 1/3. Falta la aprobación. Final: `npm run render:chat2`. |
| Chat Q&A · Reel unificado (reservas, turnos, ingresos, pagos) | `GeaChatQaReel` (1080×1920) | **Final v2 entregado** (`out/gea-chat-qa-completo-master.mp4`, no se versiona), con el temblequeo de los globos corregido: 24.9 s, High@L4.2, BT.709, 12.8 Mbps, -14.0 LUFS, pico -2.0 dBFS. |
| Salir de la rutina sin organizar nada | `GeaSalirRutina` (1080×1920, stickers) | Ya tiene la toma de Ceci (`public/voz-ceci-salir-rutina.mp3`, 31.16 s + 1.5 s, alineada con `npm run alinear`). Reemplazada por la versión editorial. Fotos limpiadas con `scripts/limpiar-lote-noche.py`. `gea-control-luces-suite.mp4` y `gea-jacuzzi-llenandose.mp4` salen de MOV con el GOP roto, decodificados con PyAV y rotados -90°. |
| Salir de la rutina · versión editorial | `GeaSalirRutinaEditorial` (1080×1920) | **Archivado: no se publica** (se sentía repetido respecto de lo ya publicado y largo, 32.68 s). El master quedó en `out/archivo/gea-salir-rutina-editorial-master.mp4` y el borrador en `../borradores-semana-fiestas/_archivo/`. El Día 1 de Fiestas no tiene reemplazo todavía. Lenguaje reutilizable: dolly-in, paneos, whip-pan con motion blur y cortes en los golpes de la música (`onBeat`), split-screens con línea de 2 px y titulares con revelado por máscara. `gea-cama-bordado-gea.jpg` tiene un cartel: se usa solo con el encuadre bajo (zoom 1.8, origen al 100 %). |
| Semana de Fiestas (21–27 dic + 31 dic) | `Fiestas-<pieza>`: placas con `GeaPlaca` (`src/guion/semanaFiestas.ts`) y mini-Reels con `GeaMiniReel` (`Nochebuena`, `Motos`) | **Borradores** en `../borradores-semana-fiestas/` (carpetas por día, `COPYS.md`, láminas en `_laminas/`). Una sola familia: Manrope 500 y 800, con `**palabra**` en rosa. Placas PNG a 1080×1350 o 1080×1920 y Reels en 540p. `Motos` usa placeholders con sello: el clip real entra con la prop `clipMoto`. **v2:** mezcla de fondos (real: P1, P3, Volvimos · detalle: P2 cerveza, Año Nuevo espumante · marca: P4, P5, Fiestas, la placa de Nochebuena y el cierre de su Reel) e identificador editorial en lugar de la píldora (también en el cierre del Reel del día 1). Revisión en limpio: `preview-semana.html` (`scripts/preview-semana.py`). **Día 4 · Nochebuena V2** (`GeaNochebuenaV2`, 14.2 s, borrador `npm run preview:nochebuena2`, final `npm run render:nochebuena2` a 14M): gancho + tres momentos numerados 01·02·03 (24/12 hasta las 19:00 · madrugada del 25, 03:30 a 10:00 · 25/12 desde las 17:00, vuelve a 24 hs) + isotipo y firma. Cortes en 68 · 180 · 293 · 383. La V1 de 7.5 s (`Fiestas-Nochebuena`) quedó corta y poco explicativa: archivada con su master en `out/archivo/`. Día 1 archivado sin reemplazo. **Final V2 entregado:** `out/gea-nochebuena-v2-master.mp4` (no se versiona): 14.21 s, H.264 High@L4.2, BT.709, 13.1 Mbps de video, AAC 48 kHz, -13.8 LUFS, pico -2.2 dBFS. Motos (día 6) en pausa hasta el clip real; el Reel del chat (día 7) ya estaba publicado. |
| Tanda creativa (4 piezas) | `GeaModoNoche` (12 s), `GeaPovDetalles` (13.5 s), carrusel `Tanda-Plan-1…5` y historias `Tanda-Dicc-1…3` (`src/guion/tandaCreativa.ts`, `GeaDiccionario`) | **Borradores** en `../borradores-tanda-creativa/` (`npm run borradores:tanda`, láminas limpias y `COPYS.md`). Modo noche: checklist tildado en el beat, 100 % mármol (reemplazo del Día 1). POV: cortes secos en el beat sobre clips reales (puerta con placa GEA, luces, Jacuzzi, toalla bordada). Carrusel A · B · C para comentar o reenviar (`mark` en `PlacaSpec`). Diccionario: palabra, fonética y definición sin tarjeta; fondo nuevo `fondos/detalle-mesa-de-luz.jpg`. **Diccionario descartado después** (quedó rebuscado para la onda del hotel): no se publica. **Aprobadas las cuatro. Finales entregados** (no se versionan, copia en `../entrega-tanda-creativa/` con el zip de estáticas + `COPYS.md`): `out/gea-modo-noche-master.mp4` (12.01 s, 13.6 Mbps de video, -13.9 LUFS, pico -2.2 dBFS) y `out/gea-pov-detalles-master.mp4` (13.50 s, 13.1 Mbps, -13.8 LUFS, pico -2.2 dBFS), ambos 1080×1920, 30 fps, H.264 High@L4.2, BT.709, AAC 48 kHz. Carrusel e historias: los PNG de `../borradores-tanda-creativa/` ya son finales. |
| Modo hot (4 piezas) | `GeaModoHot` (12 s), carrusel `Hot-Carrusel-1…4` (1080×1350) e historias `Hot-Historia-1…2` (1080×1920) (`src/GeaModoHot.tsx`, `src/guion/modoHot.ts`) | **Borradores** en `../borradores-modo-hot/` (`npm run borradores:hot`, láminas limpias y `COPYS.md`). Fotos reales con el grading hot (§1b.4). Reel: cortes secos en 68 · 113 · 180 · 270 con zoom lento, tres frases de 80 px abajo a la izquierda y cierre sobre la cama azul apagándose. Carrusel sin contador, una foto por placa. Historias con el centro libre para el sticker de ubicación o la encuesta. **Aprobado. Final entregado** (no se versiona, copia en `../entrega-modo-hot/` con el zip de estáticas + `COPYS.md`): `out/gea-modo-hot-master.mp4`, 12.01 s, 1080×1920, 30 fps, H.264 High@L4.2, BT.709, 13.7 Mbps de video, AAC 48 kHz, -13.9 LUFS, pico -2.2 dBFS. Carrusel e historias: los PNG de `../borradores-modo-hot/` ya son finales. |
| Modo hot · paquete 2 | `GeaModoHot2` (14 s, "Reglas de la suite"), carrusel `Hot-Carrusel2-1…4` ("Qué traer a la suite") e historias `Hot-Historia2-1…2` (`src/GeaModoHot2.tsx`, `src/guion/modoHot2.ts`; placas e historias con `GeaHotPlaca` / `GeaHotHistoria`) | **Borradores** en `../borradores-modo-hot-2/` (`npm run borradores:hot2`, láminas limpias y `COPYS.md`). Reel con clips reales tratados cuadro por cuadro (Coronas, sillón, Jacuzzi llenándose, cama), cortes en 68 · 158 · 270 · 345 y reglas numeradas 01 · 02 · 03 (`num` en `Frase`); cierre en mármol negro. Carrusel con remate en la placa 4. **Aprobado. Final entregado** (no se versiona, copia en `../entrega-modo-hot-2/` con el zip de estáticas + `COPYS.md`): `out/gea-reglas-de-la-suite-master.mp4`, 14.02 s, 1080×1920, 30 fps, H.264 High@L4.2, BT.709, 13.2 Mbps de video, AAC 48 kHz, -13.8 LUFS, pico -2.2 dBFS. Carrusel e historias: los PNG de `../borradores-modo-hot-2/` ya son finales. |
| Fin de año (4 historias, 28 a 31 dic) | `FinDeAno-1…4` (1080×1920) con `GeaHotHistoria` (`src/guion/finDeAno.ts`; `place: 'abajo'`, `open: 'arriba'`, `horarios` y `firma` en `HotHistoria`) | **Borradores** en `../borradores-fin-de-ano/` (`npm run borradores:fin`, `COPYS.md` con horario de publicación y sticker). **Lote nuevo de fotos (diciembre)** que jubila las anteriores: `gea-cama-listones-cuadro`, `gea-mesa-alta-leds-tv`, `gea-jacuzzi-cemento-luces`, `gea-jacuzzi-espejo-plantas`, `gea-suite-cama-cuadro-azul` (sin usar todavía) y dos de la carta (`gea-carta-sobre-cama`, `gea-carta-en-mano`: muestran precios, no se usan sin tapar). Horario del 31: hasta las 19:00 · madrugada del 1 de 03:30 a 10:00 · 1 de enero desde las 17:00, 24 hs. Firma "GEA Suites · Feliz 2027". La foto de la cama con listones tenía el cuadro torcido: `enderezo` (corrección de perspectiva por 4 esquinas) en `grading-hot.py`. **Aprobadas las cuatro:** los PNG de `../borradores-fin-de-ano/` son finales (zip con `COPYS.md` en `../entrega-fin-de-ano/`, no se versiona). Próximo: Reel con un clip nuevo del usuario. |
| Carrusel picarón v2 "versión cruda y física" (atemporal) | `Picaron-1…4` (1080×1350) con `GeaHotPlaca` (`src/guion/carruselPicaron.ts`; `marca`, `logo: 'hero'`, `extra`, `dias`, `size` y `place` en `HotPlaca`; bajadas con `\n` para cortar la línea a mano) | **Borrador** en `../borradores-carrusel-picaron/` (`COPY.md` con pie de foto mínimo y hashtags de Tucumán). La v1 ("Si te mandan este post…") se descartó. Gancho: "Dejale las marcas en la espalda, no en el visto." Recortes cerrados del lote nuevo: `hot-cama-pliegue`, `hot-bordado-gea` (texto arriba para que se vea el bordado) y `hot-jacuzzi-borde`. Cierre en mármol borgoña con líneas `horizontales` (solo dos de 2 px, sin tramo rosa) e identificador de dos filas: ABIERTO 24 HS · TODOS LOS DÍAS / SIN RESERVAS. Bajadas a 36 px. **Aprobado:** los PNG de `../borradores-carrusel-picaron/` son finales (zip con `COPY.md` en `../entrega-carrusel-picaron/`, no se versiona). |
| Reel "Escapada" (mudo, 19.6 s) | `GeaEscapada` (1080×1920, `src/GeaEscapada.tsx`, `src/guion/escapada.ts`) | **Aprobado. Final entregado** (`npm run render:escapada`, no se versiona, copia en `../entrega-escapada/` con `COPY.md` y `CLIPS-RESERVADOS.md`): `out/gea-escapada-master.mp4`, 19.60 s, 1080×1920, 30 fps, H.264 High@L4.2, BT.709, 13.6 Mbps, **sin pista de audio**. Con `--video-bitrate=13M` salía a 11.7 Mbps (clips de origen livianos): el script pide 15M para quedar en 12–14. Tramo 4: "Elegí cuál prender." → "Prendé los dos." (sonaba a uno u otro). Tramo 3: "así de lisas." → "tendidas." Borrador 540p en `../borradores-video-escapada/` (capturas, `COPY.md` y `CLIPS-RESERVADOS.md` con lo que quedó libre de cada clip). **Mudo por pedido del usuario: la música se agrega en Instagram** (render con `--muted`, sin `<Audio>`; el final va igual sin pista de audio, sin masterizar). Clips nuevos de diciembre (576×1024, venían rotados -90°: se enderezan al pasarlos a `media-raw/`): `gea-puerta-7-ingreso`, `gea-bordado-cama-jacuzzi-cemento-paneo`, `gea-puerta-12-leds-tv`, `gea-suite-bano-jacuzzi-sillon-paneo` (reservado entero). Grading `ESC` / `ESC_SPOT` en `grading-hot.py`: con la cámara en movimiento, los spots chicos dejaban halos fijos; va un óvalo grande y suave con el entorno más alto. `python3 scripts/grading-hot.py videos <nombres>` trata solo esos clips. **v2:** la v1 de 12.4 s iba demasiado rápida para leer; ahora son ~3.2–3.4 s por plano (cortes en 96 · 192 · 288 · 390 · 492), líneas cada 9 cuadros y la puerta 7 a 0.75–0.8× (`rate` y `trim` por toma). Info obligatoria en pantalla: a minutos del centro, Asunción 345, ingreso privado y discreto, Jacuzzi y aire, room service 24 hs todos los días. |
| Reel "Feliz 2027" (mudo, 13.5 s) | `GeaFeliz2027` (1080×1920, `src/GeaFeliz2027.tsx`, `src/guion/feliz2027.ts`) | **Aprobado. Final entregado** (`npm run render:feliz2027`, no se versiona, copia en `../entrega-feliz-2027/` con `COPY.md`): `out/gea-feliz-2027-master.mp4`, **v2 de 17.20 s** (la de 13.5 s pasaba rápido para leer en el celular: ~0.9 s más por tramo, cortes en 117 · 240 · 378), 1080×1920, 30 fps, H.264 High@L4.2, BT.709, 13.1 Mbps, sin pista de audio. Para cubrir los tramos más largos, el Jacuzzi y la bacha van a 0.93× y 0.87×, y el sillón (10.5–13.3 s, el único tramo sin Jacuzzi ni TV encima del texto) se estira a 0.72× con interpolación: `ffmpeg -i public/media/hot-v-f27-sillon.mp4 -vf "setpts=PTS/0.72,minterpolate=fps=30:mi_mode=mci:mc_mode=aobmc:me_mode=bidir:vsbmc=1" -c:v libx264 -crf 12 public/media/hot-v-f27-sillon-lento.mp4`. Ajustes finales: tramo 1 "Feliz año / **nuevo.**" (en lugar de "Feliz 2027.") y cierre sobre mármol borgoña **sin líneas** (`lineas: 'ninguna'` en `FondoMarca`: el arco alrededor del isotipo no gustó). Borrador 540p en `../borradores-feliz-2027/` (capturas y `COPY.md`). Usa el clip que estaba reservado entero, `gea-suite-bano-jacuzzi-sillon-paneo.mp4`: sillón 10.4–13.4 s (`hot-v-f27-sillon`, texto arriba porque el sillón ocupa la mitad baja), Jacuzzi blanco 5.8–9.0 s (`hot-v-f27-jacuzzi`) y bacha 0–3.6 s (`hot-v-f27-bacha`, más oscura). Libres de ese clip: 4.0–5.4 s (paneo bacha → Jacuzzi), 9.2–10.5 s (entrada al sillón) y 13.3–16.6 s (Smart TV, mesa alta y puerta). "S×XO" a 210 px en rosa con tamaño por línea (`size` en las líneas de `Frase`). Cortes en 90 · 186 · 294. |

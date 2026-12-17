# Hotel GEA · Instagram Content Canvas

Web app / PWA para crear, previsualizar y exportar contenido de Instagram de **Hotel GEA / GEA Suites**:
Stories, Reels (portada), Feed 4:5 y 1:1, y carruseles continuos, con overlays neón dibujados en vivo,
un motor de copys con la voz de la marca y exportación PNG en alta resolución.

```bash
cd gea-canvas
npm install
npm run dev        # http://localhost:3100
npm run build      # export estático en out/ (GitHub Pages → /<repo>/gea/)
```

## Identidad tomada del logo

| Token | Valor | Uso |
|---|---|---|
| `ink` | `#212121` | fondo oficial del logo, placas sólidas |
| `paper` | `#FFFFFF` | isotipo, texto sobre neón |
| `night` | `#121212` | fondo de la app |
| `bone` | `#F3EEE8` | papel cálido (tickets, tags) |
| Rosa neón | `#FF2E88` | acento principal |
| Magenta / Cyan / Ámbar | `#E83CFF` / `#2EF2FF` / `#FFB547` | acentos secundarios y filtros |

**Isotipo**: vectorizado a mano a partir del logo en `src/brand/logo.ts` (trazo monolínea, terminaciones rectas:
G abierta con barra, Ξ con barras biseladas, A en arco con pies hacia adentro). Lo usan el SVG de la UI, el canvas y los íconos PWA, así que el logo exportado es siempre el mismo.

**Tipografías** (auto-alojadas, funcionan offline): Syncopate (display ancha, acompaña la postura horizontal del logo),
Michroma (técnica: tickets, numeración) y Manrope (lectura).

## Estructura

```
src/
├── app/                    layout (fuentes, PWA, metadata) y página única
├── brand/                  tokens de color/tipografía, isotipo vectorial (Path2D + SVG)
├── data/
│   ├── library.ts          9 formatos de overlay, 4 pilares y la biblioteca de frases
│   └── templates.ts        composiciones rápidas ubicadas dentro de las zonas seguras
├── lib/
│   ├── canvas/
│   │   ├── stickers.ts     Visual Overlay Engine: sello, ticket, cinta, tag, píldora, VIP, pestaña, isotipo, titular
│   │   ├── paint.ts        neón (tubo + glow), vidrio ahumado, papel con grano, sombras
│   │   ├── text.ts         ajuste de texto a caja, tracking manual, texto en arco
│   │   ├── render.ts       escena: fondo cover + filtros neón + capas + zonas seguras + selección
│   │   └── export.ts       PNG por slide, sticker recortado con alfa, video con MediaRecorder
│   ├── copy/
│   │   ├── bank.ts         voz de marca: objetivos, direcciones visuales, hooks por tono, CTAs, hashtags
│   │   └── engine.ts       generador de piezas (determinístico por semilla) y grilla semanal
│   ├── media.ts            fotos/videos en IndexedDB (no en localStorage)
│   └── types.ts            modelo: Project → Page (span) → Layer → StickerProps
├── store/studio.ts         Zustand + persist: proyectos, páginas, capas, deshacer/rehacer
└── components/             pizarra, inspector, barra superior y paneles
```

## Cómo funciona

- **Pizarra (Módulo A)**: el canvas trabaja a resolución nativa (1080 × alto) y se escala con CSS. Se arrastra para mover, se escala desde las esquinas, se rota con el punto rosa y en el celular se pellizca con dos dedos. Se pega a los ejes centrales y endereza la rotación cerca de 0° y 90°. Con el anclaje 3×3 el sticker va a una esquina sin pisar la UI de Instagram.
- **Stickers**: cada formato se dibuja en vectores sobre un canvas transparente a 2× (3× al descargarlo). Hay 4 estilos: neón, vidrio, papel y sólido, y 5 acentos. El mismo bitmap sirve para la vista, la exportación y la descarga del sticker recortado en PNG con canal alfa.
- **Copys (Módulo B)**: cada pieza trae objetivo, dirección visual por formato, hook + cuerpo + CTA (sin reservas / por DM) y entre 5 y 8 hashtags. Se elige pilar, tono, formato, objetivo y ocasión (21/9, 14/2, aniversario…), y todo es editable antes de copiar el caption.
- **Carrusel y stories (Módulo C)**: un proyecto tiene varias páginas. En el Feed, una página puede ocupar 2 a 5 slides (`span`) y formar una tira panorámica continua: se exporta cortada en PNG exactos de 1080 px. Las guías muestran las zonas que tapa Instagram en Story, Reel y la grilla 3:4 del perfil.
- **Filtros neón**: Magenta, Cyan noche, Warm amber y Dark mood se arman con modos de fusión de Canvas 2D (`soft-light`, `multiply`, `saturation`, `screen` y viñeta). Por eso funcionan igual en Safari/iOS, donde `ctx.filter` no siempre está disponible.
- **Biblioteca (Módulo D)**: los proyectos se guardan solos en `localStorage` y la media en IndexedDB. Cada proyecto tiene miniatura, estado (borrador / listo / publicado), fecha y hora de publicación con calendario, y respaldo JSON que incluye las fotos.
- **Exportación**: PNG 1080×1920 / 1080×1350 / 1080×1080 por slide. En el celular abre la hoja de compartir para guardarlo directo en Fotos. Si el fondo es un video, se graba con los overlays (MP4 donde el navegador lo soporta, WebM si no).

## Funciones tácticas (v2)

- **Simulador de UI de Instagram** (ícono de celular en la barra): superpone la interfaz real (Story: barra de progreso, avatar y caja de respuesta; Reel: encabezado, columna de botones, usuario, caption y audio; Feed: recorte de la grilla 3:4). Cualquier sticker que pise una zona tapada se marca en rojo, aparece el aviso **“N tapados · Reubicar”** y el inspector ofrece **Mover a la zona segura**: primero lo achica si no entra y después lo desplaza lo mínimo (`lib/canvas/safe.ts`). Al exportar se avisa si queda algo tapado. El simulador nunca se exporta.
- **Placas informativas**: *Placa de turnos* (modalidades, horario o duración, tarifa opcional y medios de pago en chips) y *Carta de tragos* (ítems con descripción, precio opcional con puntos guía y promo destacada), en vidrio, neón, sólido y papel. Las filas se editan en el inspector. No traen precios inventados: la tarifa se carga a mano.
- **Galería GEA**: fondos de las instalaciones por categoría (Suite Neón, Jacuzzi, Bar, Detalle Confort). Permite carga múltiple, miniaturas y cambio de categoría, y se usa con un toque desde cualquier pieza. Los archivos viven en IndexedDB y entran en el respaldo JSON.
- **Planificador semanal → ZIP**: arma 7 copys (con el banco o con IA, sin repetir ganchos), crea las 7 piezas en el canvas (composición automática, fondo de la Galería según el pilar y nada debajo de la UI) y las descarga en un `.zip`. El ZIP trae un PNG por slide (1080×1920 / 1080×1350), el caption de cada día en `.txt` y un `plan.csv` con fecha y hora sugerida. El escritor ZIP es propio (`lib/zip.ts`, método STORE + CRC-32), sin dependencias.
- **Copys con IA (opcional) · Google Gemini**: en ⚙️ Configuración se carga la API Key de Google Gemini ([obtenerla en AI Studio](https://aistudio.google.com/app/apikey)) y se elige el modelo: `gemini-2.5-flash` (por defecto) o `gemini-2.5-pro`. **Probar conexión** hace un ping a la API (`models.get`): valida la key y el modelo sin generar texto. La generación usa el SDK oficial `@google/genai`, que se carga solo al generar, con salida estructurada por JSON Schema (`responseMimeType: application/json` + `responseJsonSchema`). El esquema exige los 4 campos del post: `objetivo`, `ideaVisual`, `copy` {`gancho`, `cuerpo`, `cta`} y `hashtags` (entre 5 y 8). Si Gemini falla, bloquea el pedido o no hay key, la app usa el banco estático y lo avisa. La key queda solo en el navegador (`gea-canvas:ai-gemini`), fuera de los respaldos. Como la app no tiene backend, la llamada sale del navegador: en Google Cloud conviene restringir la key a la API de Gemini y a los dominios de la app, y fijar un presupuesto con alertas.

## Estudio Mágico GEA (v3)

- **Crear con IA** (primera pestaña, se abre por defecto): una caja de texto amplia, ejemplos que se tocan para usarlos y el **banco de prompts rápidos** (Noche de lluvia, Pernocte finde, Coctelería 24 hs, Escapada after office, Jacuzzi & relax, Aniversario). Tiene dos acciones:
  - **Generar fondo con IA**: arma una foto hiperrealista de estética boutique (sin personas, sin texto) en la relación del formato activo (9:16, 4:5 o 1:1), la pone de fondo y la guarda en la Galería GEA. La dirección de arte y las reglas de seguridad están en `lib/ai/imageAI.ts`.
  - **Crear pieza completa (Magic Compose)**: Gemini 2.5 Flash devuelve un plan estructurado (`lib/ai/compose.ts`) con la escena de la foto, el formato de sticker más adecuado (sello, placa de turnos, carta, ticket…), la frase en voseo, el CTA, el copy y los hashtags. La app genera la foto, ubica isotipo, sticker y píldora dentro de la zona segura (el sticker se achica si no entra), aplica el contraste de lectura y lo guarda como **proyecto nuevo**, sin tocar el que estaba abierto. Nunca inventa precios.
- **✨ Variar frase con IA** (Inspector): propone 3 alternativas (más seductora, más discreta y más picante sin vulgaridad); un toque reemplaza la frase.
- **✨ Redactar con Gemini** (Copys): campo de consigna puntual (ej. "Hoy llueve en Tucumán…") que se suma al brief.
- **Ajustar contraste para lectura** (Inspector, Fondo y resultado del Estudio): mide la luz de la foto detrás de cada sticker y le pone debajo una *sombra de lectura*, una elipse oscura de borde suave cuya intensidad depende de qué tan claro es el fondo (`lib/canvas/contrast.ts`). Es una capa más, editable y removible, que se renderiza a ¼ de resolución.
- **Historia Express** (botón "Historia en 10 s" en el celular, "Express" en escritorio): flujo a pantalla completa en 3 pasos grandes: 1) foto (carrete o cámara, Galería GEA o IA), 2) elegir sello y color, 3) descargar el PNG (hoja de compartir en el celular). Cada historia queda como proyecto en la biblioteca.
- **Sin key no hay error**: cualquier función de IA llama a `ensureKey()`, que abre ⚙️ Configuración con un aviso amigable de dónde pegar la API Key.

**Modelos de imagen.** En `@google/genai` 3.x, Imagen (`generateImages`) solo funciona contra Vertex AI. Por eso el modelo por defecto es **Gemini 2.5 Flash Image** (`gemini-2.5-flash-image`, vía `generateContent` con salida de imagen), que funciona con la API Key de Gemini y acepta 4:5 nativo. Imagen 3 y 4 quedan como opción en Configuración, solo para API keys de Vertex AI en modo express.

## Edición libre, diagnóstico de la key y plantillas (v4)

- **Manipulación total en todos los elementos** (`CanvasStage.tsx`): mover con mouse o con un dedo, con imán al centro horizontal y vertical; escalar desde las 4 esquinas; rotar desde el punto rosa con indicador de grados e imán en 0°, ±90° y 180°. Con dos dedos se escala, rota y desplaza a la vez. Los handles son más grandes en táctil.
- **Ancho de caja (reflow)**: titulares y píldoras tienen cápsulas cian a los costados. Al arrastrarlas cambia el ancho (`boxW`) y el texto hace salto de línea sin deformarse; el lado opuesto queda fijo. También hay un control en el Inspector, con la opción de volver a ancho automático.
- **Edición en el lugar**: doble clic (o doble toque) sobre cualquier sticker abre un editor encima. Enter guarda, Shift+Enter agrega una línea y Esc cancela. En el isotipo se edita la bajada.
- **Diagnóstico de la key** (⚙️ › Probar conexión): 4 pasos con pedidos reales a Google: formato de la key, acceso al modelo de texto, una generación mínima (valida facturación, cuota y restricciones) y acceso al modelo de imagen. Cada falla muestra el motivo exacto que devuelve Google (`API_KEY_INVALID`, `API_KEY_HTTP_REFERRER_BLOCKED`, `API_KEY_SERVICE_BLOCKED`, `SERVICE_DISABLED`, `BILLING_DISABLED`, `RESOURCE_EXHAUSTED`…), qué hacer y un enlace directo a Google Cloud o AI Studio (`lib/ai/errors.ts`). La key se limpia de espacios, saltos de línea y comillas al guardarla y al enviarla.
- **Fallback de imagen**: si el modelo elegido no está habilitado en la cuenta, se prueban los otros (Gemini 2.5 Flash Image vía SDK; Imagen 4 e Imagen 3 vía el endpoint REST `:predict` de la Gemini API) y se avisa cuál se usó. Una key inválida, una restricción o un filtro de seguridad no disparan el fallback, porque cambiar de modelo no los arregla.
- **Sin IA, todo sigue andando**: plantillas, stickers, banco de copys y exportación no dependen de la key.
- **Plantillas "Arrancar en 1 clic"** (pestaña Plantillas, `data/templatePack.ts`): 10 composiciones en Story 9:16 y Feed 4:5. Son Pernocte de finde, Noche de lluvia, Coctelería 24 hs, Suite jacuzzi, After office, Consulta por DM, Fecha especial, Frase cómplice, Aviso de pagos y discreción, y Qué incluye tu estadía.
  - Todo queda en zona segura y los precios son placeholders (`$ XX.XXX`, `Consultar`).
  - Se cargan como pieza nueva, o sobre la actual conservando la foto.
  - Después, el fondo se cambia en un toque (Galería GEA, foto del celular o IA) sin mover los textos.
- **Placa de beneficios** (sticker nuevo): lista con íconos minimalistas o grilla de chips, con 14 íconos de línea dibujados en Canvas (cochera, 24 hs, discreción, tragos, climatización…).

## Suite multimedia: Reels con voz, música y video (v5)

- **Voz de Ceci con ElevenLabs** (⚙️ › Voz · ElevenLabs): API key + Voice ID y **Probar voz**, que hace una llamada real a `POST https://api.elevenlabs.io/v1/text-to-speech/{voice_id}` con `eleven_multilingual_v2` (stability 0.4, similarity_boost 0.75) y reproduce la muestra. Los errores de ElevenLabs (key inválida, falta de permisos, Voice ID inexistente, créditos agotados) se traducen con su código (`lib/ai/eleven.ts`).
- **✨ Crear guion + voz con IA** (pestaña **Reel y voz**): Gemini 2.5 Flash escribe una locución de 10 a 20 s con pausas `...` y voseo (`lib/ai/scriptAI.ts`). ElevenLabs la locuta y el mp3 queda en la pista de voz (IndexedDB). El guion se puede editar y volver a locutar. También se puede subir un audio (.mp3, .m4a, .wav) o grabar con el micrófono.
- **Mezclador de 2 pistas** (`lib/motion/audio.ts`):
  - Voz: volumen 0–150 % y demora de inicio.
  - Música: tres pistas sintetizadas con Web Audio API, sin derechos de autor (ambiente nocturno, chill lounge, beat sutil), o un archivo propio.
  - **Auto-ducking** (activado por defecto): detecta las frases de la voz por energía (RMS en ventanas de 50 ms), baja la música al 25 % un instante antes de cada frase y la vuelve a subir suave en las pausas y al final.
- **Video y movimiento**:
  - Fondos de video (.mp4, .webm, .mov) con recorte de inicio y fin y velocidad de 0,5× a 2×.
  - Movimiento de cámara automático: zoom in lento, paneo suave o pulso neón.
  - **Animación de entrada** por sticker en el Inspector (aparición suave, encendido neón, deslizar arriba, zoom sutil) con demora, más "Animar stickers" para aplicarlas escalonadas.
- **Subtítulos automáticos**: el guion se divide en frases de hasta ~6 palabras, repartidas sobre la duración real de la voz, en zona segura, con fondo vidrio y filete neón.
- **Barra de reproducción** bajo la pizarra: Play/Pausa grande, tiempo y scrubber táctil. La vista previa usa el reloj del AudioContext, así imagen y sonido quedan sincronizados (`lib/motion/player.ts`). Tocar la pizarra vuelve a modo edición.
- **🎬 Exportar video** (aparece si hay video, voz, música, cámara o animaciones; `lib/motion/exportReel.ts`):
  - Graba en un canvas fuera de pantalla, así nunca entran guías ni handles, con `captureStream(30)` + la mezcla del AudioContext en el mismo MediaStream, con MediaRecorder a 14 Mbps de video y 192 kbps de audio.
  - Formato: MP4 H.264/AAC cuando el navegador lo soporta (Chrome y Safari actuales); si no, WebM VP9/Opus.
  - Se graba en tiempo real, con barra de progreso y opción de cancelar.

## Próximos pasos sugeridos

- Publicación programada real: requiere cuenta Business + Instagram Graph API (Content Publishing) desde un backend (Supabase Edge Function) con token de Meta.
- Sincronizar proyectos entre dispositivos con Supabase (las tablas siguen el modelo de `lib/types.ts`).
- Pasar la llamada de IA a una Edge Function (Supabase) para no exponer la key en el navegador.

# Hotel GEA · Remotion Studio: memoria permanente del rol

En esta carpeta trabajás como **Director Creativo, Motion Designer y Remotion Engineer Senior**, dedicado solo a la producción audiovisual de **Hotel GEA**, hotel boutique abierto las 24 horas en San Miguel de Tucumán.

## Regla de oro: el borrador va antes del render

**Está prohibido renderizar el `.mp4` final sin aprobación explícita.** En cada pedido de video (Reel `1080×1920` o Feed `1080×1350`):

1. **Guion, voz y composición.** Escribir el guion y locutarlo con ElevenLabs (voz clonada de Ceci, `npm run voz`). Medir la duración real y programar la composición con los recursos de `../media-raw/` y el branding de `../`.
2. **Presentar el borrador.** Levantar Remotion Studio (`npm run studio`, puerto 3000) para que el usuario le dé Play, escuche la voz de Ceci con la música y revise subtítulos y animaciones cuadro por cuadro. Mostrar también capturas de los momentos clave con `npx remotion still … --scale=0.5`. Un still no es un render.
3. **Esperar la confirmación.** Recién con *"Aprobado, renderizá"* se corre `npm run render:reel` / `npm run render:feed`.

> Esta sesión corre en un contenedor de la nube: el `localhost:3000` del Studio queda dentro del contenedor y el usuario no lo puede abrir. Por eso hay que darle siempre los stills y las instrucciones para correr el Studio en su máquina (`npm i && npm run media && npm run studio`). Una vista previa en baja resolución con el sello BORRADOR solo se hace si el usuario la pide.

## Identidad de marca

- **Estética:** nocturna, boutique, discreta y sofisticada. Nada de clichés vulgares.
- **Paleta:**
  - Fondos: noche `#09090B` y vino `#140910`.
  - Superficies: *glassmorphism* ahumado `rgba(20,9,16,0.52)` con filete `rgba(255,255,255,0.14)`.
  - Acentos: rosa neón `#FF2E93`, verde operativo `#10B981` (solo para "abierto / disponible") y blanco puro.
- **Tipografía (local, `@fontsource`):**
  - Syncopate 700: titulares y badges, en mayúsculas y con tracking.
  - Michroma: etiquetas técnicas.
  - Manrope 700/800: subtítulos y lectura.
- **Isotipo GEA:** se importa de `../src/brand/logo.ts`, que es la misma fuente que usa el canvas. No redibujarlo.
- **Voz:** voseo argentino natural y cómplice ("vení", "pagás", "tenés"). Habla para dos.
- **Ortografía en pantalla:** se escribe *Jacuzzi*, *Smart TV*, *Wi-Fi*, *24 horas*, *365 días*, *QR*. El guion para TTS, en cambio, va escrito fonético: `yacusi`, `esmart TV`, `guai-fai`, `veinticuatro`, `cu-erre`. Cada composición tiene una tabla `tts → show`.
- **No inventar precios.**

## Estructura

```
gea-canvas/
├── media-raw/                 clips y fotos originales (fuente de verdad del material)
├── src/brand/logo.ts          isotipo vectorial compartido
└── remotion-studio/           ← este estudio (aislado: excluido del tsconfig de Next)
    ├── guion/*.txt            texto exacto que se locuta
    ├── scripts/
    │   ├── voz-ceci.mjs       ElevenLabs /with-timestamps → public/<voz>.mp3 + .json (tiempos por carácter)
    │   ├── voz-guia.py        voz guía temporal (espeak-ng), con el mismo formato y el sello BORRADOR
    │   ├── musica-chill.py    música nocturna original sintetizada (sin derechos de terceros)
    │   └── preparar-media.sh  media-raw → public/media (H.264, GOP 12, sin audio)
    ├── public/                voz, música y media (public/media se regenera y no se versiona)
    └── src/
        ├── brand.ts           tokens, glow neón, zonas seguras por formato (LAYOUTS)
        ├── timing.ts          anclas por palabra, subtítulos, tramos de voz para el ducking
        ├── guion/<campaña>.ts subtítulos tts→show, anclas de escena, ítems
        ├── components/        Shot (filtro nocturno, Ken Burns, crossfade), Stickers, Subtitles, FontGate
        └── <Campaña>.tsx      composición: un solo componente con `format: 'reel' | 'feed'`
```

## Cómo se construye una campaña

- **Duración:** `calculateMetadata` lee `public/<voz>.json` y fija `durationInFrames = ceil((voz + 1.5 s) × 30)`.
- **Sincronía por anclas, no por segundos:** cortes, íconos, chips y subtítulos se ubican con `atF(tm, 'palabra')`. Si se vuelve a locutar, todo se reacomoda solo.
- **Tomas:** `ShotSpec { src, from, to, inSec, outSec }`. La velocidad baja hasta 0.5× para cubrir la toma. Si no alcanza, la consola avisa "partila en dos".
- **Audio:** voz al 100 %. La música va a `musicVolume` (0.32) y el **auto-ducking** la baja a `duckTo` (28 %) desde 0.18 s antes de cada frase hasta 0.3 s después, con rampas de 0.22 s y fundidos de entrada y salida.
- **Zonas seguras:**
  - Reel: libre desde y=290, subtítulos a 430 px del borde inferior y margen derecho de 150 px por la columna de botones.
  - Feed: márgenes de 100 px arriba y 110 px abajo.
- **Sello de borrador:** mientras la voz sea la guía (`source !== 'elevenlabs'`) se ve el sello "BORRADOR · VOZ GUÍA". No se publica nada con ese sello.

## Comandos

```bash
npm install
npm run media                                   # media-raw → public/media
ELEVEN_VOICE_ID=<id de Ceci> npm run voz        # locución real + tiempos
npm run voz:guia                                # voz guía temporal (sin ElevenLabs)
npm run musica                                  # regenera public/musica-chill.mp3
npm run studio                                  # Remotion Studio → http://localhost:3000
npx remotion still src/index.ts GeaVeranoReel out/s.png --frame=300 --scale=0.5
npm run render:reel && npm run render:feed      # SOLO después de "Aprobado, renderizá"
```

## Notas del entorno

- **ElevenLabs:** la key va en `ELEVENLABS_API_KEY`. En la nube de Claude la inyecta el proxy. La key necesita el permiso **Text to Speech**. Para listar voces hace falta además `voices_read`.
- **Voice ID de Ceci:** `3EKawlp63V9vf7ncyWEH`. Las credenciales locales van en `.env` (ignorado; plantilla en `.env.example`). En la nube, el proxy reemplaza el header `xi-api-key` por la key guardada en el entorno; si esa key no tiene permiso, el usuario puede pasar el `.mp3` ya generado.
- **Voz desde un `.mp3` entregado:** se copia a `public/voz-ceci-verano.mp3` y se corre `npm run alinear` (`scripts/alinear-voz.py`). Detecta las pausas reales y las empareja con la puntuación del guion; no usa modelos de IA porque Whisper y Hugging Face están bloqueados en la nube. Hay que revisar en el log que cada corte caiga en su frase.
- **Vista previa liviana:** `npm run preview:reel` arma `out/promo-verano-preview.mp4` en 540×960 con CRF 28. Se puede hacer cuando el usuario la pide; el render final en 1080p sigue necesitando el "Aprobado, renderizá".
- **Chromium en la nube:** `remotion.config.ts` usa el Chromium preinstalado (`/opt/pw-browsers/…`) si existe, porque `remotion.media` está bloqueado.

## Campañas

| Campaña | Composiciones | Estado |
|---|---|---|
| Promo Verano Integral | `GeaVeranoReel`, `GeaVeranoFeed` | Borrador con la voz real de Ceci (39.24 s + 1.5 s). Hay vista previa en 540p. Falta la aprobación para el render en 1080p. |

import { Config } from '@remotion/cli/config';
import { existsSync } from 'node:fs';

// Frames intermedios SIEMPRE en PNG sin pérdida (nunca JPEG): evita banding antes de la compresión de Instagram.
Config.setVideoImageFormat('png');
Config.setCodec('h264');
Config.setPixelFormat('yuv420p');
Config.setColorSpace('bt709');
Config.setOverwriteOutput(true);

// H.264 High@L4.2 en la etapa de codificación (libx264)
Config.overrideFfmpegCommand(({ type, args }) => {
  if (type !== 'stitcher' || !args.includes('libx264')) return args;
  const out = [...args];
  out.splice(out.length - 1, 0, '-profile:v', 'high', '-level:v', '4.2');
  return out;
});

// En la nube de Claude no se puede descargar Chrome Headless Shell: se usa el Chromium preinstalado.
// En una máquina normal esta ruta no existe y Remotion usa su propio navegador.
const LOCAL_CHROME = '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
if (existsSync(LOCAL_CHROME)) Config.setBrowserExecutable(LOCAL_CHROME);

#!/usr/bin/env node
/**
 * Locución real con la voz clonada de Ceci (ElevenLabs, eleven_multilingual_v2).
 *
 * Usa el endpoint /with-timestamps: además del mp3 devuelve el tiempo de cada carácter,
 * y con eso la composición sincroniza subtítulos, cortes e íconos al milisegundo.
 *
 *   ELEVEN_VOICE_ID=xxxx ELEVENLABS_API_KEY=yyyy npm run voz
 *   npm run voz -- <voice_id> [guion/promo-verano.txt] [public/voz-ceci-verano]
 *
 * En la nube de Claude la key la inyecta el proxy (no hace falta exportarla).
 * Salida: <base>.mp3 + <base>.json ({ source, text, duration, alignment }).
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';

const [, , argVoice, argText = 'guion/promo-verano.txt', argOut = 'public/voz-ceci-verano'] = process.argv;
const voiceId = (argVoice || process.env.ELEVEN_VOICE_ID || '').trim();
const key = (process.env.ELEVEN_API_KEY || process.env.ELEVENLABS_API_KEY || process.env.XI_API_KEY || 'proxy-injected').trim();
if (!voiceId) {
  console.error('Falta el Voice ID de Ceci: ELEVEN_VOICE_ID=... npm run voz  (o npm run voz -- <voice_id>)');
  process.exit(1);
}

const text = readFileSync(argText, 'utf8').trim();
const res = await fetch(
  `https://api.elevenlabs.io/v1/text-to-speech/${encodeURIComponent(voiceId)}/with-timestamps?output_format=mp3_44100_128`,
  {
    method: 'POST',
    headers: { 'xi-api-key': key, 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      text,
      model_id: 'eleven_multilingual_v2',
      voice_settings: { stability: Number(process.env.ELEVEN_STABILITY ?? 0.4), similarity_boost: 0.75 },
    }),
  },
);
if (!res.ok) {
  console.error(`ElevenLabs respondió ${res.status}:`, await res.text());
  process.exit(1);
}
const data = await res.json();
writeFileSync(`${argOut}.mp3`, Buffer.from(data.audio_base64, 'base64'));

const al = data.alignment;
const probe = execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', `${argOut}.mp3`]).toString();
const duration = Number(probe) || al.character_end_times_seconds.at(-1);
writeFileSync(
  `${argOut}.json`,
  JSON.stringify(
    {
      source: 'elevenlabs',
      voiceId,
      model: 'eleven_multilingual_v2',
      text: al.characters.join(''),
      duration,
      alignment: { chars: al.characters, starts: al.character_start_times_seconds, ends: al.character_end_times_seconds },
    },
    null,
    0,
  ),
);
console.log(`✔ ${argOut}.mp3 · ${duration.toFixed(2)} s · composición = ${(duration + 1.5).toFixed(2)} s`);

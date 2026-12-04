'use client';
import { useRef, useState } from 'react';
import { ExternalLink, Loader2, Mic, Volume2 } from 'lucide-react';
import { textToSpeech } from '@/lib/ai/eleven';
import { cleanKey } from '@/lib/ai/errors';
import { useAi, voiceReady } from '@/lib/ai/settings';
import { ErrorNote } from './ErrorNote';
import { Btn, Field, inputCls } from './ui';

const SAMPLE = 'Hola, soy Ceci, de Hotel GEA... Esta noche, la suite te espera. Sin reservas, llegás y listo.';

/** Configuración de ElevenLabs: API key, Voice ID de Ceci y prueba de voz real. */
export function VoiceSettings() {
  const ai = useAi();
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<unknown>(null);
  const [ok, setOk] = useState(false);
  const audio = useRef<HTMLAudioElement | null>(null);

  const test = async () => {
    setBusy(true);
    setErr(null);
    setOk(false);
    try {
      const blob = await textToSpeech(SAMPLE);
      audio.current?.pause();
      const el = new Audio(URL.createObjectURL(blob));
      audio.current = el;
      await el.play().catch(() => undefined);
      setOk(true);
    } catch (e) {
      setErr(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mt-5 border-t border-line pt-4">
      <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold text-white">
        <Mic className="h-4 w-4 text-neon" /> Voz · ElevenLabs
      </h3>
      <p className="mb-3 text-[12px] leading-snug text-white/55">Para locutar los Reels con la voz clonada de Ceci (modelo multilingüe v2).</p>
      <div className="space-y-3">
        <Field label="API Key de ElevenLabs">
          <div className="flex gap-1">
            <input
              type={show ? 'text' : 'password'}
              autoComplete="off"
              spellCheck={false}
              className={`${inputCls} font-mono text-xs`}
              placeholder="sk_…"
              value={ai.elevenKey}
              onChange={(e) => {
                ai.set({ elevenKey: cleanKey(e.target.value) });
                setOk(false);
              }}
            />
            <Btn onClick={() => setShow(!show)} className="shrink-0">
              {show ? 'Ocultar' : 'Ver'}
            </Btn>
          </div>
        </Field>
        <Field label="Voice ID de Ceci / Locución GEA">
          <input
            autoComplete="off"
            spellCheck={false}
            className={`${inputCls} font-mono text-xs`}
            placeholder="Ej.: 21m00Tcm4TlvDq8ikWAM"
            value={ai.voiceId}
            onChange={(e) => {
              ai.set({ voiceId: cleanKey(e.target.value) });
              setOk(false);
            }}
          />
        </Field>
        <a href="https://elevenlabs.io/app/voice-lab" target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[11px] text-neon hover:underline">
          Dónde encontrar el Voice ID (ElevenLabs › Voices) <ExternalLink className="h-3 w-3" />
        </a>
        <Btn variant="primary" onClick={test} disabled={!voiceReady(ai) || busy}>
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Volume2 className="h-4 w-4" />} Probar voz
        </Btn>
        {ok && <p className="rounded-lg bg-emerald-500/10 p-2.5 text-[12px] text-emerald-200 ring-1 ring-emerald-400/30">Funciona: está sonando una muestra con la voz de Ceci.</p>}
        {!!err && <ErrorNote error={err} />}
        <p className="text-[10.5px] leading-snug text-white/40">La key de ElevenLabs también queda solo en este navegador y fuera de los respaldos. Cada locución consume caracteres de tu plan.</p>
      </div>
    </div>
  );
}

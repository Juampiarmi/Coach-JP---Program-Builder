'use client';
import { useState } from 'react';
import { Contrast, Loader2, Sparkles } from 'lucide-react';
import { fixContrast } from '@/lib/ai/actions';
import { varyPhrase, type Variant } from '@/lib/ai/compose';
import { ensureKey } from '@/lib/ai/settings';
import type { Layer } from '@/lib/types';
import { ErrorNote } from './ErrorNote';

const TONE_LABEL: Record<Variant['tono'], string> = { seductora: 'Más seductora', discreta: 'Más discreta', picante: 'Más picante' };

/** "✨ Variar frase con IA": 3 alternativas para la frase del sticker; un toque la reemplaza. */
export function VaryPhrase({ l, onPick }: { l: Layer; onPick: (text: string) => void }) {
  const [busy, setBusy] = useState(false);
  const [opts, setOpts] = useState<Variant[] | null>(null);
  const [err, setErr] = useState<unknown>(null);

  const run = async () => {
    if (!l.props.text.trim()) return setErr('Escribí primero una frase para variar.');
    if (!ensureKey('“Variar frase con IA”')) return;
    setBusy(true);
    setErr(null);
    try {
      setOpts(await varyPhrase(l.props.text, l.props.kind));
    } catch (e) {
      setErr(e);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <button
        onClick={run}
        disabled={busy}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-neon/15 py-2 text-[12px] font-semibold text-white ring-1 ring-neon/50 transition hover:bg-neon/25 disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Sparkles className="h-3.5 w-3.5 text-neon" />}
        {busy ? 'Buscando alternativas…' : opts ? '✨ Otras 3 alternativas' : '✨ Variar frase con IA'}
      </button>
      {!!err && (
        <div className="mt-1.5">
          <ErrorNote error={err} compact />
        </div>
      )}
      {opts && (
        <ul className="mt-2 space-y-1.5">
          {opts.map((v, i) => (
            <li key={i}>
              <button
                onClick={() => onPick(v.frase)}
                className="w-full rounded-lg bg-white/[0.04] px-3 py-2 text-left text-[13px] leading-snug text-white ring-1 ring-white/10 transition hover:bg-neon/10 hover:ring-neon/50"
              >
                <span className="mb-0.5 block text-[9.5px] font-bold uppercase tracking-wider text-neon/80">{TONE_LABEL[v.tono] ?? v.tono}</span>
                {v.frase}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** "Ajustar contraste para lectura": sombra suave detrás del sticker según la luz del fondo. */
export function ContrastButton({ ids, label = 'Ajustar contraste para lectura' }: { ids?: string[]; label?: string }) {
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const run = async () => {
    setBusy(true);
    try {
      const rep = await fixContrast(ids);
      setMsg(
        rep.length
          ? rep.length === 1
            ? `Listo: fondo ${rep[0].lum > 0.55 ? 'claro' : rep[0].lum > 0.3 ? 'medio' : 'oscuro'}, sombra al ${Math.round(rep[0].alpha * 100)}%.`
            : `Listo: sombra de lectura en ${rep.length} stickers.`
          : 'No hay stickers para ajustar.',
      );
    } finally {
      setBusy(false);
    }
  };
  return (
    <div>
      <button
        onClick={run}
        disabled={busy}
        className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-white/[0.05] py-2 text-[12px] font-semibold text-white ring-1 ring-white/10 transition hover:bg-white/10 disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Contrast className="h-3.5 w-3.5" />} {label}
      </button>
      {msg && <p className="mt-1 text-[11px] text-white/50">{msg}</p>}
    </div>
  );
}

'use client';
import { useState } from 'react';
import { Check, ClipboardCopy, Contrast, ImagePlus, Loader2, Sparkles, Wand2 } from 'lucide-react';
import { EXAMPLES, QUICK_PROMPTS, type QuickPrompt } from '@/data/prompts';
import { aiBackgroundOnCurrentPage, captionOf, fixContrast, magicCompose, type ComposeStep } from '@/lib/ai/actions';
import { ensureKey, useAi, aiReady, useAiUi } from '@/lib/ai/settings';
import type { CopyPiece } from '@/lib/types';
import { FORMATS } from '@/lib/types';
import { useCurrent, useStudio } from '@/store/studio';
import { Section, Segmented } from '../ui';
import { ErrorNote } from '../ErrorNote';
import { describe } from '@/lib/ai/errors';

type Mode = 'fondo' | 'pieza';

const STEPS: { key: ComposeStep; label: string }[] = [
  { key: 'plan', label: 'Pensando la pieza y el copy' },
  { key: 'foto', label: 'Generando la foto' },
  { key: 'armado', label: 'Armando el diseño en zona segura' },
];

/** Estudio Mágico GEA: escribir una idea y que la IA haga el fondo o la pieza completa. */
export function AiStudioPanel() {
  const project = useCurrent();
  const setPanel = useStudio((s) => s.setPanel);
  const ready = useAi((s) => aiReady(s));
  const showSettings = useAiUi((s) => s.show);
  const [mode, setMode] = useState<Mode>('pieza');
  const [text, setText] = useState('');
  const [quick, setQuick] = useState<QuickPrompt | null>(null);
  const [busy, setBusy] = useState<ComposeStep | 'fondo' | 'contraste' | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [result, setResult] = useState<{ copy?: CopyPiece; note?: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const pick = (q: QuickPrompt) => {
    setQuick(q);
    setText(mode === 'fondo' ? q.scene : q.idea);
  };

  const switchMode = (m: Mode) => {
    setMode(m);
    if (quick) setText(m === 'fondo' ? quick.scene : quick.idea);
  };

  const run = async () => {
    if (!text.trim()) return setError('Escribí una idea o tocá uno de los chips de arriba.');
    if (!ensureKey(mode === 'fondo' ? 'la generación de fondos con IA' : 'el Estudio Mágico')) return;
    setError(null);
    setResult(null);
    try {
      if (mode === 'fondo') {
        setBusy('fondo');
        const r = await aiBackgroundOnCurrentPage(text);
        setResult({ note: `Fondo listo en la pizarra y guardado en la Galería GEA.${r.fallbackNote ? ' ' + r.fallbackNote : ''}` });
      } else {
        const r = await magicCompose(text, (s) => setBusy(s));
        setResult({
          copy: r.copy,
          note: r.photoError
            ? `La pieza se armó con el fondo de la marca, pero la foto falló: ${describe(r.photoError)}`
            : `Pieza completa creada como proyecto nuevo.${r.fallbackNote ? ' ' + r.fallbackNote : ''}`,
        });
      }
    } catch (e) {
      setError(e);
    } finally {
      setBusy(null);
    }
  };

  const contrast = async () => {
    setBusy('contraste');
    try {
      const rep = await fixContrast();
      setResult((r) => ({ ...r, note: rep.length ? `Contraste ajustado en ${rep.length} sticker(s).` : 'No hay stickers para ajustar.' }));
    } finally {
      setBusy(null);
    }
  };

  const copyCaption = async (c: CopyPiece) => {
    await navigator.clipboard.writeText(captionOf(c)).catch(() => undefined);
    setCopied(true);
    setTimeout(() => setCopied(false), 1400);
  };

  const running = busy !== null;
  const stepIdx = STEPS.findIndex((s) => s.key === busy);

  return (
    <div>
      <section className="border-b border-line px-4 pb-4 pt-5">
        <div className="mb-1 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-neon" />
          <h2 className="font-display text-[11px] font-bold uppercase tracking-[0.25em] text-white">Estudio Mágico GEA</h2>
        </div>
        <p className="mb-3 text-[12px] leading-snug text-white/55">
          Escribí una idea y la IA crea la foto o arma la pieza entera ({FORMATS[project.format].short}), con el sticker en zona segura y el copy listo.
        </p>

        {/* banco de prompts rápidos */}
        <div className="-mx-4 mb-3 flex gap-1.5 overflow-x-auto px-4 pb-1">
          {QUICK_PROMPTS.map((q) => (
            <button
              key={q.id}
              onClick={() => pick(q)}
              className={`shrink-0 rounded-full px-3 py-1.5 text-[11px] font-semibold ring-1 transition ${
                quick?.id === q.id ? 'bg-neon/20 text-white ring-neon/70' : 'bg-white/[0.05] text-white/75 ring-white/10 hover:ring-white/30'
              }`}
            >
              <span className="mr-1">{q.emoji}</span>
              {q.label}
            </button>
          ))}
        </div>

        <Segmented
          value={mode}
          onChange={switchMode}
          className="mb-2"
          options={[
            { value: 'pieza', label: '✦ Crear pieza completa', title: 'Foto + sticker + copy y hashtags' },
            { value: 'fondo', label: 'Generar fondo con IA', title: 'Solo la foto, directo a la pizarra' },
          ]}
        />

        <textarea
          rows={4}
          value={text}
          onChange={(e) => {
            setText(e.target.value);
            setQuick(null);
          }}
          placeholder={mode === 'fondo' ? 'Describí la foto: ambiente, luz, objetos…' : 'Contá la idea del post: qué querés comunicar y para cuándo…'}
          className="w-full resize-y rounded-xl bg-black/50 px-3.5 py-3 text-[14px] leading-snug text-white ring-1 ring-white/15 placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-neon/70"
        />
        <div className="mt-1.5 flex flex-wrap gap-1">
          {EXAMPLES.map((ex) => (
            <button key={ex} onClick={() => setText(ex)} className="rounded-md bg-white/[0.03] px-2 py-1 text-left text-[10.5px] leading-snug text-white/50 hover:bg-white/[0.07] hover:text-white/80">
              “{ex}”
            </button>
          ))}
        </div>

        <button
          onClick={run}
          disabled={running}
          className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-neon py-3.5 text-sm font-bold text-white shadow-neon transition hover:brightness-110 disabled:opacity-60"
        >
          {running && busy !== 'contraste' ? <Loader2 className="h-5 w-5 animate-spin" /> : mode === 'fondo' ? <ImagePlus className="h-5 w-5" /> : <Wand2 className="h-5 w-5" />}
          {busy === 'fondo' ? 'Generando la foto…' : stepIdx >= 0 ? STEPS[stepIdx].label + '…' : mode === 'fondo' ? 'Generar fondo con IA' : 'Crear pieza completa'}
        </button>

        {mode === 'pieza' && stepIdx >= 0 && (
          <ol className="mt-3 space-y-1">
            {STEPS.map((s, i) => (
              <li key={s.key} className={`flex items-center gap-2 text-[12px] ${i < stepIdx ? 'text-emerald-300' : i === stepIdx ? 'text-white' : 'text-white/35'}`}>
                {i < stepIdx ? <Check className="h-3.5 w-3.5" /> : i === stepIdx ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <span className="h-3.5 w-3.5 rounded-full ring-1 ring-white/25" />}
                {s.label}
              </li>
            ))}
          </ol>
        )}

        {!ready && (
          <button onClick={() => showSettings('Pegá tu API Key de Google Gemini para usar el Estudio Mágico.')} className="mt-3 w-full text-center text-[11px] text-neon hover:underline">
            ⚙️ Primero cargá tu API Key de Gemini
          </button>
        )}
        {!!error && (
          <div className="mt-3">
            <ErrorNote error={error} />
            <p className="mt-1.5 text-[10.5px] text-white/40">Podés seguir trabajando sin IA: plantillas, stickers y banco de copys funcionan siempre.</p>
          </div>
        )}
      </section>

      {result && (
        <Section title="Resultado">
          {result.note && <p className="mb-3 text-[12px] leading-snug text-white/70">{result.note}</p>}
          {result.copy && (
            <div className="mb-3 rounded-xl bg-white/[0.03] p-3 ring-1 ring-white/10">
              <div className="text-[13px] font-semibold text-white">{result.copy.hook}</div>
              <p className="mt-1 text-[12px] leading-snug text-white/65">{result.copy.body}</p>
              <p className="mt-1 text-[12px] leading-snug text-white/65">{result.copy.cta}</p>
              <p className="mt-1.5 text-[11px] text-neon/80">{result.copy.hashtags.join(' ')}</p>
              <div className="mt-2.5 flex gap-2">
                <button onClick={() => copyCaption(result.copy!)} className="flex items-center gap-1.5 rounded-lg bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold text-white ring-1 ring-white/10 hover:bg-white/10">
                  {copied ? <Check className="h-3.5 w-3.5 text-neon" /> : <ClipboardCopy className="h-3.5 w-3.5" />} Copiar caption
                </button>
                <button onClick={() => setPanel('copys')} className="rounded-lg px-3 py-1.5 text-[11px] text-white/60 hover:text-white">
                  Editar en Copys →
                </button>
              </div>
            </div>
          )}
          <button
            onClick={contrast}
            disabled={running}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-white/[0.05] py-2.5 text-xs font-semibold text-white ring-1 ring-white/10 hover:bg-white/10"
          >
            {busy === 'contraste' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Contrast className="h-4 w-4" />} Ajustar contraste para lectura
          </button>
        </Section>
      )}

      <Section title="Cómo funciona">
        <ul className="space-y-1.5 text-[11px] leading-snug text-white/50">
          <li>
            <b className="text-white/75">Crear pieza completa:</b> Gemini elige el formato (sello, placa de turnos, carta…), escribe la frase en voseo y el copy, y genera la foto. Se guarda como proyecto nuevo, sin tocar lo que estabas haciendo.
          </li>
          <li>
            <b className="text-white/75">Generar fondo:</b> crea una foto boutique sin personas en el formato activo y la pone en la pizarra.
          </li>
          <li>Cada foto queda en la Galería GEA. La generación de imágenes usa créditos de tu cuenta de Google.</li>
        </ul>
      </Section>
    </div>
  );
}

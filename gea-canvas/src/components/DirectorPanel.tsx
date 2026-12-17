'use client';
import { useState } from 'react';
import { Check, Clapperboard, Film, Loader2, Sparkles } from 'lucide-react';
import { QUICK_PROMPTS } from '@/data/prompts';
import { aiReady, ensureKey, ensureVoice, useAi, voiceReady } from '@/lib/ai/settings';
import { AUTO_STEPS, runAutopilot, type AutoFormat, type AutoResult, type AutoStep } from '@/lib/motion/autopilot';
import { usePage, useStudio } from '@/store/studio';
import { ErrorNote } from './ErrorNote';
import { Segmented } from './ui';

const THEMES = [
  { label: 'Promo verano', idea: 'Promo verano: aire acondicionado, jacuzzi, cochera privada y tragos 24 hs' },
  { label: 'Noche de lluvia', idea: 'Noche de lluvia: refugio cálido, jacuzzi caliente y tragos a la suite' },
  { label: 'Pernocte finde', idea: 'Pernocte de viernes y sábado: la noche entera, desayuno y salida tranquila' },
  { label: 'After office', idea: 'Escapada after office: cortar la semana a mitad de camino, ingreso discreto y cochera privada' },
];

/** Director IA · Reel completo en 1 clic (guion → voz de Ceci → diseño → música), con progreso por pasos. */
export function DirectorPanel() {
  const ai = useAi();
  const page = usePage();
  const format = useStudio((s) => s.current().format);
  const [idea, setIdea] = useState('');
  const [fmt, setFmt] = useState<AutoFormat>(format === 'feed45' || format === 'feed11' ? 'feed45' : 'reel');
  const [step, setStep] = useState<AutoStep | null>(null);
  const [detail, setDetail] = useState('');
  const [err, setErr] = useState<unknown>(null);
  const [done, setDone] = useState<AutoResult | null>(null);
  const busy = !!step && step !== 'listo';
  const hasMedia = page.background.kind !== 'none';

  const run = async () => {
    if (!ensureKey('el Director IA')) return;
    if (!ensureVoice('la voz de Ceci del Director IA')) return;
    setErr(null);
    setDone(null);
    try {
      const r = await runAutopilot(idea, fmt, (s, d) => {
        setStep(s);
        if (d) setDetail(d);
      });
      setDone(r);
    } catch (e) {
      setErr(e);
      setStep(null);
    }
  };

  const idx = step ? (step === 'listo' ? AUTO_STEPS.length : AUTO_STEPS.findIndex((x) => x.key === step)) : -1;
  const pct = step ? Math.round(((idx + (step === 'listo' ? 0 : 0.5)) / AUTO_STEPS.length) * 100) : 0;

  return (
    <section className="border-b border-line bg-gradient-to-b from-neon/[0.07] to-transparent px-4 pb-4 pt-5">
      <div className="mb-1 flex items-center gap-2">
        <Clapperboard className="h-4 w-4 text-neon" />
        <h2 className="font-display text-[11px] font-bold uppercase tracking-[0.25em] text-white">Director IA · Reel completo</h2>
      </div>
      <p className="mb-3 text-[12px] leading-snug text-white/55">
        Escribí la consigna y la IA arma todo: guion, voz de Ceci, diseño con badges, subtítulos, música y animaciones. Vos solo revisás y exportás.
      </p>
      <div className="mb-2 flex flex-wrap gap-1.5">
        {THEMES.map((t) => (
          <button key={t.label} onClick={() => setIdea(t.idea)} disabled={busy} className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ring-1 ${idea === t.idea ? 'bg-neon/20 text-white ring-neon' : 'bg-white/[0.05] text-white/75 ring-white/10'}`}>
            {t.label}
          </button>
        ))}
        {QUICK_PROMPTS.slice(0, 2).map((q) => (
          <button key={q.id} onClick={() => setIdea(q.idea)} disabled={busy} className={`rounded-full px-3 py-1.5 text-[11px] font-semibold ring-1 ${idea === q.idea ? 'bg-neon/20 text-white ring-neon' : 'bg-white/[0.05] text-white/75 ring-white/10'}`}>
            {q.emoji} {q.label}
          </button>
        ))}
      </div>
      <textarea
        rows={3}
        value={idea}
        disabled={busy}
        onChange={(e) => setIdea(e.target.value)}
        placeholder="Consigna. Ej.: Promo verano: aire acondicionado, jacuzzi, cochera privada y tragos 24 hs"
        className="w-full resize-y rounded-xl bg-black/50 px-3.5 py-3 text-[14px] leading-snug text-white ring-1 ring-white/15 placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-neon/70"
        aria-label="Consigna del Reel"
      />
      <div className="mt-2">
        <Segmented
          value={fmt}
          onChange={setFmt}
          options={[
            { value: 'reel', label: 'Reel 9:16' },
            { value: 'feed45', label: 'Video Feed 4:5' },
          ]}
        />
      </div>
      <p className="mt-1.5 text-[10.5px] leading-snug text-white/40">
        {hasMedia ? '🎞 Usa la foto o el video que ya tenés cargado en esta pieza.' : '🖼 Elige una foto de tu Galería GEA según la consigna (o un fondo de marca si está vacía).'}
      </p>
      <button onClick={run} disabled={busy} className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-neon py-4 text-[15px] font-bold text-white shadow-neon disabled:opacity-70">
        {busy ? <Loader2 className="h-5 w-5 animate-spin" /> : <Sparkles className="h-5 w-5" />}
        {busy ? 'Dirigiendo el Reel…' : '✨ Armar Reel Completo con IA'}
      </button>
      <div className="mt-1.5 text-right text-[10.5px] text-white/40">
        {aiReady(ai) ? 'Gemini ✓' : 'Gemini sin key'} · {voiceReady(ai) ? 'ElevenLabs ✓' : 'ElevenLabs sin configurar'}
      </div>

      {step && (
        <div className="mt-3 rounded-xl bg-black/30 p-3 ring-1 ring-white/10" aria-live="polite">
          <div className="h-2 overflow-hidden rounded-full bg-white/10">
            <div className="h-full rounded-full bg-neon shadow-neon transition-[width] duration-500" style={{ width: `${pct}%` }} />
          </div>
          <ol className="mt-3 grid grid-cols-4 gap-1">
            {AUTO_STEPS.map((s, i) => {
              const ok = i < idx;
              const now = i === idx;
              return (
                <li key={s.key} className="flex flex-col items-center gap-1 text-center">
                  <span className={`grid h-7 w-7 place-items-center rounded-full text-[11px] font-bold ring-1 ${ok ? 'bg-neon text-white ring-neon' : now ? 'bg-neon/20 text-white ring-neon' : 'bg-white/5 text-white/40 ring-white/10'}`}>
                    {ok ? <Check className="h-3.5 w-3.5" /> : now ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : i + 1}
                  </span>
                  <span className={`text-[9.5px] leading-tight ${ok || now ? 'text-white/85' : 'text-white/35'}`}>{s.label}</span>
                </li>
              );
            })}
          </ol>
          {step === 'voz' && detail && <p className="mt-2 text-center text-[11px] text-white/50">Ceci está locutando “{detail}”…</p>}
        </div>
      )}

      {done && step === 'listo' && (
        <div className="mt-3 rounded-xl bg-emerald-400/10 p-3 ring-1 ring-emerald-300/30">
          <div className="flex items-center gap-2 text-[13px] font-semibold text-emerald-100">
            <Check className="h-4 w-4" /> Reel listo · {done.duration.toFixed(1)} s
          </div>
          <p className="mt-1 text-[11.5px] leading-snug text-white/70">
            “{done.plan.titular}” · {done.plan.badges.join(' · ')}. {done.usedMedia === 'actual' ? 'Con tu foto/video.' : done.usedMedia === 'galeria' ? 'Con una foto de la Galería GEA.' : 'Fondo de marca: cargá una foto o video en Fondo para completarlo.'}
          </p>
          <button onClick={() => window.dispatchEvent(new Event('gea:export-reel'))} className="mt-2.5 flex w-full items-center justify-center gap-2 rounded-xl bg-white py-3 text-[13px] font-bold text-ink">
            <Film className="h-4 w-4" /> Exportar video
          </button>
          <p className="mt-1.5 text-[10.5px] text-white/40">Ya se está reproduciendo en la pizarra. Podés retocar textos, badges o la voz abajo antes de exportar.</p>
        </div>
      )}
      {!!err && (
        <div className="mt-3">
          <ErrorNote error={err} />
        </div>
      )}
    </section>
  );
}

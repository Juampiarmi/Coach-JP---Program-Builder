import { Check, Copy, Download, TriangleAlert } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BRAND } from '@/config';
import type { Answers } from '@/data/onboardingConfig';
import { buildJson, buildMarkdown, getFileName } from '@/lib/blueprint';
import { copyText, downloadFile } from '@/lib/browser';

const BUTTON =
  'focus-gold flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg border px-4 py-2.5 text-center font-semibold transition-colors';
const SECONDARY = `${BUTTON} border-slate-700 bg-surface text-slate-100 hover:border-slate-500`;

/** Salida técnica para el equipo. El cliente no la ve: solo aparece al abrir el sitio con `?interno`. */
export function InternalBlueprint({ answers, completedAt }: { answers: Answers; completedAt: string }) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'ok' | 'error'>('idle');
  const markdown = useMemo(() => buildMarkdown(answers, completedAt), [answers, completedAt]);

  useEffect(() => {
    if (copyStatus === 'idle') return;
    const timer = setTimeout(() => setCopyStatus('idle'), 3000);
    return () => clearTimeout(timer);
  }, [copyStatus]);

  const copyLabel = {
    idle: 'Copiar Blueprint (Markdown)',
    ok: 'Blueprint copiado',
    error: 'No se pudo copiar',
  }[copyStatus];
  const CopyIcon = { idle: Copy, ok: Check, error: TriangleAlert }[copyStatus];

  return (
    <section aria-labelledby="blueprint">
      <h2 id="blueprint" className="font-display text-xl font-semibold text-white">
        Blueprint Técnico {BRAND.name}
      </h2>
      <p className="mt-1 text-sm text-slate-400">Uso interno. El cliente no ve esta sección.</p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={async () => setCopyStatus((await copyText(markdown)) ? 'ok' : 'error')}
          className={copyStatus === 'ok' ? `${BUTTON} border-cyan bg-cyan/10 text-cyan` : SECONDARY}
        >
          <CopyIcon aria-hidden className="size-5" />
          <span aria-live="polite">{copyLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => downloadFile(getFileName(answers), buildJson(answers, completedAt), 'application/json')}
          className={SECONDARY}
        >
          <Download aria-hidden className="size-5" />
          Descargar JSON
        </button>
      </div>
      <pre
        tabIndex={0}
        aria-labelledby="blueprint"
        className="focus-gold mt-4 max-h-112 overflow-auto rounded-xl border border-slate-800/80 bg-surface p-4 font-mono text-[13px] leading-relaxed break-words whitespace-pre-wrap text-slate-300 sm:p-5"
      >
        <code>{markdown}</code>
      </pre>
    </section>
  );
}

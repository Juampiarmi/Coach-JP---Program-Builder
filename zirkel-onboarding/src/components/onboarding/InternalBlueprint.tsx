import { Check, ChevronDown, Copy, Download, TriangleAlert } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { BRAND } from '@/config';
import type { Answers } from '@/data/onboardingConfig';
import { buildJson, buildMarkdown, getActiveModules, getFileName, getRecommendedTables } from '@/lib/blueprint';
import { copyText, downloadFile } from '@/lib/browser';

const BUTTON = 'btn-ghost focus-gold min-h-12 gap-2 px-4 py-2.5';

/** Salida técnica para el equipo. El cliente no la ve: solo aparece al abrir el sitio con `?interno`. */
export function InternalBlueprint({ answers, completedAt }: { answers: Answers; completedAt: string }) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'ok' | 'error'>('idle');
  const modules = useMemo(() => getActiveModules(answers), [answers]);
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
      <ul aria-label="Módulos del sistema" className="mt-5 flex flex-wrap gap-2">
        {modules.map((m) => (
          <li key={m.id} className="rounded-md border border-[#E5C378]/30 bg-[#E5C378]/[0.07] px-3 py-1.5 text-sm font-medium text-gold-light">
            {m.name}
          </li>
        ))}
      </ul>
      <div className="mt-6 grid gap-3 sm:grid-cols-2">
        <button
          type="button"
          onClick={async () => setCopyStatus((await copyText(markdown)) ? 'ok' : 'error')}
          className={copyStatus === 'ok' ? `${BUTTON} border-gold text-gold` : BUTTON}
        >
          <CopyIcon aria-hidden className="size-5" />
          <span aria-live="polite">{copyLabel}</span>
        </button>
        <button
          type="button"
          onClick={() => downloadFile(getFileName(answers), buildJson(answers, completedAt), 'application/json')}
          className={BUTTON}
        >
          <Download aria-hidden className="size-5" />
          Descargar JSON
        </button>
      </div>
      <details className="group glass mt-4 rounded-xl">
        <summary className="focus-gold flex min-h-13 cursor-pointer list-none items-center gap-3 rounded-xl px-5 py-3 font-semibold text-white hover:text-gold [&::-webkit-details-marker]:hidden">
          <span className="flex-1">Ver detalle técnico (para desarrollo)</span>
          <ChevronDown aria-hidden className="size-5 text-gold transition-transform duration-300 group-open:rotate-180" />
        </summary>
        <div className="border-t border-line p-5">
          <p className="text-sm text-slate-400">
            {modules.length} módulos y {getRecommendedTables(modules).length} tablas recomendadas para Supabase.
          </p>
          <pre
            tabIndex={0}
            aria-labelledby="blueprint"
            className="focus-gold mt-4 max-h-112 overflow-auto rounded-lg bg-black/30 p-4 font-mono text-[13px] leading-relaxed break-words whitespace-pre-wrap text-slate-300"
          >
            <code>{markdown}</code>
          </pre>
        </div>
      </details>
    </section>
  );
}

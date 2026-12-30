import { useMemo } from 'react';
import { BRAND } from '@/config';
import type { Answers } from '@/data/onboardingConfig';
import { getSections } from '@/lib/answers';
import { buildJson, buildMarkdown, buildWhatsAppUrl, getActiveModules, getFileName, getRecommendedTables } from '@/lib/blueprint';
import { ExportActions } from './ExportActions';
import { RestartButton } from './RestartButton';
import { SummarySections } from './SummarySections';

interface Props {
  answers: Answers;
  completedAt: string;
  onEdit: (step: number) => void;
  onRestart: () => void;
}

const H2 = 'font-display text-xl font-semibold text-white';

export function SummaryScreen({ answers, completedAt, onEdit, onRestart }: Props) {
  const output = useMemo(() => {
    const modules = getActiveModules(answers);
    return {
      sections: getSections(answers),
      modules,
      tableCount: getRecommendedTables(modules).length,
      markdown: buildMarkdown(answers, completedAt),
      json: buildJson(answers, completedAt),
      whatsappUrl: buildWhatsAppUrl(answers),
      fileName: getFileName(answers),
    };
  }, [answers, completedAt]);

  return (
    <div className="space-y-10">
      <div>
        <h1 tabIndex={-1} className="font-display text-2xl font-semibold text-balance text-white outline-none sm:text-3xl">
          El blueprint de {String(answers.negocio_nombre).trim()} está listo
        </h1>
        <p className="mt-2 max-w-prose text-slate-400">
          Envianos el resumen por WhatsApp para avanzar. También podés copiar el blueprint o descargar tus respuestas.
        </p>
        <div className="mt-6">
          <ExportActions markdown={output.markdown} json={output.json} fileName={output.fileName} whatsappUrl={output.whatsappUrl} />
        </div>
      </div>

      <section aria-labelledby="modulos">
        <h2 id="modulos" className={H2}>
          Módulos de tu sistema
        </h2>
        <ul className="mt-4 flex flex-wrap gap-2">
          {output.modules.map((m) => (
            <li key={m.id} className="rounded-md border border-cyan/30 bg-cyan/10 px-2.5 py-1 text-sm text-cyan">
              {m.name}
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="respuestas">
        <h2 id="respuestas" className={`${H2} mb-4`}>
          Tus respuestas
        </h2>
        <SummarySections sections={output.sections} onEdit={onEdit} />
      </section>

      <section aria-labelledby="blueprint">
        <h2 id="blueprint" className={H2}>
          Blueprint Técnico {BRAND.name}
        </h2>
        <p className="mt-1 text-sm text-slate-400">
          {output.modules.length} módulos y {output.tableCount} tablas recomendadas para Supabase.
        </p>
        <pre
          tabIndex={0}
          aria-labelledby="blueprint"
          className="focus-gold mt-4 max-h-112 overflow-auto rounded-xl border border-slate-800/80 bg-surface p-4 font-mono text-[13px] leading-relaxed break-words whitespace-pre-wrap text-slate-300 sm:p-5"
        >
          <code>{output.markdown}</code>
        </pre>
      </section>

      <div className="flex justify-center border-t border-slate-800/80 pt-6">
        <RestartButton onRestart={onRestart} />
      </div>
    </div>
  );
}

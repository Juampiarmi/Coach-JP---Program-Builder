import { Pencil } from 'lucide-react';
import { EMPTY_TEXT, type SummarySection } from '@/lib/answers';

interface Props {
  sections: SummarySection[];
  onEdit: (step: number) => void;
}

export function SummarySections({ sections, onEdit }: Props) {
  return (
    <div className="space-y-4">
      {sections.map((section) => (
        <section key={section.id} aria-labelledby={`resumen-${section.id}`} className="rounded-xl border border-slate-800/80 bg-surface p-5">
          <div className="flex items-center justify-between gap-4">
            <h3 id={`resumen-${section.id}`} className="font-display text-lg font-semibold text-white">
              {section.title}
            </h3>
            <button
              type="button"
              aria-label={`Editar ${section.title}`}
              onClick={() => onEdit(section.stepIndex)}
              className="focus-gold -my-2 -mr-2 flex min-h-11 cursor-pointer items-center gap-1.5 rounded-lg px-2 text-sm text-gold hover:underline"
            >
              <Pencil aria-hidden className="size-3.5" />
              Editar
            </button>
          </div>
          <dl className="mt-3 divide-y divide-slate-800/80">
            {section.items.map((item) => (
              <div key={item.id} className="grid gap-x-4 gap-y-0.5 py-2.5 sm:grid-cols-[14rem_1fr]">
                <dt className="text-sm text-slate-400 sm:leading-6">{item.label}</dt>
                <dd className={`min-w-0 break-words whitespace-pre-line ${item.text === EMPTY_TEXT ? 'text-slate-500' : 'text-slate-100'}`}>{item.text}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
    </div>
  );
}

import { ChevronDown, MessageCircle } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Answers } from '@/data/onboardingConfig';
import { getSections } from '@/lib/answers';
import { buildWhatsAppUrl } from '@/lib/blueprint';
import { InternalBlueprint } from './InternalBlueprint';
import { RestartButton } from './RestartButton';
import { SummarySections } from './SummarySections';

interface Props {
  answers: Answers;
  completedAt: string;
  onEdit: (step: number) => void;
  onRestart: () => void;
}

/** Esta pantalla solo se renderiza en el navegador, después de leer localStorage. */
const isInternal = () => new URLSearchParams(window.location.search).has('interno');

export function SummaryScreen({ answers, completedAt, onEdit, onRestart }: Props) {
  // Solo sabemos que abrió WhatsApp, no que envió el mensaje: el texto no afirma haberlo recibido.
  const [opened, setOpened] = useState(false);
  const sections = useMemo(() => getSections(answers), [answers]);
  const whatsappUrl = useMemo(() => buildWhatsAppUrl(answers), [answers]);

  return (
    <div className="space-y-10">
      <div>
        <div role="status">
          <h1 tabIndex={-1} className="font-display text-2xl font-semibold text-balance text-white outline-none sm:text-3xl">
            {opened ? '¡Gracias! Ya casi está' : 'Último paso: envianos tu diagnóstico'}
          </h1>
          <p className="mt-2 max-w-prose text-slate-400">
            {opened
              ? 'Cuando nos llegue tu mensaje de WhatsApp, te respondo en 24 hs.'
              : 'Tocá el botón y enviá el mensaje que ya queda escrito en WhatsApp. Te respondo en 24 hs.'}
          </p>
        </div>
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setOpened(true)}
          className={`focus-gold mt-6 flex min-h-14 items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-center font-semibold transition-colors ${
            opened ? 'border border-slate-700 bg-surface text-slate-100 hover:border-slate-500' : 'bg-gold text-ink hover:bg-[#f0d596]'
          }`}
        >
          <MessageCircle aria-hidden className="size-5" />
          {opened ? 'Abrir WhatsApp de nuevo' : 'Enviar por WhatsApp'}
        </a>
      </div>

      <details className="group">
        <summary className="focus-gold flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-lg text-slate-300 hover:text-white [&::-webkit-details-marker]:hidden">
          <ChevronDown aria-hidden className="size-5 transition group-open:rotate-180" />
          Revisar o corregir mis respuestas
        </summary>
        <div className="mt-4">
          <SummarySections sections={sections} onEdit={onEdit} />
        </div>
      </details>

      {isInternal() && <InternalBlueprint answers={answers} completedAt={completedAt} />}

      <div className="flex justify-center border-t border-slate-800/80 pt-6">
        <RestartButton onRestart={onRestart} />
      </div>
    </div>
  );
}

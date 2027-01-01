import { ChevronDown, MessageCircle } from 'lucide-react';
import Image from 'next/image';
import { useMemo, useState } from 'react';
import type { Answers } from '@/data/onboardingConfig';
import { getRubro, getSections } from '@/lib/answers';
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
      <div className="glass rounded-2xl px-5 py-8 text-center sm:px-12 sm:py-12">
        <Image src="/seven-tangos-icon.svg" alt="" width={96} height={78} className="mx-auto h-14 w-auto drop-shadow-[0_0_22px_rgb(229_195_120/0.45)]" />
        <p className="mt-5 text-sm font-medium break-words text-gold">
          {String(answers.negocio_nombre).trim()} · {getRubro(answers)?.label}
        </p>
        <div role="status">
          <h1 tabIndex={-1} className="mt-2 font-display text-[1.75rem] leading-tight font-bold text-balance text-white outline-none sm:text-4xl">
            {opened ? '¡Gracias! Ya casi está' : 'Último paso: envianos tu diagnóstico'}
          </h1>
          <p className="mx-auto mt-3 max-w-md text-base text-balance text-slate-300 sm:text-lg">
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
          className={`focus-gold mx-auto mt-8 min-h-14 max-w-md gap-2.5 px-4 py-2.5 text-lg ${
            opened ? 'btn-ghost' : 'btn-gold'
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

      <div className="flex justify-center border-t border-line pt-7">
        <RestartButton onRestart={onRestart} />
      </div>
    </div>
  );
}

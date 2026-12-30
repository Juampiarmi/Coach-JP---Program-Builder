import { Check } from 'lucide-react';
import { STEPS } from '@/data/onboardingConfig';

const NAMES = [...STEPS.map((s) => s.name), 'Blueprint'];

interface Props {
  step: number;
  /** Último paso habilitado según lo ya respondido. */
  maxStep: number;
  onSelect: (step: number) => void;
}

export function ProgressBar({ step, maxStep, onSelect }: Props) {
  return (
    <nav aria-label="Progreso" className="sticky top-0 z-10 border-b border-slate-800/80 bg-ink/95 backdrop-blur">
      <div className="mx-auto max-w-3xl px-4 py-3 sm:px-6">
        <p className="mb-2 flex justify-between text-sm sm:hidden">
          <span className="font-medium text-white">{NAMES[step]}</span>
          <span className="text-slate-400">
            Paso {step + 1} de {NAMES.length}
          </span>
        </p>
        <ol className="flex gap-1.5 sm:gap-2">
          {NAMES.map((name, index) => {
            const done = index < step;
            return (
              <li key={name} className="flex-1">
                <button
                  type="button"
                  disabled={index > maxStep || index === step}
                  aria-current={index === step ? 'step' : undefined}
                  aria-label={`Paso ${index + 1}: ${name}`}
                  onClick={() => onSelect(index)}
                  className="focus-gold group block w-full cursor-pointer rounded-sm py-2 text-left disabled:cursor-default sm:py-1"
                >
                  <span className="block h-1 overflow-hidden rounded-full bg-slate-800">
                    <span
                      className={`block h-full origin-left bg-gold transition-transform duration-500 ${index <= step ? 'scale-x-100' : 'scale-x-0'}`}
                    />
                  </span>
                  <span
                    className={`mt-2 hidden items-center gap-1 text-sm sm:flex ${index === step ? 'font-medium text-white' : 'text-slate-400 group-enabled:group-hover:text-slate-200'}`}
                  >
                    {name}
                    {done && <Check aria-hidden className="size-3.5 text-gold" />}
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>
    </nav>
  );
}

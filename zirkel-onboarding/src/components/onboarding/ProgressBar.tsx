import { Check } from 'lucide-react';
import { STEPS } from '@/data/onboardingConfig';

const NAMES = [...STEPS.map((s) => s.name), 'Enviar'];

interface Props {
  step: number;
  /** Último paso habilitado según lo ya respondido. */
  maxStep: number;
  onSelect: (step: number) => void;
}

/** Recorrido con rombos, la forma del isotipo: lleno = hecho, con brillo = actual. */
export function ProgressBar({ step, maxStep, onSelect }: Props) {
  return (
    <nav aria-label="Progreso" className="sticky top-0 z-10 border-b border-line bg-ink/80 backdrop-blur-xl">
      <div className="mx-auto max-w-3xl px-4 py-3 sm:px-6 sm:py-4">
        <p className="mb-1 flex items-baseline justify-between text-sm sm:hidden">
          <span className="font-semibold text-white">{NAMES[step]}</span>
          <span className="text-slate-400 tabular-nums">
            Paso {step + 1} de {NAMES.length}
          </span>
        </p>
        <ol className="relative grid grid-cols-5">
          {/* La línea une el centro del primer rombo con el del último. */}
          <li aria-hidden className="absolute inset-x-[10%] top-[21px] h-px bg-white/15 sm:top-[17px]">
            <span
              className="block h-full origin-left bg-linear-to-r from-gold/50 to-gold transition-transform duration-700 ease-lux"
              style={{ transform: `scaleX(${step / (NAMES.length - 1)})` }}
            />
          </li>
          {NAMES.map((name, index) => {
            const done = index < step;
            const active = index === step;
            return (
              <li key={name} className="relative">
                <button
                  type="button"
                  disabled={index > maxStep || active}
                  aria-current={active ? 'step' : undefined}
                  aria-label={`Paso ${index + 1}: ${name}`}
                  onClick={() => onSelect(index)}
                  className="focus-gold group flex min-h-11 w-full cursor-pointer flex-col items-center gap-2 rounded-lg pt-3 disabled:cursor-default sm:pt-2"
                >
                  <span
                    className={`grid size-[18px] rotate-45 place-items-center rounded-[3px] border transition-all duration-500 ease-lux ${
                      active
                        ? 'scale-110 border-gold bg-ink shadow-[0_0_0_4px_rgb(229_195_120/0.14),0_0_18px_rgb(229_195_120/0.5)]'
                        : done
                          ? 'border-gold bg-gold group-enabled:group-hover:bg-gold-light'
                          : 'border-white/25 bg-ink'
                    }`}
                  >
                    {done && <Check aria-hidden className="size-3 -rotate-45 text-ink" strokeWidth={4} />}
                    {active && <span className="size-2 rounded-[1px] bg-gold" />}
                  </span>
                  <span
                    className={`hidden text-sm transition-colors sm:block ${
                      active ? 'font-semibold text-white' : done ? 'text-slate-300 group-enabled:group-hover:text-gold' : 'text-slate-400'
                    }`}
                  >
                    {name}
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

import { Check } from 'lucide-react';
import type { Option } from '@/data/onboardingConfig';

interface Props {
  name: string;
  options: Option[];
  selected: string[];
  multiple?: boolean;
  /** Tarjetas grandes con ícono y descripción. */
  cards?: boolean;
  onChange: (selected: string[]) => void;
}

/** Radios o checkboxes nativos con aspecto de tarjeta: teclado y lectores de pantalla funcionan sin extras. */
export function ChoiceGroup({ name, options, selected, multiple = false, cards = false, onChange }: Props) {
  const toggle = (id: string) => {
    if (!multiple) return onChange([id]);
    const exclusive = options.find((o) => o.id === id)?.exclusive ?? false;
    onChange(
      options
        .filter((o) => (o.id === id ? !selected.includes(id) : selected.includes(o.id) && !exclusive && !o.exclusive))
        .map((o) => o.id),
    );
  };

  return (
    <div className={cards ? 'grid gap-3 sm:grid-cols-2' : 'flex flex-wrap gap-2'}>
      {options.map(({ id, label, description, icon: Icon }) => {
        const checked = selected.includes(id);
        return (
          <label
            key={id}
            className={`relative flex min-h-12 cursor-pointer items-center gap-3 rounded-lg border px-4 py-2.5 transition-colors duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-gold ${cards ? 'sm:py-4' : ''} ${
              checked ? 'border-gold bg-gold/10 text-white' : 'border-slate-800/80 bg-surface text-slate-300 hover:border-slate-600'
            }`}
          >
            <input
              type={multiple ? 'checkbox' : 'radio'}
              name={name}
              value={id}
              checked={checked}
              onChange={() => toggle(id)}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
            {cards && Icon ? (
              <Icon aria-hidden strokeWidth={1.5} className={`size-7 shrink-0 transition-colors ${checked ? 'text-gold' : 'text-slate-400'}`} />
            ) : (
              <span
                aria-hidden
                className={`grid size-5 shrink-0 place-items-center border transition-colors ${multiple ? 'rounded' : 'rounded-full'} ${
                  checked ? 'border-gold bg-gold text-ink' : 'border-slate-600'
                }`}
              >
                {checked && <Check className="size-3.5" strokeWidth={3} />}
              </span>
            )}
            <span>
              <span className={cards ? 'block font-display text-lg leading-tight font-semibold' : 'block'}>{label}</span>
              {description && <span className="mt-0.5 block text-sm text-slate-400">{description}</span>}
            </span>
          </label>
        );
      })}
    </div>
  );
}

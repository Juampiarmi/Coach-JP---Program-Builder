import { Check } from 'lucide-react';
import { Fragment } from 'react';
import type { Option } from '@/data/onboardingConfig';

interface Props {
  name: string;
  options: Option[];
  selected: string[];
  multiple?: boolean;
  /** Tarjetas grandes con ícono y descripción. */
  cards?: boolean;
  columns?: 2 | 3 | 4;
  compact?: boolean;
  onChange: (selected: string[]) => void;
}

const COLUMNS = { 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-3', 4: 'sm:grid-cols-4' };

/** Permite cortar la línea después de cada barra: "Cajero/Administración" no entra en un celular. */
const breakable = (label: string) =>
  label.split('/').map((part, i) => (
    <Fragment key={i}>
      {i > 0 && (
        <>
          /<wbr />
        </>
      )}
      {part}
    </Fragment>
  ));

/** Radios o checkboxes nativos con aspecto de tarjeta: teclado y lectores de pantalla funcionan sin extras. */
export function ChoiceGroup({ name, options, selected, multiple = false, cards = false, columns, compact = false, onChange }: Props) {
  const toggle = (id: string) => {
    if (!multiple) return onChange([id]);
    const exclusive = options.find((o) => o.id === id)?.exclusive ?? false;
    onChange(
      options
        .filter((o) => (o.id === id ? !selected.includes(id) : selected.includes(o.id) && !exclusive && !o.exclusive))
        .map((o) => o.id),
    );
  };

  // "Nada de esto" va aparte, a todo el ancho. Si el resto no completa la última fila, su última opción se estira.
  const regular = options.filter((o) => !o.exclusive);
  const count = regular.length;
  const cols = columns ?? (count === 1 ? 1 : !cards && count % 3 === 0 && count <= 6 ? 3 : 2);
  const stretchLast = cols === 2 && count % 2 === 1;

  return (
    <div className={`grid gap-2.5 ${compact ? 'min-[360px]:grid-cols-2' : ''} ${cards ? 'sm:gap-3.5' : ''} ${COLUMNS[cols]}`}>
      {options.map(({ id, label, description, icon: Icon, exclusive }) => {
        const checked = selected.includes(id);
        const wide = exclusive || (stretchLast && id === regular.at(-1)?.id);
        return (
          <label
            key={id}
            className={`group relative flex cursor-pointer items-center rounded-xl transition-[border-color,background-color,box-shadow,color] duration-200 has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-gold ${
              cards ? 'min-h-24 gap-4 p-4 sm:p-5' : `min-h-13 py-2.5 sm:gap-3 sm:px-4 ${compact ? 'gap-2.5 px-3' : 'gap-3 px-3.5'}`
            } ${wide ? 'col-span-full' : ''} ${
              checked ? 'glass-selected text-white' : 'glass text-slate-200 hover:border-gold/45 hover:text-white'
            }`}
          >
            <input
              type={multiple ? 'checkbox' : 'radio'}
              name={name}
              value={id}
              checked={checked}
              onChange={() => toggle(id)}
              className="absolute inset-0 size-full cursor-pointer opacity-0"
            />
            {cards && Icon ? (
              <span
                aria-hidden
                className={`grid size-12 shrink-0 place-items-center rounded-lg border transition-colors duration-200 ${
                  checked ? 'border-gold bg-gold text-ink' : 'border-line bg-white/[0.03] text-gold/80 group-hover:border-gold/45 group-hover:text-gold'
                }`}
              >
                <Icon strokeWidth={1.5} className="size-6" />
              </span>
            ) : (
              <span
                aria-hidden
                className={`grid size-5 shrink-0 place-items-center border transition-colors duration-200 ${multiple ? 'rounded-[5px]' : 'rounded-full'} ${
                  checked ? 'border-gold bg-gold text-ink' : 'border-white/30 group-hover:border-gold/60'
                }`}
              >
                {checked && <Check className="size-3.5" strokeWidth={3.5} />}
              </span>
            )}
            <span className="min-w-0">
              <span className={cards ? 'block font-display text-lg leading-tight font-semibold text-white' : `block leading-snug font-medium sm:text-[15px] ${compact ? 'text-sm' : 'text-[15px]'}`}>
                {breakable(label)}
              </span>
              {description && <span className={`block text-sm leading-snug text-slate-400 ${cards ? 'mt-1' : 'mt-0.5'}`}>{description}</span>}
            </span>
          </label>
        );
      })}
    </div>
  );
}

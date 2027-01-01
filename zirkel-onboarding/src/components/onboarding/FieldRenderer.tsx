import { useState, type ReactNode } from 'react';
import type { AnswerValue, Field } from '@/data/onboardingConfig';
import { missingAreaCode } from '@/lib/answers';
import { ChoiceGroup } from './ChoiceGroup';

interface Props {
  field: Field;
  value: AnswerValue | undefined;
  error?: string;
  onChange: (value: AnswerValue) => void;
}

const YES_NO = [
  { id: 'si', label: 'Sí' },
  { id: 'no', label: 'No' },
];

const INPUT_CLASS =
  'block w-full rounded-xl border bg-white/[0.04] px-4 py-3.5 text-base text-white shadow-[inset_0_1px_2px_rgb(0_0_0/0.35)] outline-none transition-[border-color,background-color,box-shadow] duration-200 placeholder:text-slate-400/80 focus:border-gold focus:bg-white/[0.06] focus:ring-4 focus:ring-gold/15';
const LABEL_CLASS = 'font-semibold text-white';

export function FieldRenderer({ field, value, error, onChange }: Props) {
  // El aviso del código de área espera a que salga del campo: mientras escribe, todo número está incompleto.
  const [left, setLeft] = useState(false);
  const areaHint = field.type === 'tel' && left && !error && typeof value === 'string' && missingAreaCode(value);
  const span = field.half ? 'min-w-0' : 'min-w-0 sm:col-span-2';

  const hintId = field.hint ? `${field.id}-ayuda` : undefined;
  const errorId = error ? `${field.id}-error` : undefined;
  const describedBy = [hintId, errorId, areaHint && `${field.id}-area`].filter(Boolean).join(' ') || undefined;

  const label = (
    <>
      {field.label}
      {!field.required && field.type !== 'checkbox' && <span className="font-normal text-slate-400"> (opcional)</span>}
    </>
  );
  const messages = (
    <>
      {field.hint && (
        <p id={hintId} className="mt-2 text-sm text-slate-400">
          {field.hint}
        </p>
      )}
      {field.type === 'tel' && (
        <p id={`${field.id}-area`} role="status" className={areaHint ? 'mt-2 text-sm text-gold' : undefined}>
          {areaHint && '¿Falta el código de área? Por ejemplo, 381 para Tucumán.'}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="mt-2 text-sm text-red-300">
          {error}
        </p>
      )}
    </>
  );

  if (field.type === 'text' || field.type === 'tel' || field.type === 'textarea') {
    const common = {
      id: field.id,
      name: field.id,
      value: typeof value === 'string' ? value : '',
      placeholder: field.placeholder,
      maxLength: field.maxLength,
      'aria-required': field.required,
      'aria-invalid': !!error,
      'aria-describedby': describedBy,
      className: `${INPUT_CLASS} ${error ? 'border-red-400' : 'border-white/15 hover:border-white/30'}`,
    };
    return (
      <div data-field={field.id} className={span}>
        <label htmlFor={field.id} className={`mb-2.5 block ${LABEL_CLASS}`}>
          {label}
        </label>
        {field.type === 'textarea' ? (
          <textarea {...common} rows={4} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <input {...common} type={field.type} autoComplete={field.autoComplete ?? 'off'} onBlur={() => setLeft(true)} onChange={(e) => onChange(e.target.value)} />
        )}
        {messages}
      </div>
    );
  }

  let control: ReactNode = null;
  switch (field.type) {
    case 'checkbox':
      return (
        <div data-field={field.id} className={span}>
          <ChoiceGroup
            name={field.id}
            multiple
            options={[{ id: 'si', label: field.label }]}
            selected={value === true ? ['si'] : []}
            onChange={(selected) => onChange(selected.length > 0)}
          />
          {messages}
        </div>
      );
    case 'boolean':
      control = (
        <ChoiceGroup
          name={field.id}
          compact
          options={YES_NO}
          selected={typeof value === 'boolean' ? [value ? 'si' : 'no'] : []}
          onChange={([id]) => onChange(id === 'si')}
        />
      );
      break;
    case 'multi':
      control = <ChoiceGroup name={field.id} multiple columns={field.columns} compact={field.compact} options={field.options} selected={Array.isArray(value) ? value : []} onChange={onChange} />;
      break;
    case 'single':
    case 'cards':
      control = (
        <ChoiceGroup
          name={field.id}
          cards={field.type === 'cards'}
          columns={field.columns}
          compact={field.compact}
          options={field.options}
          selected={typeof value === 'string' ? [value] : []}
          onChange={([id]) => onChange(id)}
        />
      );
  }

  return (
    <fieldset data-field={field.id} aria-describedby={describedBy} className={span}>
      <legend className={`mb-3.5 ${LABEL_CLASS}`}>
        {label}
        {field.type === 'multi' && <span className="mt-0.5 block text-sm font-normal text-slate-400">Podés elegir más de una opción.</span>}
      </legend>
      {control}
      {messages}
    </fieldset>
  );
}

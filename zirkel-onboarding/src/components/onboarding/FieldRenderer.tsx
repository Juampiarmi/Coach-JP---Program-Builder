import type { ReactNode } from 'react';
import type { AnswerValue, Field } from '@/data/onboardingConfig';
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
  'focus-gold block w-full rounded-lg border bg-surface px-4 py-3 text-base text-white transition-colors placeholder:text-slate-500';

export function FieldRenderer({ field, value, error, onChange }: Props) {
  const hintId = field.hint ? `${field.id}-ayuda` : undefined;
  const errorId = error ? `${field.id}-error` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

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
      className: `${INPUT_CLASS} ${error ? 'border-red-400' : 'border-slate-700 hover:border-slate-600'}`,
    };
    return (
      <div data-field={field.id}>
        <label htmlFor={field.id} className="mb-2 block font-medium text-white">
          {label}
        </label>
        {field.type === 'textarea' ? (
          <textarea {...common} rows={4} onChange={(e) => onChange(e.target.value)} />
        ) : (
          <input {...common} type={field.type} autoComplete={field.autoComplete ?? 'off'} onChange={(e) => onChange(e.target.value)} />
        )}
        {messages}
      </div>
    );
  }

  let control: ReactNode = null;
  switch (field.type) {
    case 'checkbox':
      return (
        <div data-field={field.id}>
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
          options={YES_NO}
          selected={typeof value === 'boolean' ? [value ? 'si' : 'no'] : []}
          onChange={([id]) => onChange(id === 'si')}
        />
      );
      break;
    case 'multi':
      control = <ChoiceGroup name={field.id} multiple options={field.options} selected={Array.isArray(value) ? value : []} onChange={onChange} />;
      break;
    case 'single':
    case 'cards':
      control = (
        <ChoiceGroup
          name={field.id}
          cards={field.type === 'cards'}
          options={field.options}
          selected={typeof value === 'string' ? [value] : []}
          onChange={([id]) => onChange(id)}
        />
      );
  }

  return (
    <fieldset data-field={field.id} aria-describedby={describedBy} className="min-w-0">
      <legend className="mb-3 font-medium text-white">
        {label}
        {field.type === 'multi' && <span className="block text-sm font-normal text-slate-400">Podés elegir más de una opción.</span>}
      </legend>
      {control}
      {messages}
    </fieldset>
  );
}

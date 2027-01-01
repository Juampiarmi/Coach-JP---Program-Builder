import { ArrowLeft, ArrowRight } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';
import { STEPS, type Answers, type AnswerValue, type Step } from '@/data/onboardingConfig';
import { getRubro, getStepFields, validateStep } from '@/lib/answers';
import { FieldRenderer } from './FieldRenderer';

interface Props {
  step: Step;
  index: number;
  answers: Answers;
  onAnswer: (fieldId: string, value: AnswerValue) => void;
  onNavigate: (step: number) => void;
}

export function StepForm({ step, index, answers, onAnswer, onNavigate }: Props) {
  const formRef = useRef<HTMLFormElement>(null);
  const [submitted, setSubmitted] = useState(false);
  const fields = getStepFields(step, answers);
  const errors = submitted ? validateStep(step, answers) : {};
  const rubro = step.fields === 'rubro' ? getRubro(answers) : undefined;

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const [firstInvalid] = Object.keys(validateStep(step, answers));
    if (!firstInvalid) return onNavigate(index + 1);
    setSubmitted(true);
    const container = formRef.current?.querySelector(`[data-field="${firstInvalid}"]`);
    container?.querySelector<HTMLElement>('input, textarea')?.focus({ preventScroll: true });
    container?.scrollIntoView({ block: 'center' });
  };

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate>
      <h1 tabIndex={-1} className="font-display text-[1.75rem] leading-tight font-bold text-balance text-white outline-none sm:text-4xl">
        {rubro ? `${step.title}: ${rubro.label}` : step.title}
      </h1>
      <p className="mt-3 max-w-prose text-base text-slate-300 sm:text-lg">{step.description}</p>

      <div className="mt-10 grid gap-x-5 gap-y-10 sm:mt-12 sm:grid-cols-2">
        {fields.map((field) => (
          <FieldRenderer
            key={field.id}
            field={field}
            value={answers[field.id]}
            error={errors[field.id]}
            onChange={(value) => onAnswer(field.id, value)}
          />
        ))}
      </div>

      <div className="mt-12 flex gap-3 border-t border-line pt-7">
        {index > 0 && (
          <button
            type="button"
            onClick={() => onNavigate(index - 1)}
            className="btn-ghost focus-gold min-h-13 gap-2 px-5"
          >
            <ArrowLeft aria-hidden className="size-4.5" strokeWidth={2.5} />
            Atrás
          </button>
        )}
        <button
          type="submit"
          className="btn-gold focus-gold min-h-13 flex-1 gap-2.5 px-3 text-base whitespace-nowrap sm:px-7 sm:ml-auto sm:flex-none"
        >
          {index === STEPS.length - 1 ? 'Terminar diagnóstico' : 'Continuar'}
          <ArrowRight aria-hidden className="size-4.5" strokeWidth={2.5} />
        </button>
      </div>
    </form>
  );
}

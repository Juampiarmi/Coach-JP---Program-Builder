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
      <h1 tabIndex={-1} className="font-display text-2xl font-semibold text-balance text-white outline-none sm:text-3xl">
        {rubro ? `${step.title}: ${rubro.label}` : step.title}
      </h1>
      <p className="mt-2 max-w-prose text-slate-400">{step.description}</p>

      <div className="mt-8 space-y-9">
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

      <div className="mt-10 flex gap-3 border-t border-slate-800/80 pt-6">
        {index > 0 && (
          <button
            type="button"
            onClick={() => onNavigate(index - 1)}
            className="focus-gold flex min-h-12 cursor-pointer items-center gap-2 rounded-lg border border-slate-700 px-5 font-medium text-slate-200 transition-colors hover:border-slate-500"
          >
            <ArrowLeft aria-hidden className="size-4" />
            Atrás
          </button>
        )}
        <button
          type="submit"
          className="focus-gold flex min-h-12 flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg bg-gold px-6 font-semibold text-ink transition-colors hover:bg-[#f0d596] sm:ml-auto sm:flex-none"
        >
          {index === STEPS.length - 1 ? 'Terminar diagnóstico' : 'Continuar'}
          <ArrowRight aria-hidden className="size-4" />
        </button>
      </div>
    </form>
  );
}

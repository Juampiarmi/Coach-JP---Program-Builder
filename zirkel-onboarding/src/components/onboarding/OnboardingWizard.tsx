'use client';

import { useEffect, useRef, useState } from 'react';
import { STEPS } from '@/data/onboardingConfig';
import { getMaxStep } from '@/lib/answers';
import { goToStep, resetOnboarding, setAnswer, useOnboarding } from '@/lib/useOnboarding';
import { ProgressBar } from './ProgressBar';
import { StepForm } from './StepForm';
import { SummaryScreen } from './SummaryScreen';

export function OnboardingWizard() {
  const state = useOnboarding();
  const mainRef = useRef<HTMLElement>(null);
  const [direction, setDirection] = useState<'forward' | 'back' | null>(null);
  const step = state?.step;

  // Al cambiar de paso (no en la carga inicial) se vuelve arriba y se anuncia el título nuevo.
  useEffect(() => {
    if (!direction) return;
    window.scrollTo({ top: 0 });
    mainRef.current?.querySelector('h1')?.focus({ preventScroll: true });
  }, [step, direction]);

  if (!state) return <main className="min-h-dvh" aria-busy="true" />;

  const navigate = (target: number) => {
    setDirection(target > state.step ? 'forward' : 'back');
    goToStep(target);
  };
  const restart = () => {
    setDirection('back');
    resetOnboarding();
  };

  const animation = direction === 'forward' ? 'animate-step-forward' : direction === 'back' ? 'animate-step-back' : '';
  const current = STEPS[state.step];

  return (
    <>
      <ProgressBar step={state.step} maxStep={getMaxStep(state.answers)} onSelect={navigate} />
      <main ref={mainRef} className="overflow-x-clip">
        <div key={state.step} className={`mx-auto max-w-3xl px-4 pt-10 pb-20 sm:px-6 sm:pt-16 ${animation}`}>
          {current ? (
            <StepForm step={current} index={state.step} answers={state.answers} onAnswer={setAnswer} onNavigate={navigate} />
          ) : (
            <SummaryScreen answers={state.answers} completedAt={state.completedAt ?? ''} onEdit={navigate} onRestart={restart} />
          )}
        </div>
      </main>
    </>
  );
}

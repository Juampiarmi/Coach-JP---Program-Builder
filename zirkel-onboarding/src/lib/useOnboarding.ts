'use client';

import { useSyncExternalStore } from 'react';
import { STEPS, type Answers, type AnswerValue } from '@/data/onboardingConfig';
import { getMaxStep, sanitizeAnswers } from '@/lib/answers';

/** Conserva el nombre anterior a propósito: cambiarlo borraría los formularios a medio completar. */
const STORAGE_KEY = 'zirkel:onboarding:v1';

export interface OnboardingState {
  /** 0..STEPS.length-1 = preguntas; STEPS.length = resumen. */
  step: number;
  answers: Answers;
  completedAt: string | null;
}

const INITIAL: OnboardingState = { step: 0, answers: {}, completedAt: null };

let state: OnboardingState | null = null;
const listeners = new Set<() => void>();

function load(): OnboardingState {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as Partial<OnboardingState> | null;
    if (!saved) return INITIAL;
    const answers = sanitizeAnswers(saved.answers);
    const savedStep = Number.isInteger(saved.step) ? Math.max(0, saved.step as number) : 0;
    const step = Math.min(savedStep, getMaxStep(answers));
    const validDate = typeof saved.completedAt === 'string' && !Number.isNaN(Date.parse(saved.completedAt));
    const completedAt = validDate ? (saved.completedAt as string) : null;
    return { step, answers, completedAt: step === STEPS.length ? (completedAt ?? new Date().toISOString()) : completedAt };
  } catch {
    return INITIAL; // Datos corruptos o almacenamiento bloqueado: se arranca de cero.
  }
}

function getSnapshot(): OnboardingState {
  return (state ??= load());
}

function update(next: OnboardingState) {
  state = next;
  try {
    if (next === INITIAL) localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Sin almacenamiento (modo privado, cuota llena) el formulario sigue funcionando en memoria.
  }
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function setAnswer(fieldId: string, value: AnswerValue) {
  const current = getSnapshot();
  update({ ...current, answers: { ...current.answers, [fieldId]: value } });
}

export function goToStep(target: number) {
  const current = getSnapshot();
  const step = Math.max(0, Math.min(target, getMaxStep(current.answers)));
  update({ ...current, step, completedAt: step === STEPS.length ? new Date().toISOString() : current.completedAt });
}

export function resetOnboarding() {
  update(INITIAL);
}

/** `null` durante el render del servidor y la hidratación, hasta leer localStorage. */
export function useOnboarding(): OnboardingState | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}

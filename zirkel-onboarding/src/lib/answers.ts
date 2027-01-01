import {
  EXTRAS_FIELD,
  RUBROS,
  RUBRO_FIELD_ID,
  STEPS,
  type Answers,
  type AnswerValue,
  type Field,
  type Rubro,
  type Step,
} from '@/data/onboardingConfig';

export const EMPTY_TEXT = 'Sin especificar';

export function getRubro(answers: Answers): Rubro | undefined {
  return RUBROS.find((r) => r.id === answers[RUBRO_FIELD_ID]);
}

export function getStepFields(step: Step, answers: Answers): Field[] {
  const rubro = getRubro(answers);
  const fields = step.fields === 'rubro' ? [...(rubro?.fields ?? []), EXTRAS_FIELD] : step.fields;
  return fields
    .filter(({ showIf }) => !showIf || [answers[showIf.fieldId]].flat().includes(showIf.optionId))
    .map((field) =>
      'options' in field && rubro
        ? {
            ...field,
            options: field.options
              .filter((o) => !o.hideFor?.includes(rubro.id))
              .map((o) => ({ ...o, label: o.labelFor?.[rubro.id] ?? o.label })),
          }
        : field,
    );
}

export function validateField(field: Field, value: AnswerValue | undefined): string | null {
  const text = typeof value === 'string' ? value.trim() : '';
  if (field.type === 'tel' && text) {
    const digits = text.replace(/\D/g, '').length;
    if (digits < 8 || digits > 15) return 'Revisá el número e incluí el código de área. Ej: 381 555 1234.';
  }
  if (!field.required) return null;
  switch (field.type) {
    case 'text':
    case 'tel':
    case 'textarea':
      return text ? null : 'Completá este dato para continuar.';
    case 'multi':
      return Array.isArray(value) && field.options.some((o) => value.includes(o.id)) ? null : 'Elegí al menos una opción.';
    case 'single':
    case 'cards':
      return text ? null : 'Elegí una opción.';
    case 'boolean':
      return typeof value === 'boolean' ? null : 'Elegí Sí o No.';
    case 'checkbox':
      return null;
  }
}

/** Aviso que no frena el envío: el número parece argentino y no llega a los 10 dígitos de área + número. */
export function missingAreaCode(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  if (!digits || (phone.trim().startsWith('+') && !digits.startsWith('54'))) return false;
  const national = digits.replace(/^(00)?54(?=\d{5})/, '').replace(/^9(?=\d{8})/, '').replace(/^0/, '');
  return national.length < 10;
}

export function validateStep(step: Step, answers: Answers): Record<string, string> {
  const errors: Record<string, string> = {};
  for (const field of getStepFields(step, answers)) {
    const error = validateField(field, answers[field.id]);
    if (error) errors[field.id] = error;
  }
  return errors;
}

/** Último paso al que se puede entrar: el primero incompleto, o el resumen (STEPS.length). */
export function getMaxStep(answers: Answers): number {
  const pending = STEPS.findIndex((step) => Object.keys(validateStep(step, answers)).length > 0);
  return pending === -1 ? STEPS.length : pending;
}

/** Descarta de lo guardado todo lo que ya no coincida con la configuración actual. */
export function sanitizeAnswers(raw: unknown): Answers {
  if (typeof raw !== 'object' || raw === null) return {};
  const source = raw as Record<string, unknown>;
  const allFields = [...STEPS.flatMap((s) => (s.fields === 'rubro' ? [] : s.fields)), ...RUBROS.flatMap((r) => r.fields), EXTRAS_FIELD];
  const clean: Answers = {};
  for (const field of allFields) {
    const value = source[field.id];
    switch (field.type) {
      case 'text':
      case 'tel':
      case 'textarea':
        if (typeof value === 'string') clean[field.id] = value;
        break;
      case 'single':
      case 'cards':
        if (field.options.some((o) => o.id === value)) clean[field.id] = value as string;
        break;
      case 'multi':
        if (Array.isArray(value)) clean[field.id] = field.options.filter((o) => value.includes(o.id)).map((o) => o.id);
        break;
      case 'boolean':
      case 'checkbox':
        if (typeof value === 'boolean') clean[field.id] = value;
        break;
    }
  }
  return clean;
}

/** Valor listo para exportar: textos sin espacios sobrantes y casillas sin marcar como `false`. */
function normalizeValue(field: Field, value: AnswerValue | undefined): AnswerValue | null {
  if (field.type === 'checkbox') return value === true;
  if (field.type === 'multi') return Array.isArray(value) ? field.options.filter((o) => value.includes(o.id)).map((o) => o.id) : [];
  if (typeof value === 'string') return value.trim() || null;
  return value ?? null;
}

function formatValue(field: Field, value: AnswerValue | null): string {
  if (typeof value === 'boolean') return value ? 'Sí' : 'No';
  if (value === null || value.length === 0) return EMPTY_TEXT;
  if ('options' in field) {
    const selected = Array.isArray(value) ? value : [value];
    return field.options.filter((o) => selected.includes(o.id)).map((o) => o.label).join(', ');
  }
  return String(value);
}

export interface SummaryItem {
  id: string;
  label: string;
  value: AnswerValue | null;
  text: string;
  /** Texto libre que puede ocupar varias líneas. */
  long: boolean;
}

export interface SummarySection {
  id: string;
  title: string;
  stepIndex: number;
  items: SummaryItem[];
}

/** Respuestas agrupadas por paso. Solo incluye la rama del rubro elegido. */
export function getSections(answers: Answers): SummarySection[] {
  return STEPS.map((step, stepIndex) => ({
    id: step.id,
    title: step.fields === 'rubro' ? (getRubro(answers)?.label ?? step.name) : step.name,
    stepIndex,
    items: getStepFields(step, answers).map((field) => {
      const value = normalizeValue(field, answers[field.id]);
      return {
        id: field.id,
        label: field.summaryLabel ?? field.label,
        value,
        text: formatValue(field, value),
        long: field.type === 'textarea',
      };
    }),
  }));
}

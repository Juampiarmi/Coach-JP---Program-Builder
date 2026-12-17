import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Evaluación inicial · NutrirCe & Coach JP',
  description: 'Ficha de ingreso del alumno: datos, objetivo, deporte, alergias, horarios y gustos. Se envía por WhatsApp a tu coach y tu nutricionista.',
  robots: { index: false, follow: false },
};

export default function IngresoLayout({ children }: { children: React.ReactNode }) {
  return children;
}

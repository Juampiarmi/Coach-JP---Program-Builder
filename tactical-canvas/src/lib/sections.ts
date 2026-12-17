/**
 * SECCIONES TEMÁTICAS de Coach JP: organizan la Biblioteca de proyectos, el Catálogo y los modelos
 * estructurales que recibe la IA. Son 6 y fijas.
 */

export type SectionId = 'mitos' | 'fisiologia' | 'alto-rendimiento' | 'deportes' | 'fitness' | 'nutricion'

export const SECTIONS: { id: SectionId; label: string; icon: string }[] = [
  { id: 'mitos', label: 'Mitos', icon: '✘' },
  { id: 'fisiologia', label: 'Fisiología', icon: '◎' },
  { id: 'alto-rendimiento', label: 'Alto Rendimiento', icon: '▲' },
  { id: 'deportes', label: 'Deportes', icon: '◆' },
  { id: 'fitness', label: 'Fitness General', icon: '▣' },
  { id: 'nutricion', label: 'Nutrición', icon: '◐' },
]

export const sectionLabel = (id: SectionId | null | undefined) => SECTIONS.find((s) => s.id === id)?.label ?? 'Sin sección'
export const isSection = (v: unknown): v is SectionId => SECTIONS.some((s) => s.id === v)

/** Señales de cada sección en un tema / titular (el orden decide los empates: lo más específico primero). */
const SECTION_RX: [SectionId, RegExp][] = [
  ['mitos', /\bmitos?\b|mentira|falso|creencia|verdad|desmit|sudor|quema(r)? grasa|tonific|ayunas|agujetas|lactato|detox|ventana anab/i],
  ['nutricion', /nutri|prote[ií]na|calor[ií]|kcal|d[ée]ficit|dieta|carbohidrat|hidrat|creatina|suplement|comida|comer|timing|macros|recomposici/i],
  ['deportes', /deporte|rugby|f[uú]tbol|hockey|mtb|ciclis|pedale|running|carrera|corred|hyrox|crossfit|golf|tenis|b[aá]squet|combate|torneo|partido|explosiv|sprint|salto/i],
  ['fisiologia', /fisiolog|sueño|dormir|cortisol|hormon|mitocondr|supercompens|fatiga|adaptaci[oó]n|recuperaci|inflamaci|crioterapia|metabol|vo2|umbral|card[ií]ac|frecuencia/i],
  ['alto-rendimiento', /rendimiento|rir\b|rpe\b|%\s*1rm|1rm|autorregul|periodiz|hipertrofia|fallo|volumen efectivo|sobrecarga|t[eé]cnica|sentadilla|peso muerto|press|potencia|velocidad/i],
  ['fitness', /principiante|semana|rutina|empezar|arranc|40 a[nñ]os|salud|h[aá]bito|gimnasio|sala|tiempo|d[ií]as|general|diccionario/i],
]

/** Sección más probable para un tema (sin señales: Fitness General). */
export function inferSection(text: string): SectionId {
  const t = text ?? ''
  return SECTION_RX.find(([, rx]) => rx.test(t))?.[0] ?? 'fitness'
}

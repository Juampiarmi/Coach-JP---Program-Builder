/**
 * PAPERS VERIFICADOS: registro curado de estudios reales (primer autor, año, revista y título tal como
 * se publicaron) que la app ya usa en el Catálogo, el Plan Semanal y las placas de ejemplo. El modo
 * Científico sólo cita de acá o de la Biblioteca del usuario, con el formato exacto de la placa
 * («APELLIDO Y COL., AÑO · REVISTA»), y el verificador los da por verificados sin esperar la red.
 */
import { citationKey, parseCitation, type PaperMatch } from './paperVerify'

export interface VerifiedPaper {
  /** Cita con el formato exacto de la placa */
  cite: string
  /** Hallazgo en 1 línea (va como segunda línea de la fuente) */
  finding: string
  /** Título publicado */
  title: string
  authorCount: number
  /** Temas que cubre (sin tildes, en minúscula) para elegir el más pertinente */
  keywords: string[]
}

export const VERIFIED_PAPERS: VerifiedPaper[] = [
  { cite: 'HALL Y COL., 2011 · THE LANCET', finding: 'Cuantificación del efecto del desequilibrio energético sobre el peso corporal', title: 'Quantification of the effect of energy imbalance on bodyweight', authorCount: 7, keywords: ['deficit', 'balance energetico', 'peso', 'grasa', 'calorias', 'kcal', 'dieta'] },
  { cite: 'SCHOENFELD Y COL., 2014 · J INT SOC SPORTS NUTR', finding: 'Cardio en ayunas vs comido: misma pérdida de grasa con el mismo déficit', title: 'Body composition changes associated with fasted versus non-fasted aerobic exercise', authorCount: 5, keywords: ['ayuno', 'ayunas', 'cardio', 'grasa', 'fasted', 'intermitente'] },
  { cite: 'ARAGON Y SCHOENFELD, 2013 · J INT SOC SPORTS NUTR', finding: 'La «ventana anabólica» es mucho más amplia que 30 minutos', title: 'Nutrient timing revisited: is there a post-exercise anabolic window?', authorCount: 2, keywords: ['timing', 'ventana anabolica', 'post entreno', 'proteina', 'ayuno', 'comidas'] },
  { cite: 'MORO Y COL., 2016 · J TRANSL MED', finding: 'Ayuno 16:8 con entrenamiento de fuerza: menos grasa y masa magra conservada', title: 'Effects of eight weeks of time-restricted feeding (16/8) on basal metabolism, maximal strength, body composition, inflammation, and cardiovascular risk factors in resistance-trained males', authorCount: 9, keywords: ['ayuno', 'intermitente', '16:8', 'ventana de alimentacion', 'recomposicion', 'fuerza', 'grasa'] },
  { cite: 'TINSLEY Y COL., 2017 · EUR J SPORT SCI', finding: 'Ayuno 20:4 con fuerza: la masa magra crece igual si la proteína alcanza', title: 'Time-restricted feeding in young men performing resistance training: a randomized controlled trial', authorCount: 8, keywords: ['ayuno', 'intermitente', 'ventana de alimentacion', 'masa magra', 'fuerza', 'recomposicion'] },
  { cite: 'KERKSICK Y COL., 2017 · J INT SOC SPORTS NUTR', finding: 'Posición de la ISSN sobre el timing de nutrientes', title: 'International society of sports nutrition position stand: nutrient timing', authorCount: 13, keywords: ['timing', 'proteina', 'carbohidratos', 'pre entreno', 'post entreno', 'ayuno'] },
  { cite: 'MORTON Y COL., 2018 · BR J SPORTS MED', finding: 'Proteína: el beneficio en masa muscular se aplana cerca de 1,6 g/kg/día', title: 'A systematic review, meta-analysis and meta-regression of the effect of protein supplementation on resistance training-induced gains in muscle mass and strength in healthy adults', authorCount: 9, keywords: ['proteina', 'hipertrofia', 'masa muscular', 'suplemento', 'recomposicion'] },
  { cite: 'HELMS Y COL., 2014 · J INT SOC SPORTS NUTR', finding: 'Recomendaciones basadas en evidencia para atletas de fuerza en preparación', title: 'Evidence-based recommendations for natural bodybuilding contest preparation: nutrition and supplementation', authorCount: 3, keywords: ['deficit', 'definicion', 'proteina', 'recomposicion', 'dieta', 'culturismo'] },
  { cite: 'BARAKAT Y COL., 2020 · STRENGTH COND J', finding: 'Recomposición corporal: ganar músculo y perder grasa a la vez', title: 'Body recomposition: can trained individuals build muscle and lose fat at the same time?', authorCount: 5, keywords: ['recomposicion', 'deficit', 'grasa', 'musculo', 'proteina'] },
  { cite: 'SCHOENFELD Y COL., 2017 · J SPORTS SCI', finding: 'Volumen semanal y ganancia de masa muscular: relación dosis-respuesta', title: 'Dose-response relationship between weekly resistance training volume and increases in muscle mass: a systematic review and meta-analysis', authorCount: 3, keywords: ['volumen', 'series', 'hipertrofia', 'dosis'] },
  { cite: 'SCHOENFELD Y COL., 2019 · MED SCI SPORTS EXERC', finding: 'Más volumen semanal, más hipertrofia en entrenados', title: 'Resistance training volume enhances muscle hypertrophy but not strength in trained men', authorCount: 6, keywords: ['volumen', 'series', 'hipertrofia', 'fuerza'] },
  { cite: 'REFALO Y COL., 2023 · SPORTS MED', finding: 'Proximidad al fallo e hipertrofia: revisión sistemática y metaanálisis', title: 'Influence of resistance training proximity-to-failure on skeletal muscle hypertrophy: a systematic review with meta-analysis', authorCount: 3, keywords: ['fallo', 'rir', 'hipertrofia', 'esfuerzo'] },
  { cite: 'HELMS Y COL., 2016 · STRENGTH COND J', finding: 'Escala RPE basada en repeticiones en reserva (RIR)', title: 'Application of the repetitions in reserve-based rating of perceived exertion scale for resistance training', authorCount: 5, keywords: ['rir', 'rpe', 'autorregulacion', 'carga'] },
  { cite: 'ROBERTS Y COL., 2015 · J PHYSIOL', finding: 'Agua fría post-fuerza: menos señal anabólica y menos ganancia muscular', title: 'Post-exercise cold water immersion attenuates acute anabolic signalling and long-term adaptations in muscle to strength training', authorCount: 12, keywords: ['frio', 'hielo', 'crioterapia', 'recuperacion'] },
  { cite: 'DUPUY Y COL., 2018 · FRONT PHYSIOL', finding: 'Técnicas de recuperación post-ejercicio: revisión sistemática y metaanálisis', title: 'An evidence-based approach for choosing post-exercise recovery techniques to reduce markers of muscle damage, soreness, fatigue, and inflammation: a systematic review with meta-analysis', authorCount: 4, keywords: ['recuperacion', 'masaje', 'compresion', 'dolor', 'fatiga'] },
  { cite: 'FULLAGAR Y COL., 2015 · SPORTS MED', finding: 'Sueño y rendimiento deportivo: efectos de dormir poco en el ejercicio', title: 'Sleep and athletic performance: the effects of sleep loss on exercise performance, and physiological and cognitive responses to exercise', authorCount: 6, keywords: ['sueño', 'sueno', 'dormir', 'recuperacion', 'rendimiento'] },
  { cite: 'FRAGALA Y COL., 2019 · J STRENGTH COND RES', finding: 'Entrenamiento de fuerza en adultos mayores: posición de la NSCA', title: 'Resistance training for older adults: position statement from the National Strength and Conditioning Association', authorCount: 11, keywords: ['40', 'adultos mayores', 'sarcopenia', 'hueso', 'salud'] },
  { cite: 'RØNNESTAD Y MUJIKA, 2014 · SCAND J MED SCI SPORTS', finding: 'Fuerza para optimizar el rendimiento en carrera y ciclismo: revisión', title: 'Optimizing strength training for running and cycling endurance performance: a review', authorCount: 2, keywords: ['running', 'ciclismo', 'resistencia', 'economia', 'fuerza'] },
  { cite: 'MEEUSEN Y COL., 2013 · MED SCI SPORTS EXERC', finding: 'Consenso sobre diagnóstico y prevención del sobreentrenamiento', title: 'Prevention, diagnosis, and treatment of the overtraining syndrome', authorCount: 9, keywords: ['sobreentrenamiento', 'fatiga', 'recuperacion', 'descarga'] },
]

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/ø/gi, 'o')
    .toLowerCase()

/** «SCHOENFELD & ARAGON» / «Schoenfeld et al.» → formato de placa antes de comparar. */
export const normalizeCite = (cite: string) =>
  cite
    .trim()
    .toUpperCase()
    .replace(/\s*&\s*/g, ' Y ')
    .replace(/\bET AL\.?/g, 'Y COL.')
    .replace(/\s+/g, ' ')

const authorYear = (cite: string) => {
  const p = parseCitation(normalizeCite(cite))
  return p ? `${p.author}|${p.year}` : ''
}

/** Paper verificado que corresponde a una cita (mismo primer autor y año), o null. */
export function findVerified(cite: string): VerifiedPaper | null {
  const key = authorYear(cite)
  if (!key) return null
  return VERIFIED_PAPERS.find((p) => authorYear(p.cite) === key) ?? null
}

/** Los papers más pertinentes para un tema (los que comparten más palabras clave), del mejor al peor. */
export function papersFor(topic: string, n = 6): VerifiedPaper[] {
  const t = fold(topic)
  return VERIFIED_PAPERS.map((p) => ({ p, score: p.keywords.filter((k) => t.includes(k)).length }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, n)
    .map((x) => x.p)
}

/** Estado «verificado» sin consultar la red para una cita del registro (formato exacto). */
export function preVerified(cite: string): PaperMatch | null {
  const v = VERIFIED_PAPERS.find((p) => citationKey(p.cite) === citationKey(cite))
  const parsed = v ? parseCitation(v.cite) : null
  if (!v || !parsed) return null
  const surname = v.cite.split(/\s+(?:Y|&)\s+|,/)[0].trim()
  return { title: v.title, author: surname.charAt(0) + surname.slice(1).toLowerCase(), authorCount: v.authorCount, year: parsed.year, journal: parsed.journal, source: 'registry' }
}

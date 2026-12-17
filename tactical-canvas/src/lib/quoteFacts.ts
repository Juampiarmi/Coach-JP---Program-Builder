/**
 * CITAS CÉLEBRES SIN EDICIÓN MANUAL: logros reales de las figuras más citadas, tags de mindset y
 * guardas contra lo que la IA tiende a poner por defecto (rol genérico «Jugador de fútbol», fuente
 * vaga «Entrevista oficial», tag técnico «BIOMECÁNICA APLICADA» en una placa de mentalidad).
 */
import type { CanvasState } from '../types'

const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9ñ ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/** Logros concretos y verificables (con número o título), para el campo «Rol / logro» de la placa. */
const ACHIEVEMENTS: Record<string, string> = {
  'lionel messi': '8× Balón de Oro · Campeón del Mundo 2022',
  'cristiano ronaldo': '5× Balón de Oro · Campeón de Europa 2016',
  'diego maradona': 'Campeón del Mundo 1986',
  pele: '3× Campeón del Mundo',
  'zinedine zidane': 'Campeón del Mundo 1998 · 3× Champions League como DT',
  'johan cruyff': '3× Balón de Oro',
  'marcelo bielsa': 'Oro olímpico Atenas 2004 como DT',
  'pep guardiola': '3× Champions League como DT',
  'carlo ancelotti': '5× Champions League como DT',
  'diego simeone': '2× campeón de LaLiga con el Atlético de Madrid',
  'michael jordan': '6× campeón de la NBA · 6× MVP de las Finales',
  'kobe bryant': '5× campeón de la NBA',
  'lebron james': '4× campeón de la NBA · máximo anotador de la historia',
  'magic johnson': '5× campeón de la NBA',
  'larry bird': '3× campeón de la NBA · 3× MVP',
  'stephen curry': '4× campeón de la NBA',
  'manu ginobili': '4× campeón de la NBA · Oro olímpico Atenas 2004',
  'muhammad ali': '3× campeón mundial de peso pesado',
  'mike tyson': 'Campeón indiscutido de peso pesado',
  'bruce lee': 'Creador del Jeet Kune Do',
  'conor mcgregor': 'Campeón de UFC en dos divisiones a la vez',
  'georges st pierre': 'Campeón de UFC en dos divisiones',
  'khabib nurmagomedov': 'Campeón de peso ligero de UFC · invicto 29-0',
  'arnold schwarzenegger': '7× Mr. Olympia',
  'ronnie coleman': '8× Mr. Olympia',
  'dorian yates': '6× Mr. Olympia',
  'lee haney': '8× Mr. Olympia',
  'eliud kipchoge': '2× campeón olímpico de maratón',
  'usain bolt': '8× campeón olímpico · récord mundial de 100 m',
  'michael phelps': '23 oros olímpicos',
  'simone biles': '7× campeona olímpica',
  'carl lewis': '9× campeón olímpico',
  'emil zatopek': 'Triple oro olímpico en Helsinki 1952',
  'bill bowerman': 'Entrenador de atletismo · cofundador de Nike',
  'rafael nadal': '22 títulos de Grand Slam',
  'roger federer': '20 títulos de Grand Slam',
  'novak djokovic': '24 títulos de Grand Slam',
  'serena williams': '23 títulos de Grand Slam',
  'andre agassi': '8 títulos de Grand Slam',
  'tom brady': '7× campeón del Super Bowl',
  'vince lombardi': '5× campeón de la NFL con Green Bay',
  'john wooden': '10× campeón de la NCAA con UCLA',
  'phil jackson': '11× campeón de la NBA como DT',
  'wayne gretzky': '4× campeón de la Stanley Cup',
  'babe ruth': '7× campeón de la Serie Mundial',
  'tiger woods': '15 títulos de Major',
  'ayrton senna': '3× campeón de Fórmula 1',
  'juan manuel fangio': '5× campeón de Fórmula 1',
  'lewis hamilton': '7× campeón de Fórmula 1',
  'david goggins': 'Ex Navy SEAL · ultramaratonista',
  'jocko willink': 'Ex Navy SEAL · autor de «Extreme Ownership»',
  'dan gable': 'Oro olímpico Múnich 1972',
  'marco aurelio': 'Emperador romano · autor de «Meditaciones»',
  'marcus aurelius': 'Emperador romano · autor de «Meditaciones»',
  seneca: 'Filósofo estoico · «Cartas a Lucilio»',
  epicteto: 'Filósofo estoico · «Enquiridión»',
  epictetus: 'Filósofo estoico · «Enquiridión»',
  'sun tzu': 'Autor de «El arte de la guerra»',
  'miyamoto musashi': 'Autor de «El libro de los cinco anillos»',
  aristoteles: 'Filósofo · «Ética a Nicómaco»',
  aristotle: 'Filósofo · «Ética a Nicómaco»',
  nietzsche: 'Filósofo · «Así habló Zaratustra»',
  'winston churchill': 'Primer ministro británico · Nobel de Literatura 1953',
  'nelson mandela': 'Nobel de la Paz 1993',
  'steve jobs': 'Cofundador de Apple',
}

/** Logro real de la figura (o null si no está en la lista). Acepta el apellido solo si es inequívoco. */
export function figureAchievement(author: string): string | null {
  const a = fold(author ?? '')
  if (!a) return null
  if (ACHIEVEMENTS[a]) return ACHIEVEMENTS[a]
  const hits = Object.keys(ACHIEVEMENTS).filter((k) => k.split(' ').pop() === a.split(' ').pop())
  return hits.length === 1 ? ACHIEVEMENTS[hits[0]] : null
}

/** Rol genérico sin logro: «Jugador de fútbol», «Atleta», «Filósofo», «Entrenador»… */
const GENERIC_ROLE_RX =
  /^(?:(?:ex|gran|el|la|un|una)\s+)?(?:jugador(?:a)?|futbolista|atleta|deportista|basquetbolista|baloncestista|tenista|boxeador(?:a)?|luchador(?:a)?|nadador(?:a)?|corredor(?:a)?|maratonista|piloto|ciclista|golfista|gimnasta|fisicoculturista|culturista|peleador|entrenador(?:a)?|dt|director t[eé]cnico|t[eé]cnico|coach|fil[oó]sofo|pensador|escritor(?:a)?|empresario|emprendedor|leyenda|estrella|deportista profesional|ídolo|idolo|campe[oó]n)(?:\s+(?:de|del|de la|argentino|argentina|profesional|estoico|griego|romano|estadounidense|brasile[nñ]o|portugu[eé]s|espa[nñ]ol|franc[eé]s|ol[ií]mpico)(?:\s+[\p{L}]+){0,3})?\.?$/iu

/** ¿El rol es genérico? (sin número ni título concreto) */
export const isGenericRole = (role: string) => {
  const r = (role ?? '').trim()
  return !r || (!/\d/.test(r) && GENERIC_ROLE_RX.test(r))
}

/** Fuente vaga que no permite verificar nada: «Entrevista oficial», «Declaraciones», «Redes sociales»… */
const GENERIC_SOURCE_RX =
  /^(?:una\s+)?(?:entrevista|declaraci[oó]n(?:es)?|discurso|conferencia(?: de prensa)?|libro|redes sociales|instagram|twitter|x|internet|fuente|frase|cita|documental|video)(?:\s+(?:oficial|p[uú]blica|televisiva|conocida|famosa|propia|de prensa))?\.?$/i

export const isGenericSource = (source: string) => {
  const s = (source ?? '').trim()
  return Boolean(s) && !/\d{4}/.test(s) && GENERIC_SOURCE_RX.test(s)
}

/** Tags de mindset permitidos en una placa de cita (nunca técnicos de biomecánica / fisiología). */
export const QUOTE_TAGS = ['MENTALIDAD COMPETITIVA', 'ALTO RENDIMIENTO', 'DISCIPLINA', 'RESILIENCIA', 'CONSTANCIA', 'LIDERAZGO'] as const

/** Tag técnico (de placa de ciencia) que no corresponde a una cita célebre. */
export const TECH_TAG_RX = /BIOMEC|FISIOLOG|BIOENERG|HIPERTROF|FUERZA|GASTO CAL|EVIDENCIA|NUTRI|METAB|T[EÉ]CNIC|\bRIR\b|VOLUMEN|LACTATO|PROTE[IÍ]N|DOMS|CARGA|SERIES|TENSI[OÓ]N MEC|APLICAD/i

/** Tag de mindset según lo que dice la cita (y su regla / contexto). */
export function mindsetTag(text: string): (typeof QUOTE_TAGS)[number] {
  const t = fold(text)
  if (/\b(cai|caer|cae|caes|fracas|perd|derrot|levant|dolor|sufr|error|fall|golpe|adversid)/.test(t)) return 'RESILIENCIA'
  if (/\b(disciplin|constan|todos los dias|cada dia|habito|rutina|repet|cumpl|sacrifici)/.test(t)) return 'DISCIPLINA'
  if (/\b(gana|ganar|gane|ganador|compet|campe|rival|victori|titulo|el mejor)/.test(t)) return 'MENTALIDAD COMPETITIVA'
  if (/\b(equipo|liderazgo|lider|grupo|companer)/.test(t)) return 'LIDERAZGO'
  return 'ALTO RENDIMIENTO'
}

/**
 * Cita sin autor → 04 · Sentencia: la frase partida en titular / remate, la regla Coach JP como barra
 * naranja y el contexto como bajada. Sin comillas de terceros ni campo de autor vacío.
 */
export function quoteToStatement(p: Partial<CanvasState>): Partial<CanvasState> {
  const text = (p.quoteText ?? '').trim().replace(/^[«"“\s]+|[»"”\s]+$/gu, '')
  const hasHead = Boolean(`${p.headlineA ?? ''}${p.headlineB ?? ''}`.trim())
  let headlineA = p.headlineA ?? ''
  let headlineB = p.headlineB ?? ''
  if (!hasHead && text) {
    const emph = (p.quoteEmphasis ?? '').trim()
    const i = emph ? text.toLowerCase().lastIndexOf(emph.toLowerCase()) : -1
    const words = text.split(/\s+/)
    const cut = i > 0 ? i : text.length - words.slice(-Math.min(3, Math.max(1, words.length - 2))).join(' ').length
    headlineA = text.slice(0, cut).trim().toUpperCase()
    headlineB = text.slice(cut).trim().toUpperCase()
  }
  const tag = (p.tag ?? '').trim()
  return {
    ...p,
    template: 'statement',
    headlineA,
    headlineB,
    kicker: (p.quoteRule ?? '').trim() || (p.kicker ?? ''),
    tag: !tag || TECH_TAG_RX.test(tag) ? mindsetTag(`${text} ${p.quoteRule ?? ''} ${p.body ?? ''}`) : tag,
    quoteAuthor: '',
    quoteRole: '',
    quoteSource: '',
  }
}

/**
 * Pulido de una placa de cita: tag de mindset (si vino vacío o técnico), logro real en lugar de un
 * rol genérico (o vacío si no se conoce: mejor nada que un rótulo de relleno) y fuente vaga fuera
 * (el panel avisa que hay que verificarla).
 */
export function polishQuoteSlide(p: Partial<CanvasState>): Partial<CanvasState> {
  if (p.template !== 'quote') return p
  // La plantilla 14 es sólo para autores reales: sin autor, la frase va como Sentencia de Coach JP.
  if (!(p.quoteAuthor ?? '').trim()) return quoteToStatement(p)
  const out = { ...p }
  const tag = (p.tag ?? '').trim()
  if (!tag || TECH_TAG_RX.test(tag)) {
    // Manda lo que dice la cita; si no da una señal clara, la regla y el contexto Coach JP.
    const fromQuote = mindsetTag(p.quoteText ?? '')
    out.tag = fromQuote !== 'ALTO RENDIMIENTO' ? fromQuote : mindsetTag(`${p.quoteRule ?? ''} ${p.body ?? ''}`)
  }
  const role = (p.quoteRole ?? '').trim()
  if (isGenericRole(role)) out.quoteRole = figureAchievement(p.quoteAuthor ?? '') ?? ''
  if (isGenericSource(p.quoteSource ?? '')) out.quoteSource = ''
  return out
}

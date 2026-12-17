/**
 * Presupuesto de peso de la exportación: ninguna placa supera 5 MB (WhatsApp rechaza > 16 MB y para
 * Instagram no hace falta más). Lógica pura, testeable sin navegador: recibe un codificador.
 */

export type ExportFormat = 'png' | 'jpg'

export const EXPORT_FORMATS: Record<ExportFormat, { label: string; hint: string }> = {
  png: { label: 'IG / WhatsApp (PNG 2K · Óptimo)', hint: 'Nitidez total · siempre < 5 MB' },
  jpg: { label: 'Ligero (JPG 95% · < 1,5 MB)', hint: 'Para pasar carruseles enteros al celular' },
}

const MB = 1024 * 1024
/** Tope duro del PNG 2K: por encima, se pasa a JPEG de altísima calidad. */
export const PNG_BUDGET = 5 * MB
/** Objetivo del modo Ligero. */
export const JPG_BUDGET = 1.5 * MB
/** Calidad JPEG de partida y piso (por debajo de 0,85 empieza a notarse en textos finos). */
const JPG_QUALITY = 0.95
const JPG_FLOOR = 0.85

export interface EncodedImage {
  blob: Blob
  ext: 'png' | 'jpg'
  /** true si el PNG pesaba demasiado y se entregó como JPEG 95 % */
  fallback: boolean
}

export type Encoder = (mime: 'image/png' | 'image/jpeg', quality?: number) => Promise<Blob | null>

async function must(p: Promise<Blob | null>) {
  const b = await p
  if (!b || !b.size) throw new Error('No se pudo generar la imagen')
  return b
}

/** JPEG desde 95 %, bajando de a 5 puntos solo si no entra en el presupuesto (piso 85 %). */
async function jpegWithin(encode: Encoder, budget: number): Promise<Blob> {
  let q = JPG_QUALITY
  let blob = await must(encode('image/jpeg', q))
  while (blob.size > budget && q - 0.05 >= JPG_FLOOR - 1e-9) {
    q = Math.round((q - 0.05) * 100) / 100
    blob = await must(encode('image/jpeg', q))
  }
  return blob
}

/**
 * Codifica respetando el formato y el presupuesto:
 * - png: PNG sin pérdida si pesa ≤ 5 MB; si no (foto de fondo muy compleja), JPEG 95 % dentro de 5 MB.
 * - jpg: JPEG 95 %, bajando la calidad solo lo justo para quedar < 1,5 MB.
 */
export async function encodeWithinBudget(encode: Encoder, format: ExportFormat): Promise<EncodedImage> {
  if (format === 'jpg') return { blob: await jpegWithin(encode, JPG_BUDGET), ext: 'jpg', fallback: false }
  const png = await must(encode('image/png'))
  if (png.size <= PNG_BUDGET) return { blob: png, ext: 'png', fallback: false }
  return { blob: await jpegWithin(encode, PNG_BUDGET), ext: 'jpg', fallback: true }
}

/** Cambia la extensión del nombre de archivo según lo que realmente se codificó. */
export const withExt = (name: string, ext: 'png' | 'jpg') => name.replace(/\.(png|jpe?g)$/i, '') + '.' + ext

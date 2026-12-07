import { describe, expect, it } from 'vitest'
import { encodeWithinBudget, JPG_BUDGET, PNG_BUDGET, withExt, type Encoder } from '../../src/lib/exportBudget'

const MB = 1024 * 1024
const blobOf = (bytes: number, type: string) => new Blob([new Uint8Array(bytes)], { type })

/** Codificador falso: PNG de tamaño fijo; el JPEG pesa proporcional a la calidad. */
function fakeEncoder(pngBytes: number, jpgBytesAt95: number) {
  const calls: string[] = []
  const encode: Encoder = async (mime, q) => {
    calls.push(mime === 'image/png' ? 'png' : `jpg@${q}`)
    if (mime === 'image/png') return blobOf(pngBytes, mime)
    return blobOf(Math.round(jpgBytesAt95 * Math.pow((q ?? 0.95) / 0.95, 6)), mime)
  }
  return { encode, calls }
}

describe('presupuesto de peso de la exportación', () => {
  it('PNG 2K liviano: se entrega tal cual, sin pérdida', async () => {
    const { encode, calls } = fakeEncoder(2.4 * MB, 1 * MB)
    const out = await encodeWithinBudget(encode, 'png')
    expect(out.ext).toBe('png')
    expect(out.fallback).toBe(false)
    expect(out.blob.size).toBe(Math.round(2.4 * MB))
    expect(calls).toEqual(['png'])
  })

  it('PNG con foto compleja (> 5 MB): cae a JPEG 95 % y nunca supera 5 MB', async () => {
    const { encode, calls } = fakeEncoder(18 * MB, 3.1 * MB)
    const out = await encodeWithinBudget(encode, 'png')
    expect(out.ext).toBe('jpg')
    expect(out.fallback).toBe(true)
    expect(out.blob.type).toBe('image/jpeg')
    expect(out.blob.size).toBeLessThanOrEqual(PNG_BUDGET)
    expect(calls).toEqual(['png', 'jpg@0.95'])
  })

  it('si el JPEG 95 % todavía pesa de más, baja la calidad de a 5 puntos hasta entrar', async () => {
    const { encode, calls } = fakeEncoder(30 * MB, 6.5 * MB)
    const out = await encodeWithinBudget(encode, 'png')
    expect(out.blob.size).toBeLessThanOrEqual(PNG_BUDGET)
    expect(calls[0]).toBe('png')
    expect(calls.slice(1)).toEqual(['jpg@0.95', 'jpg@0.9'])
  })

  it('modo Ligero: JPEG 95 % directo, y si pasa de 1,5 MB ajusta la calidad', async () => {
    const light = fakeEncoder(9 * MB, 1.1 * MB)
    const a = await encodeWithinBudget(light.encode, 'jpg')
    expect(a.ext).toBe('jpg')
    expect(a.blob.size).toBeLessThan(JPG_BUDGET)
    expect(light.calls).toEqual(['jpg@0.95'])

    const heavy = fakeEncoder(9 * MB, 2 * MB)
    const b = await encodeWithinBudget(heavy.encode, 'jpg')
    expect(b.blob.size).toBeLessThan(JPG_BUDGET)
    expect(heavy.calls).toEqual(['jpg@0.95', 'jpg@0.9'])
  })

  it('la calidad nunca baja de 85 % (textos finos nítidos)', async () => {
    const { encode, calls } = fakeEncoder(40 * MB, 20 * MB)
    await encodeWithinBudget(encode, 'jpg')
    expect(calls.at(-1)).toBe('jpg@0.85')
  })

  it('falla claro si el navegador no pudo codificar', async () => {
    await expect(encodeWithinBudget(async () => null, 'png')).rejects.toThrow('No se pudo generar la imagen')
  })

  it('el nombre de archivo lleva la extensión real', () => {
    expect(withExt('coachjp_01_metric_algo.png', 'jpg')).toBe('coachjp_01_metric_algo.jpg')
    expect(withExt('feed_4x5/coachjp_02', 'png')).toBe('feed_4x5/coachjp_02.png')
  })
})

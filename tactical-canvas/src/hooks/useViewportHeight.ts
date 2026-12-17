import { useEffect, useState } from 'react'

/**
 * Alto visible real del celular (visualViewport): cuando se abre el teclado, el layout se achica a lo
 * que queda visible en lugar de quedar tapado. null = sin soporte o deshabilitado (se usa 100dvh).
 */
export function useViewportHeight(enabled: boolean) {
  const [h, setH] = useState<number | null>(null)
  useEffect(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null
    if (!enabled || !vv) {
      setH(null)
      return
    }
    const on = () => setH(Math.round(vv.height))
    on()
    vv.addEventListener('resize', on)
    vv.addEventListener('scroll', on)
    return () => {
      vv.removeEventListener('resize', on)
      vv.removeEventListener('scroll', on)
    }
  }, [enabled])
  return h
}

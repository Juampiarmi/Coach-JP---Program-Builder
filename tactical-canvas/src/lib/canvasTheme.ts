import { createContext, useContext } from 'react'
import type { ThemeId } from '../types'

/**
 * Tema efectivo de la placa que se está dibujando (Táctico Dark o Minimal Paper). Las plantillas lo
 * leen para cambiar sus colores fijos de fondo oscuro; por defecto es dark (idéntico a siempre).
 */
export const CanvasThemeContext = createContext<ThemeId>('dark')
export const useCanvasTheme = () => useContext(CanvasThemeContext)

/** Colores de apoyo en papel claro (texto secundario, tarjetas y rótulos con contraste AA). */
export const PAPER_INK = {
  card: '#FFFFFF',
  cardAlt: '#F3F0EA',
  border: '#DDD7CD',
  label: '#5F5A52',
  strong: '#141414',
  gold: '#A16207',
  panel: '#0F172A',
} as const

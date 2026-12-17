'use client';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export const GEMINI_MODELS = [
  { id: 'gemini-2.5-flash', name: 'Gemini 2.5 Flash', hint: 'Rápido y económico. Recomendado para el día a día.' },
  { id: 'gemini-2.5-pro', name: 'Gemini 2.5 Pro', hint: 'Más elaborado, más lento y más caro por pieza.' },
] as const;

export type GeminiModel = (typeof GEMINI_MODELS)[number]['id'];
export const DEFAULT_GEMINI_MODEL: GeminiModel = 'gemini-2.5-flash';

/**
 * Modelos para generar fondos, todos con la API Key de Gemini.
 * - Gemini 2.5 Flash Image: generateContent con salida de imagen (SDK @google/genai). Recomendado.
 * - Imagen 4 / Imagen 3: endpoint REST `:predict` de la Gemini API (el SDK 3.x solo expone Imagen para Vertex AI).
 *   Suelen requerir un proyecto con facturación.
 * Si el elegido no está habilitado en la cuenta, se prueban los otros automáticamente.
 */
export const IMAGE_MODELS = [
  { id: 'gemini-2.5-flash-image', name: 'Gemini 2.5 Flash Image', api: 'gemini', hint: 'Recomendado. Fotos realistas en 9:16, 4:5 y 1:1.' },
  { id: 'imagen-4.0-generate-001', name: 'Imagen 4', api: 'imagen', hint: 'Más detalle y mejor luz. Requiere facturación activa; bloquea personas.' },
  { id: 'imagen-3.0-generate-002', name: 'Imagen 3', api: 'imagen', hint: 'Requiere facturación activa; bloquea personas. Puede no estar disponible en todas las cuentas.' },
] as const;

export type ImageModel = (typeof IMAGE_MODELS)[number]['id'];
export const DEFAULT_IMAGE_MODEL: ImageModel = 'gemini-2.5-flash-image';

/**
 * Configuración de IA (Google Gemini). Se guarda aparte de los proyectos, con clave propia en
 * localStorage, para que la API key nunca viaje en los respaldos JSON.
 */
interface AiSettings {
  geminiKey: string;
  geminiModel: GeminiModel;
  imageModel: ImageModel;
  /** ElevenLabs: API key y Voice ID de la voz clonada de Ceci. */
  elevenKey: string;
  voiceId: string;
  /** Usar IA por defecto en el Módulo B cuando hay key. */
  enabled: boolean;
  set: (p: Partial<Omit<AiSettings, 'set'>>) => void;
}

const STORAGE = 'gea-canvas:ai-gemini';

// La versión anterior guardaba keys de Anthropic/OpenAI en "gea-canvas:ai": se borran para no dejarlas olvidadas.
if (typeof window !== 'undefined') {
  try {
    localStorage.removeItem('gea-canvas:ai');
  } catch {
    /* almacenamiento bloqueado */
  }
}

export const useAi = create<AiSettings>()(
  persist(
    (set) => ({
      geminiKey: '',
      geminiModel: DEFAULT_GEMINI_MODEL,
      imageModel: DEFAULT_IMAGE_MODEL,
      elevenKey: '',
      voiceId: '',
      enabled: true,
      set: (p) => set(p),
    }),
    {
      name: STORAGE,
      storage: createJSONStorage(() => localStorage),
      // si quedó guardado un modelo que ya no está en la lista, vuelve al de por defecto
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<AiSettings>;
        const model = GEMINI_MODELS.some((m) => m.id === p.geminiModel) ? p.geminiModel! : DEFAULT_GEMINI_MODEL;
        const img = IMAGE_MODELS.some((m) => m.id === p.imageModel) ? p.imageModel! : DEFAULT_IMAGE_MODEL;
        return { ...current, ...p, geminiModel: model, imageModel: img };
      },
    },
  ),
);

/** ¿Hay una key cargada? */
export const aiReady = (s: Pick<AiSettings, 'geminiKey'>) => s.geminiKey.trim().length > 0;

/* ───────── modal de Configuración global (se abre solo si falta la key) ───────── */

interface AiUi {
  open: boolean;
  /** Mensaje amigable arriba del modal (ej. "Pegá tu key para usar el Estudio Mágico"). */
  notice: string | null;
  show: (notice?: string | null) => void;
  close: () => void;
}

export const useAiUi = create<AiUi>()((set) => ({
  open: false,
  notice: null,
  show: (notice = null) => set({ open: true, notice }),
  close: () => set({ open: false, notice: null }),
}));

/**
 * Llamar antes de cualquier función de IA. Si no hay key, abre Configuración con un mensaje
 * que explica dónde pegarla y devuelve false (la acción no sigue, no hay error).
 */
export function ensureKey(feature = 'esta función') {
  if (aiReady(useAi.getState())) return true;
  useAiUi
    .getState()
    .show(`Para usar ${feature} necesitás tu API Key de Google Gemini. Pegala en el campo de abajo (la sacás gratis en Google AI Studio) y volvé a intentar.`);
  return false;
}

/** ¿Está configurada la voz de ElevenLabs? */
export const voiceReady = (s: Pick<AiSettings, 'elevenKey' | 'voiceId'>) => s.elevenKey.trim().length > 0 && s.voiceId.trim().length > 0;

/** Igual que ensureKey, para ElevenLabs: si falta la key o el Voice ID, abre Configuración con un aviso. */
export function ensureVoice(feature = 'la locución con la voz de Ceci') {
  if (voiceReady(useAi.getState())) return true;
  useAiUi
    .getState()
    .show(`Para usar ${feature} necesitás la API Key de ElevenLabs y el Voice ID de Ceci. Cargalos en la sección “Voz · ElevenLabs” de abajo.`);
  return false;
}

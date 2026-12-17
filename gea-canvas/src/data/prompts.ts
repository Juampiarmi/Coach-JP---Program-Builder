/** Banco de prompts rápidos de Hotel GEA: un toque llena la idea (pieza completa) y el pedido de foto (fondo). */
import type { AssetCategory } from '@/store/studio';

export interface QuickPrompt {
  id: string;
  label: string;
  emoji: string;
  /** Consigna para Magic Compose (pieza completa). */
  idea: string;
  /** Descripción de la foto de fondo, en castellano (se puede editar en la caja). */
  scene: string;
  category: AssetCategory;
}

export const QUICK_PROMPTS: QuickPrompt[] = [
  {
    id: 'lluvia',
    label: 'Noche de lluvia',
    emoji: '🌧',
    idea: 'Hoy llueve en Tucumán: invitar a escaparse de la rutina a una suite cálida, sin salir mojados a ningún lado.',
    scene: 'Ventanal de una suite boutique de noche con gotas de lluvia en el vidrio, luces de la ciudad desenfocadas afuera, adentro cama con sábanas blancas y luz neón rosa tenue',
    category: 'suite',
  },
  {
    id: 'pernocte',
    label: 'Pernocte finde',
    emoji: '🌙',
    idea: 'Post para el viernes: posicionar el pernocte del fin de semana, la noche entera sin mirar el reloj.',
    scene: 'Suite moderna de hotel boutique de noche, cama king con sábanas blancas desordenadas, iluminación neón magenta suave en la pared, lámpara cálida, ambiente íntimo',
    category: 'suite',
  },
  {
    id: 'cocteleria',
    label: 'Coctelería 24 hs',
    emoji: '🍸',
    idea: 'Promocionar la carta de tragos servida a la habitación las 24 horas, con un gin tonic de autor como protagonista.',
    scene: 'Dos copas de gin tonic de autor con hielo y twist de naranja sobre una barra de mármol oscuro, luces cálidas ámbar, fondo de bar boutique desenfocado',
    category: 'bar',
  },
  {
    id: 'afteroffice',
    label: 'Escapada after office',
    emoji: '💼',
    idea: 'Escapada after office de mitad de semana: dejar el estrés del trabajo en la puerta.',
    scene: 'Pasillo de hotel boutique con puerta de suite entreabierta y luz neón rosa saliendo, piso pulido, iluminación tenue de noche, sin personas',
    category: 'suite',
  },
  {
    id: 'jacuzzi',
    label: 'Jacuzzi & relax',
    emoji: '🫧',
    idea: 'Mostrar la suite con jacuzzi: agua tibia, burbujas y luz baja para desconectar de a dos.',
    scene: 'Jacuzzi con burbujas y vapor en una suite de diseño, iluminación LED magenta y cian reflejada en el agua, velas, dos copas de espumante en el borde',
    category: 'jacuzzi',
  },
  {
    id: 'aniversario',
    label: 'Aniversario',
    emoji: '🥂',
    idea: 'Celebrar un aniversario de pareja con una noche aparte: brindis, suite y toda la noche por delante.',
    scene: 'Dos copas de espumante y una botella en una cubitera sobre una mesa de suite boutique, pétalos discretos, luz cálida y neón rosa de fondo',
    category: 'confort',
  },
];

/** Ejemplos clicables de la caja de texto. */
export const EXAMPLES = [
  'Suite moderna con jacuzzi, iluminación neón rosa tenue, ambiente íntimo de noche',
  'Dos copas de espumante sobre barra de mármol oscuro con luces cálidas',
  'Post para el viernes de pernocte con promo de tragos',
];

/** Categoría de la Galería GEA según las palabras del pedido. */
export function guessCategory(text: string): AssetCategory {
  const t = text.toLowerCase();
  if (/jacuzzi|burbuja|bañera|hidro/.test(t)) return 'jacuzzi';
  if (/trago|copa|bar|gin|cóctel|coctel|espumante|barra|snack/.test(t)) return 'bar';
  if (/bata|amenit|almohad|sábana|detalle|vela/.test(t)) return 'confort';
  return 'suite';
}

import type { PlacaSpec } from '../components/Placa';
import type { FondoMarcaSpec } from '../components/FondoMarca';

/**
 * TANDA CREATIVA (borradores) · piezas estáticas.
 *  - Carrusel "Elegí el plan" (1080×1350, sin contador impreso): portada de marca, tres planes A · B · C sobre fotos reales
 *    que no salieron en lo último publicado, y un cierre que pide responder con la letra o mandarlo por DM.
 *  - Historias "Diccionario GEA" (1080×1920): tres entradas tipo diccionario, cada una con otra familia de fondo.
 * Solo datos reales: turno mínimo de 2 h, horas extra de a una sin límite, ingreso en auto / a pie / en moto, 24 h, room service.
 */
export const PLAN: Record<string, PlacaSpec> = {
  'Plan-1': {
    format: 'feed',
    bg: { kind: 'marca', textura: 'borgona', lineas: 'marco', iso: { x: 0.36, y: 0.66, width: 760, rotate: -6 } },
    title: 'Elegí el plan\nde **esta noche.**',
    body: 'Deslizá, quedate con una letra y mandásela a quien corresponda.',
  },
  'Plan-2': {
    format: 'feed',
    bg: { kind: 'photo', src: 'gea-espumante-frapera-cama.jpg', position: '30% 50%' },
    mark: 'A',
    title: 'Turno **corto.**',
    body: 'Dos horas, Jacuzzi y algo frío de room service.',
    place: 'bottom',
  },
  'Plan-3': {
    format: 'feed',
    bg: { kind: 'photo', src: 'gea-jacuzzi-cama-luces.jpg', position: '50% 60%' },
    mark: 'B',
    title: 'Noche **larga.**',
    body: 'Sumás horas de a una, las que quieran. Nadie mira el reloj.',
    place: 'bottom',
  },
  'Plan-4': {
    format: 'feed',
    bg: { kind: 'photo', src: 'gea-smart-tv-mesa-espumante.jpg', position: '50% 45%' },
    mark: 'C',
    title: '**After.**',
    body: '¿Salieron tarde? Estamos abiertos igual: las 24 horas.',
    place: 'bottom',
  },
  'Plan-5': {
    format: 'feed',
    bg: { kind: 'marca', textura: 'marmol', lineas: 'arco', iso: false },
    logo: 'hero',
    title: '¿**A**, **B** o **C**?',
    body: 'Contestá con la letra. O mandáselo por DM a quien tiene que decidir.',
    open: 'Abierto 24 hs · 365 días',
  },
};
export const PLAN_IDS = Object.keys(PLAN);

export type Entrada = { palabra: string; fonetica: string; tipo: string; definicion: string; ejemplo?: string; bg: { kind: 'marca'; spec: FondoMarcaSpec } | { kind: 'foto'; src: string; position?: string; zoom?: number }; abierto?: boolean };
export const DICCIONARIO: Record<string, Entrada> = {
  'Dicc-1': {
    palabra: 'turno',
    fonetica: '/tur·no/',
    tipo: 'sust. m.',
    definicion: 'Dos horas para empezar. Después se suma de a una hora, **las que quieran.**',
    ejemplo: '«¿Cuánto nos quedamos?» «Vemos.»',
    bg: { kind: 'marca', spec: { textura: 'marmol', lineas: 'reticula', iso: { x: 0.3, y: 0.74, width: 700, rotate: 8 } } },
  },
  'Dicc-2': {
    palabra: 'discreción',
    fonetica: '/dis·kre·sjón/',
    tipo: 'sust. f.',
    definicion: 'Entrar en auto, a pie o en moto, y que **nadie tenga que enterarse.**',
    bg: { kind: 'foto', src: 'fondos/detalle-mesa-de-luz.jpg', position: '30% 50%', zoom: 1.22 },
  },
  'Dicc-3': {
    palabra: '24 horas',
    fonetica: '/vein·ti·kwá·tro/',
    tipo: 'loc.',
    definicion: 'Abierto también cuando **todo lo demás está cerrado.**',
    bg: { kind: 'marca', spec: { textura: 'borgona', lineas: 'arco', iso: false } },
    abierto: true,
  },
};
export const DICC_IDS = Object.keys(DICCIONARIO);

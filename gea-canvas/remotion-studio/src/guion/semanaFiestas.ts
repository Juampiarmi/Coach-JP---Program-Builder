import type { PlacaSpec } from '../components/Placa';

/**
 * SEMANA DE FIESTAS (21–27 dic + 31 dic) · piezas estáticas en borrador.
 * Mezcla de fondos (CLAUDE.md): foto real del hotel (P1, P3, Volvimos), detalle de bebida tratado
 * (P2, Año Nuevo) y branding puro / arquitectónico (P4, P5, Fiestas, Nochebuena). Nada se repite entre piezas.
 * `**texto**` = Manrope 800 en rosa.
 */
export const PLACAS: Record<string, PlacaSpec> = {
  // Día 2 · carrusel "Así funciona GEA" (1080×1350)
  'Dia2-P1': { format: 'feed', bg: { kind: 'photo', src: 'gea-fachada-suites-345.jpg', blur: 14, dim: 0.2, position: '60% 40%' }, title: 'Así funciona **GEA.**', body: 'Todo lo que tenés que saber antes de venir.', page: '1/5' },
  'Dia2-P2': { format: 'feed', bg: { kind: 'photo', src: 'fondos/detalle-cerveza.jpg', position: '50% 30%' }, title: 'Turno mínimo: **2 horas.**', body: 'Podés sumar de a 1 hora, sin límite.', page: '2/5', place: 'bottom' },
  'Dia2-P3': { format: 'feed', bg: { kind: 'photo', src: 'gea-cochera-ingreso.jpg', position: '50% 55%' }, title: 'Podés entrar en **auto, caminando o en moto.**', page: '3/5', place: 'bottom' },
  'Dia2-P4': { format: 'feed', bg: { kind: 'marca', textura: 'borgona', lineas: 'reticula', iso: { x: 0.3, y: 0.06, width: 820, rotate: 8 } }, title: '¿Venís en moto?', body: 'Lugar reservado y **sin cargo.**', page: '4/5', place: 'bottom' },
  'Dia2-P5': { format: 'feed', bg: { kind: 'marca', textura: 'pizarra', lineas: 'arco', iso: false }, logo: 'hero', title: 'Abiertos las **24 horas.**', body: 'Consultá los horarios de Fiestas en el perfil.', page: '5/5', open: 'Abierto 24 hs · 365 días' },

  // Día 3 · placa fija de Fiestas (feed + story)
  ...(['feed', 'story'] as const).reduce<Record<string, PlacaSpec>>((acc, format) => {
    acc[`Dia3-Fiestas-${format}`] = {
      format,
      bg: { kind: 'marca', textura: 'marmol', lineas: 'marco', iso: { x: 0.36, y: format === 'story' ? 0.7 : 0.66, width: 820, rotate: -8 } },
      title: 'Horarios de Fiestas ·\n**GEA Suites**',
      lines: [
        { label: '24 y 31 de diciembre', value: 'Abierto hasta las **19:00**' },
        { label: 'Madrugada del 25 y del 1 de enero', value: '**03:30** a **10:00**' },
        { label: '25 de diciembre y 1 de enero', value: 'Volvemos a las **17:00** y seguimos 24\u00a0horas' },
      ],
      note: 'Después del brindis, te esperamos.',
    };
    return acc;
  }, {}),

  // Día 4 · placa estática de Nochebuena (feed)
  'Dia4-Nochebuena-feed': {
    // fondo de marca: el espumante queda para el Reel de Nochebuena y la placa de Año Nuevo
    format: 'feed',
    bg: { kind: 'marca', textura: 'borgona', lineas: 'arco', iso: { x: 0.25, y: 0.62, width: 540, rotate: 0 } },
    title: 'Hoy abrimos hasta las **19:00.**',
    body: 'A las **03:30** volvemos a abrir.',
  },

  // Día 5 · "Volvimos" (feed + story)
  ...(['feed', 'story'] as const).reduce<Record<string, PlacaSpec>>((acc, format) => {
    acc[`Dia5-Volvimos-${format}`] = {
      format,
      bg: { kind: 'photo', src: 'gea-suite-azul-luces.jpg', position: '50% 55%' },
      title: '**Volvimos.**',
      body: 'Desde las **17:00**, de nuevo las 24\u00a0horas.',
      open: 'Abierto 24 hs · 365 días',
      place: 'bottom',
    };
    return acc;
  }, {}),

  // 31 · refuerzo de Año Nuevo (feed + story)
  ...(['feed', 'story'] as const).reduce<Record<string, PlacaSpec>>((acc, format) => {
    acc[`Dia31-AnioNuevo-${format}`] = {
      format,
      bg: { kind: 'photo', src: 'fondos/detalle-espumante.jpg', position: '62% 50%' },
      title: 'El 31 cerramos a las **19:00.**',
      body: 'Volvemos a las **03:30.**',
      place: 'bottom',
    };
    return acc;
  }, {}),
};

export const PLACA_IDS = Object.keys(PLACAS);

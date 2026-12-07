/**
 * PROMO VERANO INTEGRAL · Hotel GEA
 * `tts` = cómo está escrito para que Ceci lo pronuncie bien (debe existir tal cual en guion/promo-verano.txt).
 * `show` = cómo se lee en pantalla (ortografía corregida).
 */
export const SUBTITULOS = [
  { tts: 'Hay planes de verano...', show: 'Hay planes de verano…' },
  { tts: 'donde no te tenés que preocupar por nada.', show: 'donde no te tenés que preocupar por nada.' },
  { tts: 'Ingreso directo con cochera privada,', show: 'Ingreso directo con cochera privada,' },
  { tts: 'aire acondicionado a pleno,', show: 'aire acondicionado a pleno,' },
  { tts: 'yacusi, esmart TV y guai-fai...', show: 'Jacuzzi, Smart TV y Wi-Fi…' },
  { tts: 'en una suite pensada solo para ustedes dos.', show: 'en una suite pensada solo para ustedes dos.' },
  { tts: '¿Ganas de algo para tomar o comer?', show: '¿Ganas de algo para tomar o comer?' },
  { tts: 'Servicio a la habitación las veinticuatro horas:', show: 'Servicio a la habitación las 24 horas:' },
  { tts: 'cervezas heladas, vinos, coctelería,', show: 'cervezas heladas, vinos, coctelería,' },
  { tts: 'café, snacks y sanguchitos...', show: 'café, snacks y sanguchitos…' },
  { tts: 'sin dar un paso fuera de tu habitación.', show: 'sin dar un paso fuera de tu habitación.' },
  { tts: 'Abierto las veinticuatro horas,', show: 'Abierto las 24 horas,' },
  { tts: 'los trescientos sesenta y cinco días del año...', show: 'los 365 días del año…' },
  { tts: 'y pagás con efectivo, tarjetas o cu-erre.', show: 'y pagás con efectivo, tarjetas o QR.' },
  { tts: 'Privacidad total.', show: 'Privacidad total.' },
  { tts: 'Vení a Hotel Gea.', show: 'Vení a Hotel GEA.' },
];

/** Anclas de escena (palabra del guion donde corta). */
export const ESCENAS = {
  suite: 'aire acondicionado',
  gastro: '¿Ganas',
  cierre: 'Abierto las',
} as const;

export const AMENITIES = [
  { icon: 'ac', label: 'Aire acondicionado', anchor: 'aire acondicionado' },
  { icon: 'jacuzzi', label: 'Jacuzzi', anchor: 'yacusi' },
  { icon: 'tv', label: 'Smart TV', anchor: 'esmart' },
  { icon: 'wifi', label: 'Wi-Fi', anchor: 'guai-fai' },
] as const;

export const ROOM_SERVICE = [
  { label: 'Cervezas', anchor: 'cervezas' },
  { label: 'Vinos', anchor: 'vinos' },
  { label: 'Coctelería', anchor: 'coctelería' },
  { label: 'Café', anchor: 'café' },
  { label: 'Snacks & Sanguchitos', anchor: 'snacks' },
] as const;

export const PILDORA = [
  { text: 'Abierto 24 hs', anchor: 'Abierto las' },
  { text: '365 días', anchor: 'trescientos' },
  { text: 'Efectivo, Tarjetas y QR', anchor: 'pagás' },
] as const;

const ars = new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS', maximumFractionDigits: 0 });
const num = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 2 });

export const money = (value: number) => ars.format(value);
export const quantity = (value: number) => num.format(value);

/** Fecha local en formato YYYY-MM-DD (no usa UTC: a la noche en Argentina ya sería "mañana"). */
export function dayKey(date: Date | number = Date.now()): string {
  const d = new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function mondayOf(date: Date | number = Date.now()): Date {
  const d = new Date(date);
  d.setHours(12, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return d;
}

export function saturdayOf(date: Date | number = Date.now()): Date {
  const d = mondayOf(date);
  d.setDate(d.getDate() + 5);
  return d;
}

export const shortDate = (date: Date | number | string) =>
  new Date(typeof date === 'string' ? `${date}T12:00:00` : date).toLocaleDateString('es-AR', {
    weekday: 'short',
    day: '2-digit',
    month: '2-digit',
  });

export const clock = (date: number) =>
  new Date(date).toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false });

export function elapsed(from: number, now: number): string {
  const min = Math.max(0, Math.floor((now - from) / 60_000));
  if (min < 1) return 'recién';
  if (min < 60) return `${min} min`;
  if (min < 24 * 60) return `${Math.floor(min / 60)} h ${min % 60} min`;
  return `${Math.floor(min / (24 * 60))} d`;
}

/** Acepta "1500", "1.500", "2,5" y "2.5". Devuelve null si no es un número válido (≥ 0). */
export function parseQuantity(text: string): number | null {
  const raw = text.trim();
  if (!raw) return null;
  const isThousands = /^\d{1,3}(\.\d{3})+(,\d+)?$/.test(raw);
  const value = Number((isThousands ? raw.replaceAll('.', '') : raw).replace(',', '.'));
  return Number.isFinite(value) && value >= 0 ? value : null;
}

/**
 * Capa de datos de La Habana Café.
 *
 * Fase 1: todo vive en localStorage. Los componentes solo usan `useDb()`, los selectores
 * y las acciones exportadas acá; nunca tocan localStorage directamente.
 * Fase 2 (Supabase): reemplazar `read`/`write` y el cuerpo de las acciones por llamadas a la API.
 * Cada lista de `DB` se corresponde con una tabla.
 */
import { useSyncExternalStore } from 'react';
import { dayKey } from './format';
import { createSeed } from './seed';

// ───────────────────────── Tipos ─────────────────────────

export const CATEGORIES = ['Café', 'Desayuno', 'Panadería', 'Bebidas', 'Combos'] as const;
export type Category = (typeof CATEGORIES)[number];

export const PAYMENTS = ['Efectivo', 'Transferencia', 'Débito/Crédito', 'Pendiente'] as const;
export type Payment = (typeof PAYMENTS)[number];

export type OrderType = 'delivery' | 'salon';
export type OrderStatus = 'pendiente' | 'proceso' | 'entregado';
export type StockLevel = 'ok' | 'low' | 'critical';

export interface Consumption {
  stockId: string;
  qty: number;
}

export interface Product {
  id: string;
  code: string;
  name: string;
  category: Category;
  price: number;
  /** Descartables que usa cada unidad; se descuentan solo en pedidos de Delivery. */
  consumes: Consumption[];
}

export interface StockItem {
  id: string;
  name: string;
  unit: string;
  qty: number;
  min: number;
  /** Cantidad de una compra habitual (botón rápido "+50"). */
  pack: number;
}

/** Copia de los datos del producto al momento de la venta: cambiar un precio no altera pedidos viejos. */
export interface OrderItem {
  productId: string;
  code: string;
  name: string;
  price: number;
  qty: number;
}

export interface Order {
  id: string;
  number: number;
  type: OrderType;
  ref: string;
  items: OrderItem[];
  note: string;
  payment: Payment;
  /** Momento del cobro; null = debe. */
  paidAt: number | null;
  status: OrderStatus;
  createdAt: number;
  deliveredAt: number | null;
  /** Lo que realmente se descontó del stock, para poder devolverlo si se cancela. */
  consumed: Consumption[];
}

export interface Employee {
  id: string;
  name: string;
  weeklySalary: number;
}

export interface Advance {
  id: string;
  employeeId: string;
  amount: number;
  /** YYYY-MM-DD */
  date: string;
  note: string;
}

export interface WeekClosure {
  id: string;
  closedAt: number;
  lines: { employeeId: string; name: string; salary: number; advances: Advance[] }[];
}

export interface DB {
  version: 1;
  products: Product[];
  stock: StockItem[];
  orders: Order[];
  lastNumber: { day: string; value: number };
  employees: Employee[];
  /** Adelantos de la semana abierta; al liquidar pasan a `closures`. */
  advances: Advance[];
  closures: WeekClosure[];
}

// ───────────────────── Persistencia ─────────────────────

/** No renombrar: es donde ya están guardados los datos de cada dispositivo. */
const KEY = 'habanna-pos:v1';

/** Estado del render en servidor; sirve también para saber si todavía no cargaron los datos. */
export const EMPTY_DB: DB = {
  version: 1,
  products: [],
  stock: [],
  orders: [],
  lastNumber: { day: '', value: 0 },
  employees: [],
  advances: [],
  closures: [],
};

let current: DB | null = null;
let saveFailed = false;
const listeners = new Set<() => void>();

function write(db: DB) {
  try {
    localStorage.setItem(KEY, JSON.stringify(db));
    saveFailed = false;
  } catch {
    saveFailed = true;
  }
}

function read(): DB {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(KEY);
    if (raw) return { ...EMPTY_DB, ...(JSON.parse(raw) as DB) };
  } catch {
    // Datos ilegibles: se guarda una copia antes de arrancar de nuevo, para no perderlos.
    try {
      if (raw) localStorage.setItem(`${KEY}:dañado`, raw);
    } catch {}
  }
  const seed = createSeed();
  write(seed);
  return seed;
}

function onStorage(event: StorageEvent) {
  if (event.key !== KEY || !event.newValue) return;
  current = read();
  listeners.forEach((notify) => notify());
}

function subscribe(listener: () => void) {
  if (listeners.size === 0) window.addEventListener('storage', onStorage);
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0) window.removeEventListener('storage', onStorage);
  };
}

const getDb = () => (current ??= read());

function update(change: (db: DB) => Partial<DB>) {
  const db = getDb();
  current = { ...db, ...change(db) };
  write(current);
  listeners.forEach((notify) => notify());
}

export const useDb = () => useSyncExternalStore(subscribe, getDb, () => EMPTY_DB);
export const useSaveFailed = () => useSyncExternalStore(subscribe, () => saveFailed, () => false);

const newId = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
const round = (n: number) => Math.round(n * 100) / 100;

function upsert<T extends { id: string }>(list: T[], item: Omit<T, 'id'>, id?: string): T[] {
  return id
    ? list.map((x) => (x.id === id ? { ...x, ...item } : x))
    : [...list, { ...item, id: newId() } as T];
}

// ───────────────────────── Pedidos ─────────────────────────

export interface OrderDraft {
  type: OrderType;
  ref: string;
  items: { product: Product; qty: number }[];
  note: string;
  payment: Payment;
  paid: boolean;
}

export const orderTotal = (order: Pick<Order, 'items'>) => order.items.reduce((sum, i) => sum + i.price * i.qty, 0);

export function createOrder(draft: OrderDraft): number {
  let number = 0;
  update((db) => {
    const now = Date.now();
    const day = dayKey(now);
    number = db.lastNumber.day === day ? db.lastNumber.value + 1 : 1;

    const needed = new Map<string, number>();
    if (draft.type === 'delivery') {
      for (const { product, qty } of draft.items)
        for (const c of product.consumes) needed.set(c.stockId, (needed.get(c.stockId) ?? 0) + c.qty * qty);
    }
    const consumed: Consumption[] = [];
    const stock = db.stock.map((item) => {
      const qty = Math.min(item.qty, needed.get(item.id) ?? 0);
      if (qty <= 0) return item;
      consumed.push({ stockId: item.id, qty });
      return { ...item, qty: round(item.qty - qty) };
    });

    const order: Order = {
      id: newId(),
      number,
      type: draft.type,
      ref: draft.ref,
      items: draft.items.map(({ product: p, qty }) => ({ productId: p.id, code: p.code, name: p.name, price: p.price, qty })),
      note: draft.note,
      payment: draft.payment,
      paidAt: draft.paid ? now : null,
      status: 'pendiente',
      createdAt: now,
      deliveredAt: null,
      consumed,
    };
    return { orders: [...db.orders, order], stock, lastNumber: { day, value: number } };
  });
  return number;
}

const patchOrder = (id: string, patch: (order: Order) => Partial<Order>) =>
  update((db) => ({ orders: db.orders.map((o) => (o.id === id ? { ...o, ...patch(o) } : o)) }));

export const setOrderStatus = (id: string, status: OrderStatus) =>
  patchOrder(id, () => ({ status, deliveredAt: status === 'entregado' ? Date.now() : null }));

/** Un pedido pagado siempre tiene un medio de pago real: si estaba "Pendiente" se asume Efectivo. */
export const setOrderPaid = (id: string, paid: boolean) =>
  patchOrder(id, (o) => ({
    paidAt: paid ? Date.now() : null,
    payment: paid && o.payment === 'Pendiente' ? 'Efectivo' : o.payment,
  }));

export const setOrderPayment = (id: string, payment: Payment) =>
  patchOrder(id, (o) => ({ payment, paidAt: payment === 'Pendiente' ? null : o.paidAt }));

/** Elimina el pedido. Si todavía no se había empezado, devuelve los descartables al stock. */
export const cancelOrder = (id: string) =>
  update((db) => {
    const order = db.orders.find((o) => o.id === id);
    const back = order?.status === 'pendiente' ? order.consumed : [];
    return {
      orders: db.orders.filter((o) => o.id !== id),
      stock: db.stock.map((s) => {
        const c = back.find((x) => x.stockId === s.id);
        return c ? { ...s, qty: round(s.qty + c.qty) } : s;
      }),
    };
  });

/** Minutos de espera a partir de los cuales un pedido sin entregar se marca en ámbar y en rojo. */
export const WAIT_WARNING = 15;
export const WAIT_LATE = 20;
export type WaitLevel = 'normal' | 'warning' | 'late';

export function waitLevel(order: Order, now: number): WaitLevel {
  const minutes = (now - order.createdAt) / 60_000;
  if (order.status === 'entregado' || minutes <= WAIT_WARNING) return 'normal';
  return minutes > WAIT_LATE ? 'late' : 'warning';
}

export function salesSummary(orders: Order[], now: number) {
  const today = dayKey(now);
  const summary = { open: 0, delayed: 0, sold: 0, collected: 0, owed: 0, owedCount: 0 };
  for (const order of orders) {
    const total = orderTotal(order);
    if (order.status !== 'entregado') summary.open += 1;
    if (waitLevel(order, now) !== 'normal') summary.delayed += 1;
    if (dayKey(order.createdAt) === today) summary.sold += total;
    if (order.paidAt === null) {
      // Las deudas no vencen a medianoche: se cuentan las de todos los días.
      summary.owed += total;
      summary.owedCount += 1;
    } else if (dayKey(order.paidAt) === today) summary.collected += total;
  }
  return summary;
}

/** Productos ordenados por unidades vendidas; los empates respetan el orden del catálogo. */
export function bestSellers(db: DB, limit: number): Product[] {
  const sold = new Map<string, number>();
  for (const order of db.orders)
    for (const item of order.items) sold.set(item.productId, (sold.get(item.productId) ?? 0) + item.qty);
  return [...db.products].sort((a, b) => (sold.get(b.id) ?? 0) - (sold.get(a.id) ?? 0)).slice(0, limit);
}

const plain = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase();

/** Busca por código o nombre. Admite cantidad adelante: "2 COR" o "2cor". */
export function searchProducts(products: Product[], input: string): { qty: number; matches: Product[] } {
  const [, amount, rest = ''] = input.trim().match(/^(\d{1,2}(?!\d))?\s*(.*)$/) ?? [];
  const query = plain(rest);
  const qty = Math.max(1, Number(amount ?? 1));
  if (!query) return { qty, matches: [] };
  const rank = (p: Product) => {
    const code = plain(p.code);
    if (code === query) return 0;
    if (code.startsWith(query)) return 1;
    if (plain(p.name).startsWith(query)) return 2;
    return plain(p.name).includes(query) ? 3 : 9;
  };
  const matches = products.filter((p) => rank(p) < 9).sort((a, b) => rank(a) - rank(b));
  return { qty, matches: matches.slice(0, 5) };
}

// ───────────────────────── Catálogo ─────────────────────────

export const saveProduct = (data: Omit<Product, 'id'>, id?: string) =>
  update((db) => ({ products: upsert(db.products, data, id) }));

export const deleteProduct = (id: string) => update((db) => ({ products: db.products.filter((p) => p.id !== id) }));

// ───────────────────────── Stock ─────────────────────────

/** Rojo al llegar al mínimo; amarillo cuando queda hasta un 50% más que el mínimo. */
export function stockLevel({ qty, min }: Pick<StockItem, 'qty' | 'min'>): StockLevel {
  if (qty <= min) return 'critical';
  return qty <= min * 1.5 ? 'low' : 'ok';
}

export const adjustStock = (id: string, delta: number) =>
  update((db) => ({ stock: db.stock.map((s) => (s.id === id ? { ...s, qty: Math.max(0, round(s.qty + delta)) } : s)) }));

export const saveStockItem = (data: Omit<StockItem, 'id'>, id?: string) =>
  update((db) => ({ stock: upsert(db.stock, data, id) }));

export const deleteStockItem = (id: string) =>
  update((db) => ({
    stock: db.stock.filter((s) => s.id !== id),
    products: db.products.map((p) => ({ ...p, consumes: p.consumes.filter((c) => c.stockId !== id) })),
  }));

// ───────────────────────── Personal ─────────────────────────

export const sumAdvances = (advances: Advance[]) => advances.reduce((sum, a) => sum + a.amount, 0);

export const saveEmployee = (data: Omit<Employee, 'id'>, id?: string) =>
  update((db) => ({ employees: upsert(db.employees, data, id) }));

export const deleteEmployee = (id: string) =>
  update((db) => ({
    employees: db.employees.filter((e) => e.id !== id),
    advances: db.advances.filter((a) => a.employeeId !== id),
  }));

export const addAdvance = (data: Omit<Advance, 'id'>) => update((db) => ({ advances: upsert(db.advances, data) }));

export const deleteAdvance = (id: string) => update((db) => ({ advances: db.advances.filter((a) => a.id !== id) }));

export const closeWeek = () =>
  update((db) => ({
    closures: [
      {
        id: newId(),
        closedAt: Date.now(),
        lines: db.employees.map((e) => ({
          employeeId: e.id,
          name: e.name,
          salary: e.weeklySalary,
          advances: db.advances.filter((a) => a.employeeId === e.id),
        })),
      },
      ...db.closures,
    ],
    advances: [],
  }));

// ───────────────────────── General ─────────────────────────

/** Borra los movimientos (pedidos, adelantos, cierres) y conserva catálogo, stock y empleados. */
export const clearActivity = () =>
  update(() => ({ orders: [], advances: [], closures: [], lastNumber: { day: '', value: 0 } }));

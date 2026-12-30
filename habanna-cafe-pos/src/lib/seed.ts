import { dayKey, mondayOf } from './format';
import type { Advance, DB, Order, OrderItem, Product, StockItem } from './store';

const HOT_CUP = [
  { stockId: 'vaso', qty: 1 },
  { stockId: 'tapa', qty: 1 },
  { stockId: 'servilleta', qty: 1 },
];
const BAG = [
  { stockId: 'bolsa', qty: 1 },
  { stockId: 'servilleta', qty: 1 },
];

const products: Product[] = [
  { id: 'cor', code: 'COR', name: 'Cortado', category: 'Café', price: 3000, consumes: HOT_CUP },
  { id: 'caf', code: 'CAF', name: 'Café Espresso', category: 'Café', price: 2800, consumes: HOT_CUP },
  { id: 'lat', code: 'LAT', name: 'Latte', category: 'Café', price: 3900, consumes: HOT_CUP },
  { id: 'tor', code: 'TOR', name: 'Tortilla', category: 'Panadería', price: 1800, consumes: BAG },
  {
    id: 'des',
    code: 'DES',
    name: 'Desayuno Completo',
    category: 'Desayuno',
    price: 8500,
    consumes: [...HOT_CUP, { stockId: 'bolsa', qty: 1 }],
  },
  { id: 'med', code: 'MED', name: 'Medialuna', category: 'Panadería', price: 1200, consumes: [{ stockId: 'servilleta', qty: 1 }] },
  { id: 'emp', code: 'EMP', name: 'Empanada', category: 'Panadería', price: 2000, consumes: [{ stockId: 'servilleta', qty: 1 }] },
  { id: 'jug', code: 'JUG', name: 'Jugo de Naranja', category: 'Bebidas', price: 3800, consumes: HOT_CUP },
  { id: 'gas', code: 'GAS', name: 'Gaseosa 500 ml', category: 'Bebidas', price: 2800, consumes: [] },
  {
    id: 'mer',
    code: 'MER',
    name: 'Combo Merienda x2',
    category: 'Combos',
    price: 11500,
    consumes: [
      { stockId: 'vaso', qty: 2 },
      { stockId: 'tapa', qty: 2 },
      { stockId: 'servilleta', qty: 4 },
      { stockId: 'bolsa', qty: 1 },
    ],
  },
];

const stock: StockItem[] = [
  { id: 'vaso', name: 'Vasos descartables', unit: 'u', qty: 14, min: 15, pack: 50 },
  { id: 'tapa', name: 'Tapas', unit: 'u', qty: 64, min: 15, pack: 50 },
  { id: 'bolsa', name: 'Bolsas delivery', unit: 'u', qty: 28, min: 20, pack: 50 },
  { id: 'servilleta', name: 'Servilletas', unit: 'u', qty: 320, min: 80, pack: 100 },
  { id: 'cafe', name: 'Café en grano', unit: 'kg', qty: 6, min: 2, pack: 5 },
  { id: 'leche', name: 'Leche', unit: 'L', qty: 22, min: 8, pack: 12 },
  { id: 'tortilla', name: 'Tortillas', unit: 'u', qty: 36, min: 12, pack: 50 },
];

export function createSeed(now = Date.now()): DB {
  const startOfDay = new Date(now).setHours(0, 0, 0, 0);
  const ago = (min: number) => Math.max(startOfDay, now - min * 60_000);
  const line = (id: string, qty: number): OrderItem => {
    const { code, name, price } = products.find((p) => p.id === id)!;
    return { productId: id, code, name, price, qty };
  };
  const base = { note: '', consumed: [], deliveredAt: null };

  const orders: Order[] = [
    { ...base, id: 'demo-1', number: 1, type: 'salon', ref: 'Mesa 4', items: [line('des', 2)], payment: 'Débito/Crédito', paidAt: ago(80), status: 'entregado', createdAt: ago(95), deliveredAt: ago(82) },
    { ...base, id: 'demo-2', number: 2, type: 'delivery', ref: 'Marta - Belgrano 1120', items: [line('lat', 2), line('med', 4)], payment: 'Pendiente', paidAt: null, status: 'entregado', createdAt: ago(60), deliveredAt: ago(41) },
    { ...base, id: 'demo-3', number: 3, type: 'delivery', ref: 'Juan - San Martín 450', items: [line('cor', 2), line('tor', 3)], note: 'Uno sin azúcar', payment: 'Transferencia', paidAt: ago(11), status: 'proceso', createdAt: ago(12) },
    { ...base, id: 'demo-4', number: 4, type: 'salon', ref: 'Mesa 2', items: [line('caf', 1), line('emp', 2)], payment: 'Pendiente', paidAt: null, status: 'pendiente', createdAt: ago(4) },
    { ...base, id: 'demo-5', number: 5, type: 'delivery', ref: 'Farmacia Central', items: [line('mer', 1), line('jug', 1)], note: 'Tocar timbre', payment: 'Efectivo', paidAt: null, status: 'pendiente', createdAt: ago(1) },
  ];

  const weekDay = (offset: number) => {
    const d = mondayOf(now);
    d.setDate(d.getDate() + offset);
    return d.getTime() > now ? dayKey(now) : dayKey(d);
  };
  const advances: Advance[] = [
    { id: 'demo-a1', employeeId: 'emp-1', amount: 20000, date: weekDay(0), note: 'Para el cole' },
    { id: 'demo-a2', employeeId: 'emp-1', amount: 15000, date: weekDay(2), note: 'Adelanto miércoles' },
  ];

  return {
    version: 1,
    products,
    stock,
    orders,
    lastNumber: { day: dayKey(now), value: orders.length },
    employees: [
      { id: 'emp-1', name: 'Lucía Fernández', weeklySalary: 180000 },
      { id: 'emp-2', name: 'Diego Romero', weeklySalary: 150000 },
    ],
    advances,
    closures: [],
  };
}

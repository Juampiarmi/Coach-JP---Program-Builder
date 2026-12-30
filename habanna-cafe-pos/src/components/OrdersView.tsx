'use client';

import { Plus } from 'lucide-react';
import { useEffect, useState } from 'react';
import { money } from '@/lib/format';
import { salesSummary, useDb, WAIT_WARNING, type Order } from '@/lib/store';
import { useNow } from '@/lib/useNow';
import { Watermark } from './brand';
import { NewOrderModal } from './NewOrderModal';
import { OrderCard } from './OrderCard';
import { Button, Empty } from './ui';

const FILTERS = [
  { id: 'activos', label: 'Activos', empty: 'No hay pedidos sin entregar.', test: (o: Order) => o.status !== 'entregado' },
  { id: 'todos', label: 'Todos', empty: 'Todavía no hay pedidos cargados.', test: () => true },
  { id: 'debe', label: 'Solo Debe', empty: 'Nadie debe nada.', test: (o: Order) => o.paidAt === null },
  { id: 'entregados', label: 'Entregados', empty: 'Todavía no se entregó ningún pedido.', test: (o: Order) => o.status === 'entregado' },
] as const;
type FilterId = (typeof FILTERS)[number]['id'];

const PAGE = 30;

export function OrdersView() {
  const { orders } = useDb();
  const now = useNow();
  const [filterId, setFilterId] = useState<FilterId>('activos');
  const [limit, setLimit] = useState(PAGE);
  const [creating, setCreating] = useState(false);
  // Recién entregados: siguen un instante en Activos para que se vea el cambio a verde.
  const [leaving, setLeaving] = useState<string[]>([]);

  const onDelivered = (id: string) => {
    setLeaving((ids) => [...ids, id]);
    setTimeout(() => setLeaving((ids) => ids.filter((x) => x !== id)), 700);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() !== 'n' || e.ctrlKey || e.metaKey || e.altKey) return;
      if ((e.target as HTMLElement).closest('input, textarea, select, dialog') || document.querySelector('dialog[open]')) return;
      e.preventDefault();
      setCreating(true);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const selectFilter = (id: FilterId) => {
    setFilterId(id);
    setLimit(PAGE);
  };

  const summary = salesSummary(orders, now);
  const filter = FILTERS.find((f) => f.id === filterId)!;
  // Activos: primero el que más espera. El resto: primero el más nuevo.
  const direction = filterId === 'activos' ? 1 : -1;
  const visible = orders
    .filter((o) => filter.test(o) || (filterId === 'activos' && leaving.includes(o.id)))
    .sort((a, b) => direction * (a.createdAt - b.createdAt));

  return (
    <>
      <Watermark />
      <h1 className="sr-only">Comandas</h1>

      <section aria-label="Resumen de hoy" className="grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
        <Stat label="Sin entregar" value={String(summary.open)} alert={summary.delayed > 0 ? 'late' : summary.open > 0 ? 'open' : undefined}
          detail={summary.delayed > 0 ? `${summary.delayed} con más de ${WAIT_WARNING} min` : undefined}
          onClick={() => selectFilter('activos')} />
        <Stat label="Vendido hoy" value={money(summary.sold)} />
        <Stat label="Cobrado hoy" value={money(summary.collected)} />
        <Stat label={`Pendiente de cobro (${summary.owedCount})`} value={money(summary.owed)} onClick={() => selectFilter('debe')} />
      </section>

      <div className="flex items-center justify-between gap-4">
        <div role="group" aria-label="Filtrar pedidos" className="-mx-4 flex gap-2 overflow-x-auto px-4 py-1 sm:mx-0 sm:px-1">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={f.id === filterId}
              onClick={() => selectFilter(f.id)}
              className={`min-h-11 rounded-lg border px-3.5 text-sm font-semibold whitespace-nowrap backdrop-blur-md transition duration-200 ${
                f.id === filterId ? 'border-gold/70 bg-gold/15 text-gold' : 'border-line bg-white/[0.03] text-slate-300 hover:border-white/25 hover:bg-white/[0.07]'
              }`}
            >
              {f.label} <span className="tabular-nums opacity-70">{orders.filter(f.test).length}</span>
            </button>
          ))}
        </div>
        <div className="fixed inset-x-4 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-10 md:static">
          <Button
            variant="gold"
            className="min-h-14 w-full px-6 text-lg whitespace-nowrap shadow-lg shadow-black/50 md:shadow-none"
            title="Atajo: tecla N"
            onClick={() => setCreating(true)}
          >
            <Plus aria-hidden className="size-6" strokeWidth={2.5} />
            Nuevo Pedido
          </Button>
        </div>
      </div>

      {visible.length === 0 ? (
        <Empty>{filter.empty}</Empty>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {visible.slice(0, limit).map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              now={now}
              leaving={filterId === 'activos' && order.status === 'entregado'}
              onDelivered={onDelivered}
            />
          ))}
        </ul>
      )}
      {visible.length > limit && (
        <Button className="w-full" onClick={() => setLimit(limit + PAGE)}>
          Ver más ({visible.length - limit})
        </Button>
      )}

      {creating && <NewOrderModal onClose={() => setCreating(false)} />}
    </>
  );
}

const ALERTS = {
  open: 'border-warn/40 shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_0_20px_rgb(255_159_67/0.1)]',
  late: 'border-stop/80 shadow-[inset_0_1px_0_rgb(255_255_255/0.06),0_0_28px_rgb(255_107_107/0.28)]',
};

function Stat({
  label,
  value,
  detail,
  alert,
  onClick,
}: {
  label: string;
  value: string;
  detail?: string;
  alert?: keyof typeof ALERTS;
  onClick?: () => void;
}) {
  const Tag = onClick ? 'button' : 'div';
  const accent = alert === 'late' ? 'text-stop' : 'text-warn';
  return (
    <Tag
      onClick={onClick}
      className={`glass flex flex-col rounded-xl px-4 py-3 text-left backdrop-blur-md transition duration-300 sm:px-5 ${alert ? ALERTS[alert] : ''} ${onClick ? 'hover:bg-white/[0.04] active:scale-[0.98]' : ''}`}
    >
      <span className="text-xs text-slate-300 sm:text-sm">{label}</span>
      <span className={`mt-auto font-display text-2xl font-bold tabular-nums sm:text-3xl ${alert ? accent : 'text-white'}`}>{value}</span>
      {detail && <span className={`text-xs font-semibold sm:text-sm ${accent}`}>{detail}</span>}
    </Tag>
  );
}

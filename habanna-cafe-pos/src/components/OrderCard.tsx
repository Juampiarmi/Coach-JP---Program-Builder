'use client';

import { ArrowRight, Bike, Check, Clock, Store, Trash2, Undo2 } from 'lucide-react';
import { useState } from 'react';
import { clock, dayKey, elapsed, money, shortDate } from '@/lib/format';
import {
  cancelOrder,
  orderTotal,
  PAYMENTS,
  setOrderPaid,
  setOrderPayment,
  setOrderStatus,
  type Order,
  type OrderStatus,
  type Payment,
} from '@/lib/store';
import { showToast } from '@/lib/toast';
import { ConfirmModal, IconButton } from './ui';

const STATUS: Record<
  OrderStatus,
  { label: string; band: string; border: string; previous?: OrderStatus; next?: { status: OrderStatus; label: string; tone: string } }
> = {
  pendiente: {
    label: 'Pendiente',
    band: 'bg-stop',
    border: 'border-stop',
    next: { status: 'proceso', label: 'Empezar', tone: 'bg-wait' },
  },
  proceso: {
    label: 'En proceso',
    band: 'bg-wait',
    border: 'border-wait',
    previous: 'pendiente',
    next: { status: 'entregado', label: 'Entregar', tone: 'bg-go' },
  },
  entregado: { label: 'Entregado', band: 'bg-go', border: 'border-go/50', previous: 'proceso' },
};

export function OrderCard({ order, now }: { order: Order; now: number }) {
  const [cancelling, setCancelling] = useState(false);
  const { label, band, border, previous, next } = STATUS[order.status];
  const paid = order.paidAt !== null;
  const TypeIcon = order.type === 'delivery' ? Bike : Store;
  const isToday = dayKey(order.createdAt) === dayKey(now);

  const advance = () => {
    if (!next) return;
    setOrderStatus(order.id, next.status);
    if (next.status === 'entregado')
      showToast(`Pedido #${order.number} entregado${paid ? '' : ' · debe'}`, () => setOrderStatus(order.id, 'proceso'));
  };

  return (
    <li className={`flex flex-col overflow-hidden rounded-xl border-2 bg-surface ${border}`}>
      <div className={`flex items-center gap-2 px-4 py-2 text-ink ${band}`}>
        <span className="font-display text-lg font-bold">#{order.number}</span>
        <span className="font-display text-lg font-bold">{label}</span>
        <span className="ml-auto flex items-center gap-1 text-sm font-semibold tabular-nums">
          <Clock aria-hidden className="size-4" />
          {order.status === 'entregado'
            ? `${isToday ? '' : `${shortDate(order.createdAt)} `}${clock(order.deliveredAt ?? order.createdAt)}`
            : elapsed(order.createdAt, now)}
        </span>
      </div>

      <div className="flex flex-1 flex-col gap-3 p-4">
        <div className="flex items-start gap-2">
          <TypeIcon aria-label={order.type === 'delivery' ? 'Delivery' : 'Salón'} className="mt-1 size-5 shrink-0 text-gold" />
          <h2 className="min-w-0 flex-1 text-lg font-semibold break-words text-white">{order.ref}</h2>
          <button
            type="button"
            title={paid ? 'Marcar como Debe' : 'Marcar como Pagado'}
            onClick={() => setOrderPaid(order.id, !paid)}
            className={`flex min-h-11 shrink-0 items-center gap-1 rounded-lg border-2 px-3 font-bold transition active:scale-95 ${
              paid ? 'border-line text-slate-200 hover:border-slate-500' : 'border-white bg-white text-ink'
            }`}
          >
            {paid ? 'Pagado' : 'Debe'}
            {paid && <Check aria-hidden className="size-5" strokeWidth={3} />}
          </button>
        </div>

        <ul className="space-y-1 text-base text-slate-100">
          {order.items.map((item) => (
            <li key={item.productId} className="flex gap-2">
              <span className="w-7 shrink-0 font-display font-bold text-gold tabular-nums">{item.qty}×</span>
              {item.name}
            </li>
          ))}
        </ul>
        {order.note && <p className="rounded-lg bg-raised px-3 py-2 text-sm break-words text-white">{order.note}</p>}

        <div className="mt-auto flex items-center justify-between gap-3 pt-1">
          <select
            aria-label="Medio de pago"
            value={order.payment}
            onChange={(e) => setOrderPayment(order.id, e.target.value as Payment)}
            className="-ml-1 min-h-11 rounded bg-surface pr-1 text-base text-slate-300 hover:text-white"
          >
            {PAYMENTS.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
          <span className="font-display text-2xl font-bold text-white tabular-nums">{money(orderTotal(order))}</span>
        </div>

        <div className="flex items-center gap-1">
          {next && (
            <button
              type="button"
              onClick={advance}
              className={`flex min-h-14 flex-1 items-center justify-center gap-2 rounded-lg text-lg font-bold text-ink transition hover:brightness-110 active:scale-[0.98] ${next.tone}`}
            >
              {next.label}
              <ArrowRight aria-hidden className="size-5" strokeWidth={2.5} />
            </button>
          )}
          {previous && (
            <IconButton
              label={`Volver a ${STATUS[previous].label}`}
              className={next ? '' : 'mr-auto'}
              onClick={() => setOrderStatus(order.id, previous)}
            >
              <Undo2 />
            </IconButton>
          )}
          <IconButton label="Eliminar pedido" onClick={() => setCancelling(true)}>
            <Trash2 />
          </IconButton>
        </div>
      </div>

      {cancelling && (
        <ConfirmModal
          title={`Eliminar pedido #${order.number}`}
          confirmLabel="Eliminar pedido"
          onClose={() => setCancelling(false)}
          onConfirm={() => {
            cancelOrder(order.id);
            showToast(`Pedido #${order.number} eliminado`);
          }}
        >
          <p>
            {order.ref}, {money(orderTotal(order))}. Deja de contar en las ventas y no se puede recuperar.
          </p>
          {order.consumed.length > 0 && (
            <p>
              {order.status === 'pendiente'
                ? 'Los descartables que se descontaron vuelven al stock.'
                : 'Los descartables no vuelven al stock porque el pedido ya se empezó.'}
            </p>
          )}
        </ConfirmModal>
      )}
    </li>
  );
}

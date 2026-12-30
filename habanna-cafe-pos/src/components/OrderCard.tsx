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
  waitLevel,
  type Payment,
} from '@/lib/store';
import { showToast } from '@/lib/toast';
import { whatsappLink } from '@/lib/whatsapp';
import { WhatsAppIcon } from './brand';
import { ConfirmModal, IconButton } from './ui';

const STATUS: Record<
  OrderStatus,
  { label: string; band: string; dot: string; border: string; previous?: OrderStatus; next?: { status: OrderStatus; label: string; tone: string } }
> = {
  pendiente: {
    label: 'Pendiente',
    band: 'from-stop/40 to-stop/15 text-[#ffb3b3]',
    dot: 'bg-stop shadow-[0_0_10px_var(--color-stop)]',
    border: 'border-stop/75 shadow-[0_0_22px_rgb(255_107_107/0.16)]',
    next: { status: 'proceso', label: 'Empezar', tone: 'bg-wait' },
  },
  proceso: {
    label: 'En proceso',
    band: 'from-wait/35 to-wait/12 text-wait',
    dot: 'bg-wait shadow-[0_0_10px_var(--color-wait)]',
    border: 'border-wait/75 shadow-[0_0_22px_rgb(255_212_59/0.14)]',
    previous: 'pendiente',
    next: { status: 'entregado', label: 'Entregar', tone: 'bg-go' },
  },
  entregado: {
    label: 'Entregado',
    band: 'from-go/30 to-go/10 text-go',
    dot: 'bg-go shadow-[0_0_10px_var(--color-go)]',
    border: 'border-go/50 shadow-[0_0_22px_rgb(74_222_128/0.1)]',
    previous: 'proceso',
  },
};

const CLOCK = {
  normal: 'bg-black/25 text-white',
  warning: 'bg-warn text-ink',
  late: 'animate-late bg-[#ff4d4d] text-ink',
};

export function OrderCard({
  order,
  now,
  leaving,
  onDelivered,
}: {
  order: Order;
  now: number;
  leaving: boolean;
  onDelivered: (id: string) => void;
}) {
  const [cancelling, setCancelling] = useState(false);
  const { label, band, dot, border, previous, next } = STATUS[order.status];
  const paid = order.paidAt !== null;
  const TypeIcon = order.type === 'delivery' ? Bike : Store;
  const isToday = dayKey(order.createdAt) === dayKey(now);

  const advance = () => {
    if (!next) return;
    setOrderStatus(order.id, next.status);
    if (next.status === 'entregado') {
      onDelivered(order.id);
      showToast(`Pedido #${order.number} entregado${paid ? '' : ' · debe'}`, () => setOrderStatus(order.id, 'proceso'));
    }
  };

  return (
    <li className={`flex flex-col overflow-hidden rounded-xl border bg-[#0f1318]/75 transition-[border-color,box-shadow] duration-300 ${border} ${leaving ? 'pointer-events-none animate-deliver' : ''}`}>
      <div className={`flex items-center gap-2 border-b border-line bg-linear-to-r py-2 pr-2.5 pl-4 transition-colors duration-300 ${band}`}>
        <span aria-hidden className={`size-3 rounded-full transition-colors duration-300 ${dot}`} />
        <span className="font-display text-lg font-bold text-white">#{order.number}</span>
        <span className="font-display text-lg font-bold">{label}</span>
        <span
          className={`ml-auto flex items-center gap-1 rounded-full px-2.5 py-1 text-sm font-bold tabular-nums transition-colors duration-300 ${CLOCK[waitLevel(order, now)]}`}
        >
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
            className={`flex min-h-11 shrink-0 items-center gap-1 rounded-lg border-2 px-3 font-bold transition duration-150 active:scale-95 ${
              paid ? 'border-line bg-white/[0.03] text-slate-200 hover:border-white/25' : 'border-cream bg-cream text-ink'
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
            className="-ml-1 min-h-11 rounded bg-transparent pr-1 text-base text-slate-300 hover:text-white"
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
              className={`flex min-h-14 flex-1 items-center justify-center gap-1.5 rounded-lg text-base font-bold min-[360px]:gap-2 min-[360px]:text-lg text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_4px_14px_rgb(0_0_0/0.35)] transition duration-200 hover:brightness-110 active:scale-[0.98] ${next.tone}`}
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
          {order.type === 'delivery' && (
            <a
              href={whatsappLink(order)}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Enviar resumen por WhatsApp"
              title="Enviar resumen por WhatsApp"
              className="inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-slate-400 transition duration-150 hover:bg-white/[0.08] hover:text-[#25d366] active:scale-90 [&_svg]:size-5"
            >
              <WhatsAppIcon />
            </a>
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

'use client';

import { Bike, Minus, Plus, Store } from 'lucide-react';
import { useRef, useState } from 'react';
import { money } from '@/lib/format';
import { bestSellers, createOrder, PAYMENTS, searchProducts, useDb, type OrderType, type Payment, type Product } from '@/lib/store';
import { showToast } from '@/lib/toast';
import { Button, ConfirmModal, Field, IconButton, Modal } from './ui';

const TYPES: { id: OrderType; label: string; Icon: typeof Bike }[] = [
  { id: 'delivery', label: 'Delivery', Icon: Bike },
  { id: 'salon', label: 'Salón', Icon: Store },
];

export function NewOrderModal({ onClose }: { onClose: () => void }) {
  const db = useDb();
  const [quick] = useState(() => bestSellers(db, 8));
  const [type, setType] = useState<OrderType>('delivery');
  const [ref, setRef] = useState('');
  const [query, setQuery] = useState('');
  const [items, setItems] = useState<{ product: Product; qty: number }[]>([]);
  const [note, setNote] = useState('');
  const [payment, setPayment] = useState<Payment>('Pendiente');
  const [paid, setPaid] = useState(false);
  const [errors, setErrors] = useState<{ ref?: string; items?: string }>({});
  const [discarding, setDiscarding] = useState(false);
  const refInput = useRef<HTMLInputElement>(null);
  const codeInput = useRef<HTMLInputElement>(null);

  const search = searchProducts(db.products, query);
  const total = items.reduce((sum, i) => sum + i.product.price * i.qty, 0);

  const changeQty = (product: Product, delta: number) => {
    setErrors((e) => ({ ...e, items: undefined }));
    setItems((list) =>
      list.some((i) => i.product.id === product.id)
        ? list.map((i) => (i.product.id === product.id ? { ...i, qty: i.qty + delta } : i)).filter((i) => i.qty > 0)
        : [...list, { product, qty: delta }],
    );
  };

  const addFromSearch = (product: Product) => {
    changeQty(product, search.qty);
    setQuery('');
    codeInput.current?.focus();
  };

  const submit = () => {
    const name = ref.trim();
    const next = {
      ref: type === 'delivery' && !name ? 'Escribí el nombre o la dirección para saber a quién va.' : undefined,
      items: items.length === 0 ? 'Agregá al menos un producto.' : undefined,
    };
    setErrors(next);
    if (next.ref) return refInput.current?.focus();
    if (next.items) return codeInput.current?.focus();

    const number = createOrder({
      type,
      ref: type === 'salon' ? (/^\d+$/.test(name) ? `Mesa ${name}` : name || 'Salón') : name,
      items,
      note: note.trim(),
      payment,
      paid,
    });
    showToast(`Pedido #${number} cargado`);
    onClose();
  };

  const requestClose = () => (items.length > 0 || note.trim() ? setDiscarding(true) : onClose());

  return (
    <>
      <Modal
        wide
        title="Nuevo pedido"
        onClose={requestClose}
        onSubmit={submit}
        footer={
          <>
            <p className="mr-auto">
              <span className="block text-xs text-slate-400">Total</span>
              <span className="font-display text-2xl font-bold text-white tabular-nums sm:text-3xl">{money(total)}</span>
            </p>
            <Button variant="gold" type="submit" className="min-h-14 px-6 text-lg">
              Confirmar pedido
            </Button>
          </>
        }
      >
        <div className="grid gap-6 lg:grid-cols-[1.25fr_1fr]">
          <div className="space-y-5">
            <div role="group" aria-label="Tipo de pedido" className="grid grid-cols-2 gap-2">
              {TYPES.map(({ id, label, Icon }) => (
                <Choice key={id} active={type === id} onClick={() => setType(id)}>
                  <Icon aria-hidden className="size-5" />
                  {label}
                </Choice>
              ))}
            </div>

            <Field label={type === 'delivery' ? 'Cliente / Dirección' : 'Mesa o referencia (opcional)'} error={errors.ref}>
              <input
                ref={refInput}
                data-autofocus
                className="field"
                autoComplete="off"
                enterKeyHint="next"
                placeholder={type === 'delivery' ? 'Juan - San Martín 450' : 'Mesa 2'}
                value={ref}
                onChange={(e) => {
                  setRef(e.target.value);
                  setErrors((x) => ({ ...x, ref: undefined }));
                }}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter' || e.ctrlKey) return;
                  e.preventDefault();
                  codeInput.current?.focus();
                }}
              />
            </Field>

            <div>
              <Field label="Código o nombre del producto" error={errors.items}>
                <input
                  ref={codeInput}
                  className="field font-display text-xl! font-bold uppercase placeholder:font-medium placeholder:normal-case"
                  autoComplete="off"
                  autoCorrect="off"
                  spellCheck={false}
                  enterKeyHint="done"
                  placeholder="COR, o 2 COR"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key !== 'Enter' || e.ctrlKey) return;
                    // Enter agrega el primer resultado; nunca confirma el pedido por accidente.
                    e.preventDefault();
                    if (search.matches[0]) addFromSearch(search.matches[0]);
                  }}
                />
              </Field>
              {query.trim() !== '' && (
                <ul className="mt-2 overflow-hidden rounded-lg border border-line">
                  {search.matches.map((p, index) => (
                    <li key={p.id}>
                      <button
                        type="button"
                        onClick={() => addFromSearch(p)}
                        className={`flex min-h-12 w-full items-center gap-3 px-3 text-left hover:bg-raised ${index === 0 ? 'bg-raised' : ''}`}
                      >
                        <span className="w-12 font-display font-bold text-gold">{p.code}</span>
                        <span className="flex-1 text-white">
                          {search.qty > 1 && `${search.qty}× `}
                          {p.name}
                        </span>
                        <span className="text-slate-400 tabular-nums">{money(p.price)}</span>
                      </button>
                    </li>
                  ))}
                  {search.matches.length === 0 && <li className="px-3 py-3 text-slate-400">Ningún producto coincide.</li>}
                </ul>
              )}
            </div>

            <div>
              <p className="mb-1.5 text-sm font-medium text-slate-300">Más vendidos</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {quick.map((p) => {
                  const qty = items.find((i) => i.product.id === p.id)?.qty;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => changeQty(p, 1)}
                      className={`relative min-h-20 rounded-lg border bg-raised px-3 py-2 text-left transition duration-150 active:scale-95 ${qty ? 'border-gold' : 'border-line hover:border-white/25 hover:bg-white/[0.09]'}`}
                    >
                      <span className="block font-display text-xl leading-tight font-bold text-gold">{p.code}</span>
                      <span className="block text-sm leading-tight text-white">{p.name}</span>
                      <span className="text-xs text-slate-400 tabular-nums">{money(p.price)}</span>
                      {qty && (
                        <span className="absolute top-2 right-2 min-w-6 rounded-full bg-gold px-1.5 text-center text-sm leading-6 font-bold text-ink">
                          {qty}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="space-y-5">
            <div>
              <p className="mb-1.5 text-sm font-medium text-slate-300">Pedido</p>
              {items.length === 0 ? (
                <p className="rounded-lg border border-dashed border-line px-4 py-6 text-center text-sm text-slate-400">
                  Escribí un código o tocá un producto.
                </p>
              ) : (
                <ul className="divide-y divide-line rounded-lg border border-line">
                  {items.map(({ product, qty }) => (
                    <li key={product.id} className="flex items-center gap-1 py-1 pr-1 pl-3">
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-white">{product.name}</span>
                        <span className="text-sm text-slate-400 tabular-nums">{money(product.price * qty)}</span>
                      </span>
                      <IconButton label={`Quitar uno de ${product.name}`} onClick={() => changeQty(product, -1)}>
                        <Minus />
                      </IconButton>
                      <span className="w-7 text-center font-display text-xl font-bold text-white tabular-nums">{qty}</span>
                      <IconButton label={`Sumar uno de ${product.name}`} onClick={() => changeQty(product, 1)}>
                        <Plus />
                      </IconButton>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div>
              <p className="mb-1.5 text-sm font-medium text-slate-300">Medio de pago</p>
              <div role="group" aria-label="Medio de pago" className="grid grid-cols-2 gap-2">
                {PAYMENTS.map((p) => (
                  <Choice
                    key={p}
                    active={payment === p}
                    onClick={() => {
                      setPayment(p);
                      if (p === 'Pendiente') setPaid(false);
                    }}
                  >
                    {p}
                  </Choice>
                ))}
              </div>
              <label className="mt-2 flex min-h-14 cursor-pointer items-center gap-3 rounded-lg border border-line px-4 font-semibold text-white has-checked:border-gold has-checked:bg-gold/10">
                <input
                  type="checkbox"
                  className="size-6 accent-gold"
                  checked={paid}
                  onChange={(e) => {
                    setPaid(e.target.checked);
                    if (e.target.checked && payment === 'Pendiente') setPayment('Efectivo');
                  }}
                />
                ¿Ya está pagado?
              </label>
            </div>

            <Field label="Nota (opcional)">
              <input className="field" autoComplete="off" placeholder="Sin azúcar, tocar timbre…" value={note} onChange={(e) => setNote(e.target.value)} />
            </Field>
          </div>
        </div>
      </Modal>

      {discarding && (
        <ConfirmModal
          title="¿Descartar el pedido?"
          confirmLabel="Descartar"
          cancelLabel="Seguir cargando"
          onClose={() => setDiscarding(false)}
          onConfirm={onClose}
        >
          <p>Todavía no lo confirmaste. Si salís ahora, se pierde lo que cargaste.</p>
        </ConfirmModal>
      )}
    </>
  );
}

function Choice({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={`flex min-h-12 items-center justify-center gap-2 rounded-lg border px-2 font-semibold transition duration-150 active:scale-[0.98] ${
        active ? 'border-gold/70 bg-gold/15 text-gold' : 'border-line bg-white/[0.03] text-slate-300 hover:border-white/25 hover:bg-white/[0.07]'
      }`}
    >
      {children}
    </button>
  );
}

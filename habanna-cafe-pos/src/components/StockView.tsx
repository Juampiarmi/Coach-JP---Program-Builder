'use client';

import { Minus, Pencil, Plus, Trash2, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import { quantity } from '@/lib/format';
import { adjustStock, deleteStockItem, saveStockItem, stockLevel, useDb, type StockItem, type StockLevel } from '@/lib/store';
import { showToast } from '@/lib/toast';
import { Button, ConfirmModal, Empty, Field, IconButton, Modal, PageHeader, QuantityInput } from './ui';

const LEVELS: Record<StockLevel, { label: string; badge: string; border: string }> = {
  critical: { label: 'REPONER YA', badge: 'bg-stop text-ink', border: 'border-stop/75' },
  low: { label: 'Por acabarse', badge: 'bg-wait text-ink', border: 'border-wait/75' },
  ok: { label: 'OK', badge: 'bg-go text-ink', border: 'border-line' },
};

export function StockView() {
  const { stock } = useDb();
  const [editing, setEditing] = useState<StockItem | 'new' | null>(null);
  const [buying, setBuying] = useState<StockItem | null>(null);
  const [deleting, setDeleting] = useState<StockItem | null>(null);

  const critical = stock.filter((s) => stockLevel(s) === 'critical');
  const low = stock.filter((s) => stockLevel(s) === 'low');
  const names = (list: StockItem[]) => list.map((s) => `${s.name} (${quantity(s.qty)} ${s.unit})`).join(', ');

  return (
    <>
      {critical.length + low.length > 0 && (
        <div
          role="status"
          className={`flex items-start gap-3 rounded-xl px-4 py-3 text-ink ${critical.length > 0 ? 'bg-stop' : 'bg-wait'}`}
        >
          <TriangleAlert aria-hidden className="mt-0.5 size-6 shrink-0" />
          <div>
            {critical.length > 0 && (
              <p>
                <strong>Reponer ya:</strong> {names(critical)}
              </p>
            )}
            {low.length > 0 && (
              <p>
                <strong>Por acabarse:</strong> {names(low)}
              </p>
            )}
          </div>
        </div>
      )}

      <PageHeader title="Stock y descartables" hint="Los pedidos de Delivery descuentan los descartables solos.">
        <Button variant="gold" onClick={() => setEditing('new')}>
          <Plus aria-hidden className="size-5" />
          Agregar insumo
        </Button>
      </PageHeader>

      {stock.length === 0 && <Empty>No hay insumos cargados. Agregá el primero.</Empty>}

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stock.map((s) => {
          const level = LEVELS[stockLevel(s)];
          return (
            <li key={s.id} className={`flex flex-col gap-3 glass rounded-xl p-4 transition-colors duration-300 ${level.border}`}>
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-lg font-semibold text-white">{s.name}</h2>
                <span className={`shrink-0 rounded px-2 py-0.5 text-sm font-bold ${level.badge}`}>{level.label}</span>
              </div>
              <div className="flex items-end justify-between">
                <p>
                  <span className="font-display text-4xl font-bold text-white tabular-nums">{quantity(s.qty)}</span>{' '}
                  <span className="text-slate-400">{s.unit}</span>
                  <span className="block text-sm text-slate-400">
                    Avisar en {quantity(s.min)} {s.unit}
                  </span>
                </p>
                <span className="-mr-2 -mb-1 flex">
                  <IconButton label={`Editar ${s.name}`} onClick={() => setEditing(s)}>
                    <Pencil />
                  </IconButton>
                  <IconButton label={`Eliminar ${s.name}`} onClick={() => setDeleting(s)}>
                    <Trash2 />
                  </IconButton>
                </span>
              </div>
              <div className="grid grid-cols-[1fr_1fr_1fr_1.5fr] gap-2">
                <Button className="px-0!" aria-label={`Restar 1 a ${s.name}`} disabled={s.qty === 0} onClick={() => adjustStock(s.id, -1)}>
                  <Minus aria-hidden className="size-4" />1
                </Button>
                <Button className="px-0!" aria-label={`Sumar 1 a ${s.name}`} onClick={() => adjustStock(s.id, 1)}>
                  <Plus aria-hidden className="size-4" />1
                </Button>
                <Button className="px-0!" aria-label={`Sumar ${s.pack} a ${s.name}`} onClick={() => adjustStock(s.id, s.pack)}>
                  <Plus aria-hidden className="size-4" />
                  {quantity(s.pack)}
                </Button>
                <Button className="px-0!" aria-label={`Cargar compra de ${s.name}`} onClick={() => setBuying(s)}>
                  Compra
                </Button>
              </div>
            </li>
          );
        })}
      </ul>

      {editing && <StockModal item={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      {buying && <PurchaseModal item={buying} onClose={() => setBuying(null)} />}
      {deleting && (
        <ConfirmModal
          title={`Eliminar ${deleting.name}`}
          confirmLabel="Eliminar insumo"
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            deleteStockItem(deleting.id);
            showToast(`${deleting.name} eliminado`);
          }}
        >
          <p>Se borra del stock y los productos que lo usan dejan de descontarlo.</p>
        </ConfirmModal>
      )}
    </>
  );
}

function PurchaseModal({ item, onClose }: { item: StockItem; onClose: () => void }) {
  const [amount, setAmount] = useState<number | null>(null);
  const [error, setError] = useState<string>();

  const submit = () => {
    if (!amount) return setError('Poné cuánto compraste.');
    adjustStock(item.id, amount);
    showToast(`+${quantity(amount)} ${item.unit} de ${item.name}`);
    onClose();
  };

  return (
    <Modal
      title={`Compra de ${item.name}`}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="gold" type="submit">
            Sumar al stock
          </Button>
        </>
      }
    >
      <Field label={`Cantidad comprada (${item.unit})`} error={error}>
        <QuantityInput data-autofocus value={amount} onChange={setAmount} />
      </Field>
    </Modal>
  );
}

function StockModal({ item, onClose }: { item: StockItem | null; onClose: () => void }) {
  const [name, setName] = useState(item?.name ?? '');
  const [unit, setUnit] = useState(item?.unit ?? 'u');
  const [qty, setQty] = useState<number | null>(item?.qty ?? null);
  const [min, setMin] = useState<number | null>(item?.min ?? 15);
  const [pack, setPack] = useState<number | null>(item?.pack ?? 50);
  const [showErrors, setShowErrors] = useState(false);

  const submit = () => {
    setShowErrors(true);
    if (!name.trim() || qty === null || min === null || !pack) return;
    saveStockItem({ name: name.trim(), unit: unit.trim() || 'u', qty, min, pack }, item?.id);
    showToast(`${name.trim()} guardado`);
    onClose();
  };
  const need = (invalid: boolean, text: string) => (showErrors && invalid ? text : undefined);

  return (
    <Modal
      title={item ? 'Editar insumo' : 'Nuevo insumo'}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="gold" type="submit">
            Guardar insumo
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-x-3 gap-y-4">
        <div className="col-span-2">
          <Field label="Nombre" error={need(!name.trim(), 'Escribí el nombre.')}>
            <input data-autofocus className="field" autoComplete="off" placeholder="Vasos descartables" value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
        </div>
        <Field label="Stock actual" error={need(qty === null, 'Poné un número.')}>
          <QuantityInput value={qty} onChange={setQty} />
        </Field>
        <Field label="Unidad (u, kg, L)">
          <input className="field" autoComplete="off" maxLength={8} value={unit} onChange={(e) => setUnit(e.target.value)} />
        </Field>
        <Field label="Avisar cuando queden" error={need(min === null, 'Poné un número.')}>
          <QuantityInput value={min} onChange={setMin} />
        </Field>
        <Field label="Compra habitual" error={need(!pack, 'Tiene que ser mayor a cero.')}>
          <QuantityInput value={pack} onChange={setPack} />
        </Field>
      </div>
    </Modal>
  );
}

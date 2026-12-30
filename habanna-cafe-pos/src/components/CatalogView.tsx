'use client';

import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { money, quantity } from '@/lib/format';
import { CATEGORIES, deleteProduct, saveProduct, useDb, type Category, type Product } from '@/lib/store';
import { showToast } from '@/lib/toast';
import { Button, ConfirmModal, Empty, Field, IconButton, Modal, MoneyInput, PageHeader } from './ui';

export function CatalogView() {
  const { products, stock } = useDb();
  const [editing, setEditing] = useState<Product | 'new' | null>(null);
  const [deleting, setDeleting] = useState<Product | null>(null);

  const consumption = (p: Product) =>
    p.consumes
      .map((c) => ({ ...c, name: stock.find((s) => s.id === c.stockId)?.name }))
      .filter((c) => c.name)
      .map((c) => `${c.name} ×${quantity(c.qty)}`)
      .join(', ');

  return (
    <>
      <PageHeader title="Catálogo" hint="El código es lo que escribís al cargar un pedido.">
        <Button variant="gold" onClick={() => setEditing('new')}>
          <Plus aria-hidden className="size-5" />
          Agregar producto
        </Button>
      </PageHeader>

      {products.length === 0 && <Empty>El catálogo está vacío. Agregá el primer producto.</Empty>}

      {CATEGORIES.map((category) => {
        const list = products.filter((p) => p.category === category);
        if (list.length === 0) return null;
        return (
          <section key={category}>
            <h2 className="mb-2 font-display text-lg font-semibold text-gold">{category}</h2>
            <ul className="divide-y divide-line rounded-xl border border-line bg-surface">
              {list.map((p) => (
                <li key={p.id} className="flex items-center gap-3 py-2 pr-2 pl-4">
                  <span className="w-14 shrink-0 font-display text-xl font-bold text-gold">{p.code}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-medium text-white">{p.name}</span>
                    <span className="block text-slate-300 tabular-nums sm:hidden">{money(p.price)}</span>
                    {consumption(p) && <span className="hidden text-sm text-slate-400 sm:block">Delivery usa: {consumption(p)}</span>}
                  </span>
                  <span className="hidden font-display text-lg font-bold text-white tabular-nums sm:block">{money(p.price)}</span>
                  <span className="flex">
                    <IconButton label={`Editar ${p.name}`} onClick={() => setEditing(p)}>
                      <Pencil />
                    </IconButton>
                    <IconButton label={`Eliminar ${p.name}`} onClick={() => setDeleting(p)}>
                      <Trash2 />
                    </IconButton>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}

      {editing && <ProductModal product={editing === 'new' ? null : editing} onClose={() => setEditing(null)} />}
      {deleting && (
        <ConfirmModal
          title={`Eliminar ${deleting.name}`}
          confirmLabel="Eliminar producto"
          onClose={() => setDeleting(null)}
          onConfirm={() => {
            deleteProduct(deleting.id);
            showToast(`${deleting.name} eliminado`);
          }}
        >
          <p>Ya no vas a poder cargarlo en pedidos nuevos. Los pedidos anteriores no cambian.</p>
        </ConfirmModal>
      )}
    </>
  );
}

function ProductModal({ product, onClose }: { product: Product | null; onClose: () => void }) {
  const { products, stock } = useDb();
  const [code, setCode] = useState(product?.code ?? '');
  const [name, setName] = useState(product?.name ?? '');
  const [category, setCategory] = useState<Category>(product?.category ?? 'Café');
  const [price, setPrice] = useState<number | null>(product?.price ?? null);
  const [consumes, setConsumes] = useState<Record<string, number>>(() =>
    Object.fromEntries((product?.consumes ?? []).map((c) => [c.stockId, c.qty])),
  );
  const [showErrors, setShowErrors] = useState(false);

  const clash = products.find((p) => p.code === code && p.id !== product?.id);
  const errors = {
    code: !/^[A-ZÑ]{3,4}$/.test(code) ? 'Usá 3 o 4 letras.' : clash ? `Ese código ya es de ${clash.name}.` : undefined,
    name: name.trim() ? undefined : 'Escribí el nombre.',
    price: price ? undefined : 'Poné un precio mayor a cero.',
  };

  const submit = () => {
    setShowErrors(true);
    if (errors.code || errors.name || errors.price || !price) return;
    saveProduct(
      {
        code,
        name: name.trim(),
        category,
        price,
        consumes: Object.entries(consumes)
          .filter(([, qty]) => qty > 0)
          .map(([stockId, qty]) => ({ stockId, qty })),
      },
      product?.id,
    );
    showToast(`${name.trim()} guardado`);
    onClose();
  };

  return (
    <Modal
      title={product ? 'Editar producto' : 'Nuevo producto'}
      onClose={onClose}
      onSubmit={submit}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancelar
          </Button>
          <Button variant="gold" type="submit">
            Guardar producto
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-3">
          <Field label="Código" error={showErrors ? errors.code : undefined}>
            <input
              data-autofocus={product ? undefined : true}
              className="field font-display text-xl! font-bold"
              autoComplete="off"
              autoCapitalize="characters"
              placeholder="COR"
              value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-ZÑ]/g, '').slice(0, 4))}
            />
          </Field>
          <Field label="Precio" error={showErrors ? errors.price : undefined}>
            <MoneyInput data-autofocus={product ? true : undefined} value={price} onChange={setPrice} />
          </Field>
        </div>
        <Field label="Nombre" error={showErrors ? errors.name : undefined}>
          <input className="field" autoComplete="off" placeholder="Cortado" value={name} onChange={(e) => setName(e.target.value)} />
        </Field>
        <Field label="Categoría">
          <select className="field" value={category} onChange={(e) => setCategory(e.target.value as Category)}>
            {CATEGORIES.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </Field>
        <fieldset>
          <legend className="text-sm font-medium text-slate-300">Descartables por unidad (opcional)</legend>
          <p className="mb-2 text-sm text-slate-400">Se descuentan del stock al confirmar un Delivery.</p>
          <ul className="divide-y divide-line rounded-lg border border-line">
            {stock.map((s) => (
              <li key={s.id} className="flex items-center justify-between py-1 pr-1 pl-3">
                <label htmlFor={`use-${s.id}`} className={consumes[s.id] ? 'text-white' : 'text-slate-400'}>
                  {s.name}
                </label>
                <select
                  id={`use-${s.id}`}
                  className="min-h-11 rounded bg-surface px-2 text-base text-white"
                  value={consumes[s.id] ?? 0}
                  onChange={(e) => setConsumes({ ...consumes, [s.id]: Number(e.target.value) })}
                >
                  {Array.from({ length: 11 }, (_, n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </li>
            ))}
          </ul>
        </fieldset>
      </div>
    </Modal>
  );
}

'use client';

import { X } from 'lucide-react';
import { useEffect, useRef, useState, type ComponentProps, type ReactNode } from 'react';
import { parseQuantity } from '@/lib/format';

const VARIANTS = {
  gold: 'bg-gold text-ink shadow-[inset_0_1px_0_rgb(255_255_255/0.4),0_4px_18px_rgb(229_195_120/0.18)] hover:brightness-110',
  outline: 'border border-line bg-raised text-white hover:border-white/25 hover:bg-white/[0.09]',
  ghost: 'text-slate-300 hover:bg-raised hover:text-white',
  danger: 'bg-stop text-ink hover:brightness-110',
};

export function Button({
  variant = 'outline',
  className = '',
  type = 'button',
  ...props
}: ComponentProps<'button'> & { variant?: keyof typeof VARIANTS }) {
  return (
    <button
      type={type}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 font-semibold transition duration-150 active:scale-[0.98] disabled:pointer-events-none disabled:opacity-40 ${VARIANTS[variant]} ${className}`}
      {...props}
    />
  );
}

export function IconButton({ label, className = '', ...props }: ComponentProps<'button'> & { label: string }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`inline-flex size-11 shrink-0 items-center justify-center rounded-lg text-slate-400 transition duration-150 active:scale-90 hover:bg-white/[0.08] hover:text-white [&_svg]:size-5 ${className}`}
      {...props}
    />
  );
}

export function PageHeader({ title, hint, children }: { title: string; hint?: ReactNode; children?: ReactNode }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">{title}</h1>
        {hint && <p className="mt-0.5 text-sm text-slate-400">{hint}</p>}
      </div>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}

export function Empty({ children }: { children: ReactNode }) {
  return <p className="rounded-xl border border-dashed border-line bg-white/[0.02] px-6 py-12 text-center text-slate-400">{children}</p>;
}

export function Field({ label, error, children }: { label: string; error?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-medium text-slate-300">{label}</span>
      {children}
      {error && (
        <span role="alert" className="mt-1.5 block text-sm font-medium text-stop">
          {error}
        </span>
      )}
    </label>
  );
}

type InputProps = Omit<ComponentProps<'input'>, 'value' | 'onChange'>;

/** Pesos enteros, con separador de miles mientras se escribe. */
export function MoneyInput({ value, onChange, ...props }: InputProps & { value: number | null; onChange: (v: number | null) => void }) {
  return (
    <span className="relative block">
      <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-slate-400">$</span>
      <input
        {...props}
        inputMode="numeric"
        autoComplete="off"
        className="field pl-8!"
        value={value === null ? '' : value.toLocaleString('es-AR')}
        onChange={(e) => {
          const digits = e.target.value.replace(/\D/g, '').slice(0, 10);
          onChange(digits ? Number(digits) : null);
        }}
      />
    </span>
  );
}

export function QuantityInput({ value, onChange, ...props }: InputProps & { value: number | null; onChange: (v: number | null) => void }) {
  const [text, setText] = useState(value === null ? '' : String(value).replace('.', ','));
  return (
    <input
      {...props}
      inputMode="decimal"
      autoComplete="off"
      className="field"
      value={text}
      onChange={(e) => {
        setText(e.target.value);
        onChange(parseQuantity(e.target.value));
      }}
    />
  );
}

/** Ventana modal nativa. El elemento con `data-autofocus` recibe el foco al abrir. */
export function Modal({
  title,
  onClose,
  wide,
  footer,
  onSubmit,
  children,
}: {
  title: string;
  onClose: () => void;
  wide?: boolean;
  footer: ReactNode;
  onSubmit?: () => void;
  children?: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current!;
    const previous = document.activeElement as HTMLElement | null;
    if (!dialog.open) dialog.showModal();
    dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
    return () => {
      // El diálogo ya salió del DOM cuando corre esto: se devuelve el foco a donde estaba.
      setTimeout(() => previous?.focus());
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClose={() => {
        // El navegador puede forzar el cierre (doble Esc); quien decide es siempre `onClose`.
        ref.current?.showModal();
        onClose();
      }}
      className={`m-0 mt-auto max-h-[96dvh] w-full max-w-none rounded-t-2xl border border-line bg-[#0f1318]/85 p-0 text-slate-200 shadow-2xl shadow-black/60 backdrop-blur-xl backdrop:bg-black/60 open:animate-dialog sm:m-auto sm:rounded-2xl ${wide ? 'sm:max-w-5xl' : 'sm:max-w-md'}`}
    >
      <form
        noValidate
        className="flex max-h-[96dvh] flex-col"
        onSubmit={(e) => {
          e.preventDefault();
          onSubmit?.();
        }}
      >
        <div className="flex items-center justify-between border-b border-line py-2 pr-2 pl-5">
          <h2 className="font-display text-xl font-bold text-white">{title}</h2>
          <IconButton label="Cerrar" onClick={onClose}>
            <X />
          </IconButton>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5">{children}</div>
        <div className="flex items-center justify-end gap-3 border-t border-line px-5 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
          {footer}
        </div>
      </form>
    </dialog>
  );
}

export function ConfirmModal({
  title,
  confirmLabel,
  cancelLabel = 'Volver',
  tone = 'danger',
  onConfirm,
  onClose,
  children,
}: {
  title: string;
  confirmLabel: string;
  cancelLabel?: string;
  tone?: 'danger' | 'gold';
  onConfirm: () => void;
  onClose: () => void;
  children: ReactNode;
}) {
  return (
    <Modal
      title={title}
      onClose={onClose}
      onSubmit={() => {
        onConfirm();
        onClose();
      }}
      footer={
        <>
          <Button variant="ghost" onClick={onClose} data-autofocus>
            {cancelLabel}
          </Button>
          <Button variant={tone} type="submit">
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="space-y-3 text-slate-300">{children}</div>
    </Modal>
  );
}

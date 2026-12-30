'use client';

import { BookOpen, CircleHelp, ClipboardList, Package, TriangleAlert, Users } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState, type ReactNode } from 'react';
import { DEVELOPER } from '@/config';
import { clearActivity, EMPTY_DB, stockLevel, useDb, useSaveFailed } from '@/lib/store';
import { hideToast, showToast, useToast } from '@/lib/toast';
import { Ambient, Logo } from './brand';
import { HelpModal } from './HelpModal';
import { ConfirmModal } from './ui';

const TABS = [
  { href: '/', label: 'Comandas', Icon: ClipboardList },
  { href: '/catalogo', label: 'Catálogo', Icon: BookOpen },
  { href: '/stock', label: 'Stock', Icon: Package },
  { href: '/personal', label: 'Personal', Icon: Users },
];

const TAB_STYLE =
  'relative flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors duration-200 md:min-h-11 md:flex-none md:flex-row md:gap-1.5 md:rounded-lg md:px-2 md:text-sm lg:gap-2 lg:px-4';
const TAB_IDLE = 'text-slate-300 hover:text-white md:hover:bg-white/[0.04]';

export function AppShell({ children }: { children: ReactNode }) {
  const db = useDb();
  const saveFailed = useSaveFailed();
  const [clearing, setClearing] = useState(false);
  const [helping, setHelping] = useState(false);
  const pathname = usePathname();
  const ready = db !== EMPTY_DB;

  return (
    <>
      <Ambient />
      {/* El vidrio va en ::before: un backdrop-filter en el header mismo anclaría a él la barra inferior fija. */}
      <header className="sticky top-0 z-20 border-b border-line pt-[env(safe-area-inset-top)] before:absolute before:inset-0 before:-z-10 before:bg-ink/80 before:backdrop-blur-xl">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 sm:px-6">
          <Link href="/" className="shrink-0 rounded transition-opacity hover:opacity-85">
            <Logo className="h-12 md:h-14" />
          </Link>
          <p className="ml-auto flex items-center gap-2 rounded-lg border border-gold/25 bg-gold/5 px-2 py-1 leading-tight whitespace-nowrap md:ml-0">
            <Image src="/seven-tangos-mark.svg" alt="" width={96} height={80} className="h-5 w-auto" />
            <span>
              <span className="block text-[10px] text-slate-400">Powered by</span>
              <span className="block text-xs font-semibold text-gold">{DEVELOPER}</span>
            </span>
          </p>
          <Navigation onHelp={() => setHelping(true)} />
        </div>
      </header>

      {saveFailed && (
        <p role="alert" className="flex items-center justify-center gap-2 bg-stop px-4 py-2 text-center font-semibold text-ink">
          <TriangleAlert aria-hidden className="size-5 shrink-0" />
          No se pudo guardar en este dispositivo. Los últimos cambios se pierden si cerrás la página.
        </p>
      )}

      <main className="mx-auto max-w-7xl px-4 py-5 sm:px-6">
        {ready ? (
          <div key={pathname} className="animate-page space-y-5">
            {children}
          </div>
        ) : (
          <p className="py-24 text-center text-slate-400">Cargando…</p>
        )}
      </main>

      <footer className="mx-auto max-w-7xl px-4 pt-4 pb-44 text-center text-xs text-slate-400 sm:px-6 md:pb-8">
        Los datos se guardan solo en este dispositivo.{' '}
        <button type="button" className="py-2 underline underline-offset-2 hover:text-white" onClick={() => setClearing(true)}>
          Borrar movimientos y empezar de cero
        </button>
      </footer>

      <ToastBar />

      {helping && <HelpModal path={pathname} onClose={() => setHelping(false)} />}
      {clearing && (
        <ConfirmModal
          title="Empezar de cero"
          confirmLabel="Borrar movimientos"
          onClose={() => setClearing(false)}
          onConfirm={() => {
            clearActivity();
            showToast('Movimientos borrados');
          }}
        >
          <p>Se borran todos los pedidos, adelantos y liquidaciones guardadas. No se puede deshacer.</p>
          <p>El catálogo, el stock y los empleados quedan como están.</p>
        </ConfirmModal>
      )}
    </>
  );
}

function Navigation({ onHelp }: { onHelp: () => void }) {
  const pathname = usePathname();
  const db = useDb();
  const levels = db.stock.map(stockLevel).filter((level) => level !== 'ok');
  const open = db.orders.filter((o) => o.status !== 'entregado').length;
  const badges: Record<string, { count: number; tone: string; text: string }> = {
    '/': { count: open, tone: 'bg-cream', text: 'pedidos sin entregar' },
    '/stock': {
      count: levels.length,
      tone: levels.includes('critical') ? 'bg-stop' : 'bg-wait',
      text: 'insumos para reponer',
    },
  };

  return (
    <nav
      aria-label="Secciones"
      className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-ink/80 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl md:static md:ml-auto md:border-0 lg:gap-1 md:bg-transparent md:pb-0 md:backdrop-blur-none"
    >
      {TABS.map(({ href, label, Icon }) => {
        const active = pathname === href;
        const badge = badges[href];
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? 'page' : undefined}
            className={`${TAB_STYLE} ${active ? 'text-gold md:bg-white/[0.07]' : TAB_IDLE}`}
          >
            <Icon aria-hidden className="size-6 md:hidden lg:block lg:size-5" />
            {label}
            {badge?.count > 0 && (
              <span
                className={`absolute top-1.5 left-1/2 ml-2 min-w-5 rounded-full px-1.5 text-center text-xs leading-5 font-bold text-ink md:static md:ml-0 ${badge.tone}`}
              >
                {badge.count}
                <span className="sr-only"> {badge.text}</span>
              </span>
            )}
          </Link>
        );
      })}
      <button type="button" onClick={onHelp} className={`${TAB_STYLE} ${TAB_IDLE}`}>
        <CircleHelp aria-hidden className="size-6 md:hidden lg:block lg:size-5" />
        Guía
      </button>
    </nav>
  );
}

function ToastBar() {
  const toast = useToast();
  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-40 z-30 flex justify-center md:bottom-6"
    >
      {toast && (
        <div className="pointer-events-auto flex min-h-12 items-center gap-4 animate-dialog rounded-lg bg-cream px-4 font-semibold text-ink shadow-xl shadow-black/50">
          {toast.text}
          {toast.undo && (
            <button
              type="button"
              className="min-h-12 px-1 underline underline-offset-4"
              onClick={() => {
                toast.undo?.();
                hideToast();
              }}
            >
              Deshacer
            </button>
          )}
        </div>
      )}
    </div>
  );
}

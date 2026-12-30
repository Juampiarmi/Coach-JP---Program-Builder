'use client';

import { BookOpen, ChevronDown, ClipboardList, MessageCircle, Package, Undo2, Users, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import { DEVELOPER, SUPPORT_WHATSAPP } from '@/config';
import { WAIT_LATE, WAIT_WARNING } from '@/lib/store';
import { Modal } from './ui';

const SUPPORT_LABEL = `¿Dudas? Escribir a soporte (${DEVELOPER})`;
const supportLink = `https://wa.me/${SUPPORT_WHATSAPP}?text=${encodeURIComponent('Hola, tengo una duda con el sistema de La Habana Café.')}`;

const SECTIONS: { path: string; title: string; Icon: LucideIcon; content: ReactNode }[] = [
  {
    path: '/',
    title: 'Cargar y mover pedidos',
    Icon: ClipboardList,
    content: (
      <>
        <Topic title="Cargar un pedido">
          Tocá <B>+ Nuevo Pedido</B> (en la compu, también la tecla <Key>N</Key>). Escribí el código y Enter: <Key>TOR</Key> carga una
          tortilla y <Key>2 COR</Key>, dos cortados. También podés tocar los botones de los más vendidos.
        </Topic>
        <Topic title="Los colores">
          <span className="my-1 grid gap-1.5">
            <Tag tone="bg-stop" label="Rojo">recién ingresado, falta empezarlo</Tag>
            <Tag tone="bg-wait" label="Amarillo">en preparación</Tag>
            <Tag tone="bg-go" label="Verde">entregado</Tag>
          </span>
          El botón grande de cada pedido lo pasa al color siguiente.
        </Topic>
        <Topic title="Quién pagó">
          Tocá <B>Debe</B> cuando te pagan y cambia a <B>Pagado&nbsp;✓</B>. Con el filtro <B>Solo Debe</B> ves a todos los que faltan.
        </Topic>
        <Topic title="Pedidos demorados">
          El reloj se pone naranja después de {WAIT_WARNING} minutos y rojo después de {WAIT_LATE}.
        </Topic>
        <Topic title="Avisarle al cliente">
          En los Delivery, el ícono de <B>WhatsApp</B> arma el resumen con el total. Solo elegís a quién mandarlo.
        </Topic>
        <Topic title="Me equivoqué al entregar">
          Tocá <B>Deshacer</B> en el aviso que aparece abajo. Si ya se fue, buscá el pedido en <B>Entregados</B> y tocá la flecha{' '}
          <Undo2 aria-label="Volver" className="inline size-4 text-white" />.
        </Topic>
      </>
    ),
  },
  {
    path: '/catalogo',
    title: 'Catálogo y códigos rápidos',
    Icon: BookOpen,
    content: (
      <>
        <Topic title="Producto nuevo">
          En <B>Catálogo</B>, tocá <B>Agregar producto</B> y completá código, precio y nombre.
        </Topic>
        <Topic title="Elegir el código">
          Son 3 o 4 letras. Lo más fácil es usar las primeras del nombre: <Key>LAT</Key> para Latte, <Key>EMP</Key> para Empanada.
        </Topic>
        <Topic title="Cambiar un precio">
          Tocá el lápiz del producto, escribí el precio y guardá. Los pedidos ya cargados no cambian.
        </Topic>
        <Topic title="Descontar vasos, tapas y bolsas solos">
          En el mismo lápiz, indicá cuántos descartables usa cada unidad. Se restan del stock al confirmar un Delivery; los pedidos de
          Salón no descuentan.
        </Topic>
      </>
    ),
  },
  {
    path: '/stock',
    title: 'Stock y descartables',
    Icon: Package,
    content: (
      <>
        <Topic title="Los avisos">
          <span className="my-1 grid gap-1.5">
            <Tag tone="bg-go" label="OK">hay suficiente</Tag>
            <Tag tone="bg-wait" label="Por acabarse">queda poco, anotalo para comprar</Tag>
            <Tag tone="bg-stop" label="REPONER YA">llegó al mínimo que pusiste</Tag>
          </span>
          Ese mínimo se cambia con el lápiz, en <B>Avisar cuando queden</B>.
        </Topic>
        <Topic title="Llegó mercadería">
          Tocá <Key>+1</Key> o <Key>+50</Key> para sumar rápido. Si compraste otra cantidad, tocá <B>Compra</B> y escribila.
        </Topic>
        <Topic title="Corregir a mano">
          Usá <Key>−1</Key> si se rompió o se usó algo, o el lápiz para poner la cantidad exacta.
        </Topic>
      </>
    ),
  },
  {
    path: '/personal',
    title: 'Personal y pago del sábado',
    Icon: Users,
    content: (
      <>
        <Topic title="Anotar un adelanto">
          En <B>Personal</B>, tocá <B>Registrar Adelanto</B>, elegí a la persona y poné el monto. La nota es opcional, por ejemplo “Para
          el cole”.
        </Topic>
        <Topic title="Cuánto pagar el sábado">
          Se calcula solo: <B>sueldo − adelantos</B>. Es el número grande de cada persona.
        </Topic>
        <Topic title="Cerrar semana / Liquidar Sábado">
          Tocalo después de pagar. Guarda el detalle en <B>Semanas liquidadas</B> y deja los adelantos en $0 para el lunes. No se puede
          deshacer, así que revisá los montos antes.
        </Topic>
      </>
    ),
  },
];

/** Guía de uso. Abre directamente en la sección de la pantalla donde está el usuario. */
export function HelpModal({ path, onClose }: { path: string; onClose: () => void }) {
  return (
    <Modal
      title="Guía rápida"
      onClose={onClose}
      footer={
        SUPPORT_WHATSAPP ? (
          <a
            href={supportLink}
            target="_blank"
            rel="noopener noreferrer"
            className="mx-auto flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-slate-300 transition-colors hover:text-gold"
          >
            <MessageCircle aria-hidden className="size-5" />
            {SUPPORT_LABEL}
          </a>
        ) : (
          <p className="mx-auto flex min-h-11 items-center gap-2 text-sm text-slate-400">
            <MessageCircle aria-hidden className="size-5" />
            {SUPPORT_LABEL}
          </p>
        )
      }
    >
      <div className="space-y-2">
        {SECTIONS.map(({ path: sectionPath, title, Icon, content }) => (
          // El mismo `name` hace que al abrir una sección se cierre la anterior.
          <details
            key={sectionPath}
            name="guia"
            open={sectionPath === path}
            className="group rounded-xl border border-line bg-white/[0.03] transition-colors open:border-gold/40"
          >
            <summary className="flex min-h-14 list-none items-center gap-3 rounded-xl px-4 font-semibold text-white hover:bg-white/[0.04] [&::-webkit-details-marker]:hidden">
              <Icon aria-hidden className="size-5 shrink-0 text-gold" />
              <span className="flex-1">{title}</span>
              <ChevronDown aria-hidden className="size-5 shrink-0 text-slate-400 transition-transform duration-200 group-open:rotate-180" />
            </summary>
            <dl className="space-y-3.5 px-4 pt-1 pb-4">{content}</dl>
          </details>
        ))}
      </div>
    </Modal>
  );
}

function Topic({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div>
      <dt className="font-semibold text-gold">{title}</dt>
      <dd className="mt-0.5 text-slate-300">{children}</dd>
    </div>
  );
}

function B({ children }: { children: ReactNode }) {
  return <strong className="font-semibold text-white">{children}</strong>;
}

function Key({ children }: { children: ReactNode }) {
  return (
    <kbd className="rounded border border-white/15 bg-white/[0.07] px-1.5 py-0.5 font-display text-sm font-bold whitespace-nowrap text-white">
      {children}
    </kbd>
  );
}

function Tag({ tone, label, children }: { tone: string; label: string; children: ReactNode }) {
  return (
    <span className="flex items-baseline gap-2">
      <span className={`shrink-0 rounded px-2 py-0.5 text-sm font-bold text-ink ${tone}`}>{label}</span>
      <span>{children}</span>
    </span>
  );
}

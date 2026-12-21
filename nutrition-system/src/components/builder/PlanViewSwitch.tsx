'use client';

import { CalendarDays, Sun } from 'lucide-react';
import { usePlanStore } from '@/store/usePlanStore';
import { cx } from '../hud/primitives';

/** Lleva la pantalla a la Vista rápida (donde están el día y la grilla semanal). */
export function goToPlanView() {
  requestAnimationFrame(() => document.querySelector('[data-quick-view]')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
}

/**
 * VISTA DEL PLAN: el selector Día / Semana bien visible arriba de todo en Comidas (antes estaba dentro de la Vista
 * rápida y costaba encontrarlo). Botones grandes (≥ 48 px), ícono de calendario y acento naranja / dorado.
 */
export function PlanViewSwitch() {
  const view = usePlanStore((s) => s.planView);
  const setView = usePlanStore((s) => s.setPlanView);
  const hasMeals = usePlanStore((s) => s.plan.meals.length > 0);
  if (!hasMeals) return null;
  const opts = [
    ['dia', 'Día', 'Vista rápida del día', Sun],
    ['semana', 'Semana', 'Grilla lunes a domingo', CalendarDays],
  ] as const;
  return (
    <section data-plan-view-switch aria-label="Vista del plan" className="rounded-xl border border-[#F97316]/40 bg-[#0A0D12] p-2.5 shadow-[0_0_0_1px_rgba(229,195,120,0.08)] sm:p-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <div className="flex min-w-0 items-center gap-2 pr-1">
          <CalendarDays className="h-5 w-5 flex-none text-[#E5C378]" />
          <div className="min-w-0">
            <div className="font-chakra text-[13px] font-bold uppercase tracking-[0.14em] text-[#E5C378]">Vista del plan</div>
            <div className="text-[12px] text-steel">El día con sus ajustes o toda la semana de un vistazo.</div>
          </div>
        </div>
        <div role="group" aria-label="Vista del plan" className="ml-auto grid w-full grid-cols-2 gap-1.5 rounded-lg border border-white/10 bg-[#0F1318] p-1 sm:w-auto">
          {opts.map(([v, label, sub, Icon]) => {
            const on = view === v;
            return (
              <button
                key={v}
                type="button"
                data-plan-view={v}
                aria-pressed={on}
                onClick={() => {
                  setView(v);
                  goToPlanView();
                }}
                className={cx(
                  'flex min-h-[48px] items-center justify-center gap-2 rounded-md px-4 text-left transition sm:min-w-[170px]',
                  on ? 'bg-[#F97316] text-[#0A0D12] shadow-[0_0_18px_-4px_rgba(249,115,22,0.7)]' : 'text-ink/80 hover:bg-white/[0.06] hover:text-ink',
                )}
              >
                <Icon className={cx('h-5 w-5 flex-none', on ? 'text-[#0A0D12]' : v === 'semana' ? 'text-[#E5C378]' : 'text-[#F97316]')} />
                <span className="leading-tight">
                  <span className="block font-chakra text-[14px] font-bold uppercase tracking-[0.08em]">{label}</span>
                  <span className={cx('block text-[10.5px] font-medium', on ? 'text-[#0A0D12]/75' : 'text-mute')}>{sub}</span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

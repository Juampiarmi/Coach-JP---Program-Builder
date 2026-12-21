'use client';

import { Dumbbell, Moon } from 'lucide-react';
import { fmt0 } from '@/lib/bioenergetics';
import type { AthletePlan, DayMode } from '@/lib/types';
import { buildWeekGrid } from '@/lib/weekGrid';
import { cx } from '../hud/primitives';

/**
 * GRILLA SEMANAL (Builder): lunes a domingo con el tipo de día, totales compactos y la Opción 1 de cada comida.
 * La columna de comidas queda fija a la izquierda y los días se deslizan dentro de la grilla (nunca la página).
 * Tocar una celda abre esa comida en la vista del día, con Cambiar plato / Ingredientes / Ajustar.
 */
export function WeekGrid({ plan, onPick }: { plan: AthletePlan; onPick: (mode: DayMode, mealId: string) => void }) {
  const g = buildWeekGrid(plan);
  const cols = `92px repeat(7, minmax(118px, 1fr))`;
  return (
    <div data-week-grid className="mt-3 rounded-xl border border-white/[0.07] bg-[#0A0D12]">
      <div data-wg-scroll className="overflow-x-auto overscroll-x-contain rounded-xl [scrollbar-width:thin]" style={{ WebkitOverflowScrolling: 'touch' }}>
        <div className="grid min-w-[918px]" style={{ gridTemplateColumns: cols }} role="table" aria-label="Plan de la semana">
          {/* Encabezado: días con su badge y totales. */}
          <div role="columnheader" className="sticky left-0 z-20 border-b border-r border-white/[0.07] bg-[#0A0D12] px-2 py-2 font-chakra text-[10.5px] font-bold uppercase tracking-[0.14em] text-[#E5C378]">
            Semana
          </div>
          {g.days.map((d) => (
            <div key={d.wd} role="columnheader" data-wg-day={d.wd} data-wg-mode={d.mode} className="border-b border-white/[0.07] px-2 py-2">
              <div className="flex items-center justify-between gap-1">
                <span className="font-chakra text-[13px] font-bold uppercase tracking-[0.08em] text-ink">{d.short}</span>
                <span
                  data-wg-badge
                  className={cx(
                    'inline-flex items-center gap-1 rounded-full border px-1.5 py-[1px] text-[9.5px] font-bold uppercase tracking-[0.06em]',
                    d.mode === 'on' ? 'border-[#F97316]/55 bg-[#F97316]/10 text-[#FDBA74]' : 'border-[#E5C378]/45 bg-[#E5C378]/10 text-[#E5C378]',
                  )}
                >
                  {d.mode === 'on' ? <Dumbbell className="h-3 w-3" /> : <Moon className="h-3 w-3" />}
                  {d.mode === 'on' ? 'Entreno' : 'Descanso'}
                </span>
              </div>
              <div data-wg-total className="mt-1 font-mono text-[10.5px] leading-tight text-steel">
                <b className="text-[11.5px] text-ink">{fmt0(d.kcal)}</b> kcal
                <span className="block text-mute">
                  HC {d.c} · P {d.p} · G {d.f}
                </span>
              </div>
            </div>
          ))}
          {/* Filas: comidas en orden cronológico. */}
          {g.rows.map((r) => (
            <div key={r.key} role="row" className="contents">
              <div role="rowheader" data-wg-row={r.key} className="sticky left-0 z-10 flex items-center border-r border-t border-white/[0.06] bg-[#0A0D12] px-2 py-2 text-[11.5px] font-semibold leading-tight text-steel">
                {r.label}
              </div>
              {r.cells.map((c, i) =>
                c ? (
                  <button
                    key={i}
                    type="button"
                    role="cell"
                    data-wg-cell={`${g.days[i].wd}|${r.key}`}
                    onClick={() => onPick(g.days[i].mode, c.meal.id)}
                    className={cx(
                      'group m-1 flex min-h-[64px] flex-col items-start rounded-lg border bg-[#0F1318] px-2 py-1.5 text-left transition hover:border-[#F97316]/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#F97316]',
                      g.days[i].mode === 'on' ? 'border-[#F97316]/15' : 'border-[#E5C378]/15',
                    )}
                  >
                    <span className="font-mono text-[10px] text-mute">{c.time}</span>
                    <span className="line-clamp-2 text-[11.5px] font-medium leading-snug text-ink/90 group-hover:text-ink">{c.dish}</span>
                    <span className="mt-auto pt-0.5 font-mono text-[10.5px] font-bold text-[#E5C378]">{fmt0(c.kcal)} kcal</span>
                  </button>
                ) : (
                  <div key={i} role="cell" className="m-1 rounded-lg border border-dashed border-white/[0.05]" aria-label="Sin comida" />
                ),
              )}
            </div>
          ))}
        </div>
      </div>
      <p className="px-3 py-2 text-[11.5px] text-mute">Tocá una comida para cambiar el plato o editarla. Deslizá para ver toda la semana.</p>
    </div>
  );
}

'use client';

import { Fragment, useEffect, useState } from 'react';
import { AlertTriangle, ChevronDown, Dumbbell, Minus, Plus, RefreshCcw, Scale, SlidersHorizontal } from 'lucide-react';
import { trainingOf } from '@/lib/agenda';
import { allergiesOf, foodIsSafe } from '@/lib/allergens';
import { computeTelemetry, dayTotals, fmt0 } from '@/lib/bioenergetics';
import { FOOD_BY_ID, FOODS, householdHint } from '@/lib/foods';
import { hasDessert, mainIngredients, mealFlags, mealMoment, MOMENT_LABEL, type Moment } from '@/lib/quickEdit';
import { timeToMinutes } from '@/lib/schedule';
import type { AthletePlan, DayMode, FoodItem, Meal } from '@/lib/types';
import { usePlanStore } from '@/store/usePlanStore';
import { cx } from '../hud/primitives';
import { BankSwapButton, CrossSwapButton } from './OptionTools';
import { WeekGrid } from './WeekGrid';
import { breadingInfo } from '@/lib/breading';

const TAG: Record<Moment, string> = {
  desayuno: 'border-white/15 text-ink',
  almuerzo: 'border-white/15 text-ink',
  cena: 'border-white/15 text-ink',
  pre: 'border-cyan-hud/50 bg-cyan-hud/10 text-cyan-hud',
  post: 'border-[#22C55E]/50 bg-[#22C55E]/10 text-[#4ADE80]',
  colacion: 'border-gold/45 bg-gold/10 text-gold',
  merienda: 'border-gold/45 bg-gold/10 text-gold',
  postre: 'border-[#F472B6]/45 bg-[#F472B6]/10 text-[#F9A8D4]',
};
const kcalOf = (t: { p: number; c: number; f: number }) => t.p * 4 + t.c * 4 + t.f * 9;
const sum = (items: FoodItem[]) => items.reduce((a, i) => ({ p: a.p + i.p, c: a.c + i.c, f: a.f + i.f }), { p: 0, c: 0, f: 0 });
const shortName = (n: string) => n.replace(/ \(.*\)$/, '');
const btn = 'flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-lg border px-2 text-[12.5px] font-semibold transition';

/**
 * VISTA RÁPIDA DEL DÍA: el día completo (entreno o descanso) en orden cronológico real, cada comida con su momento
 * (pre / post entreno, colación, postre), calorías, HC / P / G e ingredientes con sus gramos, y las tres acciones
 * de siempre en la misma tarjeta: cambiar el plato (Banco Global filtrado), reemplazar un ingrediente (también
 * cruzado por macro) y ajustar los gramos o regenerar sólo esa comida. Pensada para 360 px y escritorio.
 */
export function DayQuickView() {
  const plan = usePlanStore((s) => s.plan);
  const hasOn = plan.meals.some((m) => m.day !== 'off');
  const [day, setDay] = useState<DayMode>(hasOn ? 'on' : 'off');
  const [open, setOpen] = useState(true);
  const view = usePlanStore((s) => s.planView);
  const setView = usePlanStore((s) => s.setPlanView);
  const [focus, setFocus] = useState<string | null>(null);
  // Elegida la vista desde arriba (o el atajo del resumen), la Vista rápida se abre.
  useEffect(() => setOpen(true), [view]);
  // Desde la grilla semanal: se abre el día y se lleva la vista a esa comida (resaltada un momento).
  useEffect(() => {
    if (!focus || view !== 'dia') return;
    const el = document.querySelector(`[data-qv-meal="${focus}"]`);
    el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    const t = setTimeout(() => setFocus(null), 2200);
    return () => clearTimeout(t);
  }, [focus, view]);
  const tel = computeTelemetry(plan);
  const target = day === 'on' ? { ...tel.gramsOn, kcal: tel.kcalOn } : { ...tel.gramsOff, kcal: tel.kcalOff };
  const got = dayTotals(plan.meals, day);
  const meals = plan.meals.filter((m) => m.day === day || m.day === 'both').sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));
  const tr = trainingOf(plan.profile);
  const trainIdx = day === 'on' ? meals.filter((m) => timeToMinutes(m.time) <= tr.start).length : -1;
  const pct = target.kcal > 0 ? Math.round((got.kcal / target.kcal) * 100) : 0;
  const flags = meals.reduce((a, m) => a + mealFlags(m, plan, day).filter((f) => f.level === 'warn').length, 0);
  const hm = (min: number) => `${String(Math.floor(min / 60) % 24).padStart(2, '0')}:${String(min % 60).padStart(2, '0')}`;

  if (!plan.meals.length) return null;
  return (
    <section data-quick-view className="rounded-xl border border-fire/30 bg-panel p-3 sm:p-5">
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="flex min-h-[44px] min-w-0 flex-1 items-center gap-2 text-left">
          <ChevronDown className={cx('h-4 w-4 flex-none text-fire transition', !open && '-rotate-90')} />
          <span className="min-w-0">
            <span className="block font-mono text-[10.5px] font-bold tracking-[0.16em] text-fire">VISTA RÁPIDA DEL DÍA</span>
            <span className="block text-[12.5px] text-steel">Todo el día de un vistazo y los cambios en la misma tarjeta.</span>
          </span>
        </button>
        <div className="flex rounded-lg border border-line bg-carbon p-0.5" role="group" aria-label="Vista">
          {(
            [
              ['dia', 'Día'],
              ['semana', 'Semana'],
            ] as const
          ).map(([v, l]) => (
            <button
              key={v}
              type="button"
              data-qv-view={v}
              aria-pressed={view === v}
              onClick={() => {
                setView(v);
                setOpen(true);
              }}
              className={cx('min-h-[40px] rounded-md px-3 text-[12.5px] font-semibold', view === v ? 'bg-fire/15 text-ink' : 'text-mute hover:text-steel')}
            >
              {l}
            </button>
          ))}
        </div>
        {view === 'dia' && (
        <div className="flex rounded-lg border border-line bg-carbon p-0.5" role="group" aria-label="Día">
          {(
            [
              ['on', 'Entreno'],
              ['off', 'Descanso'],
            ] as const
          ).map(([d, l]) => (
            <button
              key={d}
              type="button"
              data-qv-day={d}
              aria-pressed={day === d}
              onClick={() => setDay(d)}
              className={cx('min-h-[40px] rounded-md px-3 text-[12.5px] font-semibold', day === d ? (d === 'on' ? 'bg-cyan-hud/15 text-ink' : 'bg-gold/15 text-ink') : 'text-mute hover:text-steel')}
            >
              {l}
            </button>
          ))}
        </div>
        )}
      </div>
      {open && view === 'semana' && (
        <WeekGrid
          plan={plan}
          onPick={(mode, id) => {
            setDay(mode);
            setView('dia');
            setFocus(id);
          }}
        />
      )}
      {open && view === 'dia' && (
        <>
          <div data-qv-totals className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {(
              [
                ['Energía', `${fmt0(got.kcal)} / ${fmt0(target.kcal)} kcal`, `${pct} %`, Math.abs(pct - 100) <= 2],
                ['HC', `${fmt0(got.c)} / ${fmt0(target.c)} g`, '', Math.abs(got.c / Math.max(1, target.c) - 1) <= 0.05],
                ['Proteína', `${fmt0(got.p)} / ${fmt0(target.p)} g`, '', Math.abs(got.p / Math.max(1, target.p) - 1) <= 0.1],
                ['Grasas', `${fmt0(got.f)} / ${fmt0(target.f)} g`, '', Math.abs(got.f / Math.max(1, target.f) - 1) <= 0.1],
              ] as const
            ).map(([k, v, extra, ok]) => (
              <div key={k} className={cx('min-w-0 rounded-lg border px-2.5 py-2', k === 'Energía' && 'col-span-2 sm:col-span-1', ok ? 'border-[#22C55E]/30 bg-[#22C55E]/[0.05]' : 'border-gold/35 bg-gold/[0.06]')}>
                <div className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-mute">{k}</div>
                <div className="truncate text-[13px] font-semibold text-ink">
                  {v} {extra && <span className={ok ? 'text-[#4ADE80]' : 'text-gold'}>· {extra}</span>}
                </div>
              </div>
            ))}
          </div>
          {flags > 0 && (
            <div data-qv-flags-count className="mt-2 flex items-center gap-1.5 text-[12px] text-[#FDBA74]">
              <AlertTriangle className="h-3.5 w-3.5 flex-none" /> {flags} aviso{flags > 1 ? 's' : ''} clínico{flags > 1 ? 's' : ''} en este día (marcados en la comida)
            </div>
          )}
          <ol className="mt-3 space-y-2.5">
            {meals.map((m, i) => (
              <Fragment key={m.id}>
                {i === trainIdx && <TrainingStrip label={`Entreno ${hm(tr.start)}–${hm(tr.end)}`} />}
                <QuickMealCard meal={m} day={day} plan={plan} focused={focus === m.id} />
              </Fragment>
            ))}
            {trainIdx === meals.length && <TrainingStrip label={`Entreno ${hm(tr.start)}–${hm(tr.end)}`} />}
          </ol>
        </>
      )}
    </section>
  );
}

function TrainingStrip({ label }: { label: string }) {
  return (
    <li data-qv-training className="flex items-center gap-2 rounded-lg border border-dashed border-cyan-hud/40 bg-cyan-hud/[0.05] px-3 py-2 text-[12.5px] font-semibold text-cyan-hud">
      <Dumbbell className="h-4 w-4 flex-none" /> {label}
    </li>
  );
}

function QuickMealCard({ meal, day, plan, focused }: { meal: Meal; day: DayMode; plan: AthletePlan; focused?: boolean }) {
  const moment = mealMoment(meal, plan, day);
  const t = sum(meal.items);
  const kcal = kcalOf(t);
  const flags = mealFlags(meal, plan, day);
  const [panel, setPanel] = useState<'none' | 'ingr' | 'adjust'>('none');
  const [msg, setMsg] = useState('');
  const fitMealToDay = usePlanStore((s) => s.fitMealToDay);
  const regenerateMeal = usePlanStore((s) => s.regenerateMeal);
  const ingr = mainIngredients(meal.items);
  const title = meal.title || ingr.slice(0, 2).map((i) => shortName(i.food)).join(' con ');
  const dessert = hasDessert(meal);
  const bread = breadingInfo(meal.title, meal.items);

  return (
    <li data-qv-meal={meal.id} data-qv-moment={moment} data-qv-focused={focused ? '1' : undefined} className={cx('rounded-xl border bg-carbon/60 p-3 transition', focused ? 'border-fire ring-2 ring-fire/40' : 'border-line')}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="font-mono text-[13px] font-bold text-cyan-hud">{meal.time}</span>
        <span className="min-w-0 text-[14.5px] font-bold text-ink">{meal.name}</span>
        <span data-qv-tag className={cx('rounded-full border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.08em]', TAG[moment])}>
          {MOMENT_LABEL[moment]}
        </span>
        {dessert && <span className={cx('rounded-full border px-2 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.08em]', TAG.postre)}>+ Postre</span>}
        <span className="ml-auto whitespace-nowrap text-[13px] font-bold text-ink">{fmt0(kcal)} kcal</span>
      </div>
      <div data-qv-title className="mt-1 text-[13.5px] leading-snug text-steel">{title}</div>
      <div data-qv-macros className="mt-1.5 flex flex-wrap gap-1.5 font-mono text-[11px]">
        <span className="rounded border border-fire/30 px-1.5 py-0.5 text-[#FDBA74]">HC {fmt0(t.c)} g</span>
        <span className="rounded border border-cyan-hud/30 px-1.5 py-0.5 text-cyan-hud">P {fmt0(t.p)} g</span>
        <span className="rounded border border-gold/30 px-1.5 py-0.5 text-gold">G {fmt0(t.f)} g</span>
      </div>
      <ul data-qv-ingredients className="mt-2 flex flex-wrap gap-1.5">
        {ingr.map((i) => {
          const hint = householdHint(i.foodId, i.grams);
          return (
            <li key={i.id} className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2 py-1 text-[12px] text-ink/90">
              <b className="font-semibold text-ink">{fmt0(i.grams)} g</b> {shortName(i.food).toLowerCase()}
              {hint && <span className="text-mute"> · {hint}</span>}
            </li>
          );
        })}
      </ul>
      {bread && (
        <p data-qv-breading className="mt-2 rounded-md border border-[#E5C378]/30 bg-[#E5C378]/[0.06] px-2 py-1.5 text-[12px] leading-snug text-[#E5C378]">
          🍞 {bread.note}
        </p>
      )}
      {flags.length > 0 && (
        <ul data-qv-flags className="mt-2 space-y-1">
          {flags.map((f) => (
            <li key={f.text} className={cx('flex items-start gap-1.5 text-[12px]', f.level === 'warn' ? 'text-[#FDBA74]' : 'text-steel')}>
              <AlertTriangle className="mt-0.5 h-3.5 w-3.5 flex-none" /> {f.text}
            </li>
          ))}
        </ul>
      )}
      <div className="mt-3 grid grid-cols-3 gap-1.5">
        <BankSwapButton meal={meal} slot={0} quick />
        <button
          type="button"
          data-qv-ingr-toggle
          aria-expanded={panel === 'ingr'}
          onClick={() => setPanel(panel === 'ingr' ? 'none' : 'ingr')}
          className={cx(btn, panel === 'ingr' ? 'border-cyan-hud/70 bg-cyan-hud/10 text-ink' : 'border-cyan-hud/35 text-cyan-hud hover:bg-cyan-hud/10')}
        >
          <SlidersHorizontal className="h-3.5 w-3.5 flex-none" /> <span className="leading-tight">Ingredientes</span>
        </button>
        <button
          type="button"
          data-qv-adjust-toggle
          aria-expanded={panel === 'adjust'}
          onClick={() => setPanel(panel === 'adjust' ? 'none' : 'adjust')}
          className={cx(btn, panel === 'adjust' ? 'border-fire/70 bg-fire/10 text-ink' : 'border-fire/35 text-fire hover:bg-fire/10')}
        >
          <Scale className="h-3.5 w-3.5 flex-none" /> <span className="leading-tight">Ajustar</span>
        </button>
      </div>
      {panel === 'ingr' && <IngredientEditor meal={meal} />}
      {panel === 'adjust' && (
        <div data-qv-adjust className="mt-2 grid gap-1.5 sm:grid-cols-2">
          <button
            type="button"
            data-qv-fit
            onClick={() => {
              const moved = fitMealToDay(meal.id);
              setMsg(moved ? `${moved > 0 ? '+' : ''}${moved} kcal en esta comida: el día queda más cerca de su meta.` : 'El día ya cierra (o la comida está en sus topes): no hizo falta mover gramos.');
            }}
            className={cx(btn, 'border-fire/40 text-ink hover:bg-fire/10')}
          >
            <Scale className="h-4 w-4 flex-none text-fire" /> Ajustar gramos al día
          </button>
          <button
            type="button"
            data-qv-regen
            onClick={() => setMsg(regenerateMeal(meal.id, day) ? 'Comida regenerada con otro plato del Recetario (Opción 1 + 2 variantes, mismas calorías).' : 'No hay otro plato apto para esta comida.')}
            className={cx(btn, 'border-[#22C55E]/40 text-ink hover:bg-[#22C55E]/10')}
          >
            <RefreshCcw className="h-4 w-4 flex-none text-[#4ADE80]" /> Regenerar esta comida
          </button>
        </div>
      )}
      {msg && (
        <p data-qv-msg role="status" className="mt-2 text-[12px] text-[#86EFAC]">
          {msg}
        </p>
      )}
    </li>
  );
}

/** Ingredientes de la Opción 1: − / + gramos, cambiar por otro del mismo grupo o reemplazo cruzado por macro. */
function IngredientEditor({ meal }: { meal: Meal }) {
  const setItemGrams = usePlanStore((s) => s.setItemGrams);
  const swapItem = usePlanStore((s) => s.swapItem);
  const allergies = allergiesOf(usePlanStore.getState().plan);
  const step = (i: FoodItem) => (i.foodId && FOOD_BY_ID[i.foodId]?.unit && FOOD_BY_ID[i.foodId].unit!.grams <= 60 ? FOOD_BY_ID[i.foodId].unit!.grams : i.grams >= 100 ? 10 : 5);
  return (
    <ul data-qv-ingr className="mt-2 divide-y divide-line rounded-lg border border-line">
      {meal.items.map((i) => {
        const ref = i.foodId ? FOOD_BY_ID[i.foodId] : undefined;
        return (
          <li key={i.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-2 gap-y-1.5 p-2">
            {ref ? (
              <select
                value={ref.id}
                aria-label={`Cambiar ${i.food}`}
                onChange={(e) => swapItem(meal.id, i.id, e.target.value)}
                className="min-h-[44px] w-full min-w-0 truncate rounded-md border border-line bg-carbon px-2 text-[13px] text-ink outline-none"
              >
                {FOODS.filter((f) => f.group === ref.group && (f.id === ref.id || foodIsSafe(f.id, allergies))).map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.name}
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-[13px] text-ink">{i.food}</span>
            )}
            <div className="flex items-center gap-1">
              <button type="button" aria-label={`Restar a ${i.food}`} onClick={() => setItemGrams(meal.id, i.id, Math.max(0, i.grams - step(i)))} className="flex h-11 w-11 items-center justify-center rounded-md border border-line text-steel hover:text-ink">
                <Minus className="h-4 w-4" />
              </button>
              <span data-qv-grams className="w-14 text-center font-mono text-[13px] font-bold text-ink">{fmt0(i.grams)} g</span>
              <button type="button" aria-label={`Sumar a ${i.food}`} onClick={() => setItemGrams(meal.id, i.id, i.grams + step(i))} className="flex h-11 w-11 items-center justify-center rounded-md border border-line text-steel hover:text-ink">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="col-span-2 flex justify-end empty:hidden">
              <CrossSwapButton meal={meal} slot={0} item={i} quick />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

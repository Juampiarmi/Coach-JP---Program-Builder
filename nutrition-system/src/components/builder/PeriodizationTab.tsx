'use client';

import { BatteryCharging, Flame, Moon, PauseCircle } from 'lucide-react';
import { computeTelemetry, fmt0, fmt1, RANGES, signed } from '@/lib/bioenergetics';
import { CITES } from '@/lib/evidence';
import { useState } from 'react';
import { macrosFromPct, pctOf, type MacroPct } from '@/lib/midMorning';
import type { DayMode, Macros, Periodization } from '@/lib/types';
import { planLabel } from '@/lib/planBank';
import { precalc } from '@/lib/precalc';
import { usePlanStore } from '@/store/usePlanStore';
import { Cite, cx, Label, Panel, Readout, Segmented, Slider, Toggle } from '../hud/primitives';

/** Mensajes de alerta cuando un macro sale del rango de evidencia (low = por debajo). */
const ALERTS: Record<DayMode, Record<keyof Macros, (low: boolean) => string>> = {
  on: {
    p: (low) => (low ? 'PROTEÍNA BAJA: RIESGO DE PERDER MASA MAGRA' : 'PROTEÍNA ALTA: SIN BENEFICIO EXTRA, RESTA CARBOS'),
    c: (low) => (low ? 'CARBOS BAJOS PARA ALTA INTENSIDAD: GLUCÓGENO INSUFICIENTE' : 'CARBOS MUY ALTOS: REVISÁ EL BALANCE'),
    f: (low) => (low ? 'GRASAS < 0,6 g/kg: RIESGO HORMONAL' : 'GRASAS ALTAS: QUITAN ESPACIO A LOS CARBOS'),
  },
  off: {
    p: (low) => (low ? 'PROTEÍNA BAJA: RIESGO DE PERDER MASA MAGRA' : 'PROTEÍNA ALTA: SIN BENEFICIO EXTRA'),
    c: (low) => (low ? 'CARBOS MUY BAJOS: PUEDE AFECTAR SUEÑO Y RECUPERACIÓN' : 'CARBOS ALTOS PARA UN DÍA DE DESCANSO'),
    f: (low) => (low ? 'GRASAS < 0,9 g/kg: SOPORTE HORMONAL INSUFICIENTE' : 'GRASAS MUY ALTAS: REVISÁ EL BALANCE'),
  },
};

function DayColumn({ day }: { day: DayMode }) {
  const plan = usePlanStore((s) => s.plan);
  const setMacro = usePlanStore((s) => s.setMacro);
  const t = computeTelemetry(plan);
  const gkg = plan.periodization[day];
  const grams = day === 'on' ? t.gramsOn : t.gramsOff;
  const kcal = day === 'on' ? t.kcalOn : t.kcalOff;
  const delta = day === 'on' ? t.deltaOn : t.deltaOff;
  const tdee = day === 'on' ? t.tdeeOn : t.tdeeOff;
  const r = RANGES[day];
  const isOn = day === 'on';
  const sliders: { key: keyof Macros; label: string; min: number; max: number; step: number }[] = [
    { key: 'p', label: 'Proteína', min: 1.4, max: 3.0, step: 0.05 },
    { key: 'c', label: 'Carbohidratos', min: 0.5, max: 9, step: 0.1 },
    { key: 'f', label: 'Grasas', min: 0.4, max: 1.6, step: 0.05 },
  ];
  const pct = (kcal / tdee - 1) * 100;

  return (
    <Panel block="macros"
      title={isOn ? 'DÍA DE ENTRENO (ON) · MÁS CARBOHIDRATOS' : 'DÍA DE DESCANSO (OFF) · MENOS CARBOS, MÁS GRASAS'}
      right={isOn ? <Flame className="h-4 w-4 text-fire" /> : <Moon className="h-4 w-4 text-cyan-hud" />}
    >
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="tnum font-mono text-5xl font-bold leading-none text-ink">{fmt0(kcal)}</div>
          <div className="mt-1.5 font-mono text-[10px] tracking-[0.16em] text-mute">KCAL OBJETIVO</div>
        </div>
        <div className="text-right">
          <div className={cx('tnum font-mono text-xl font-bold', delta < -0.25 * tdee ? 'text-fire' : 'text-ink')}>
            {signed(delta)} <span className="text-[10px] font-normal text-mute">kcal</span>
          </div>
          <div className="tnum font-mono text-[10px] text-steel">
            {pct >= 0 ? '+' : ''}
            {fmt1(pct)}% vs TDEE {fmt0(tdee)}
          </div>
        </div>
      </div>
      <div className="mt-5 space-y-5">
        {sliders.map((s) => (
          <div key={s.key}>
            <Slider
              label={s.label}
              value={gkg[s.key]}
              min={s.min}
              max={s.max}
              step={s.step}
              suffix="g/kg"
              range={r[s.key]}
              alert={ALERTS[day][s.key]}
              onChange={(v) => setMacro(day, s.key, Math.round(v * 100) / 100)}
            />
            <div className="tnum mt-0.5 text-right font-mono text-[11px] text-steel">
              <span className="text-ink">{grams[s.key]} g</span> · {fmt0(grams[s.key] * (s.key === 'f' ? 9 : 4))} kcal
            </div>
          </div>
        ))}
      </div>
      <PctEditor day={day} kcal={kcal} grams={grams} />
    </Panel>
  );
}

/**
 * Reparto libre por porcentajes (ej. 40 % HC / 30 % P / 30 % G) sobre las kcal del día: valida que sume 100 %,
 * muestra los gramos que resultan y, al aplicar, los guarda como g/kg (respetando el techo de Keto / Low Carb).
 */
/** Reparto por porcentajes de entreno y de descanso (vista principal del alumno). */
export function PctEditors() {
  const plan = usePlanStore((s) => s.plan);
  const t = computeTelemetry(plan);
  return (
    <div className="mt-3 grid gap-3 md:grid-cols-2" data-pct-editors>
      {(['on', 'off'] as const).map((d) => (
        <div key={d}>
          <div className={cx('mb-1 font-mono text-[10px] font-bold tracking-[0.14em]', d === 'on' ? 'text-fire' : 'text-cyan-hud')}>{d === 'on' ? 'DÍA DE ENTRENO' : 'DÍA DE DESCANSO'}</div>
          <PctEditor day={d} kcal={d === 'on' ? t.kcalOn : t.kcalOff} grams={d === 'on' ? t.gramsOn : t.gramsOff} flush />
        </div>
      ))}
    </div>
  );
}

function PctEditor({ day, kcal, grams, flush }: { day: DayMode; kcal: number; grams: Macros; flush?: boolean }) {
  const plan = usePlanStore((s) => s.plan);
  const setPeriodization = usePlanStore((s) => s.setPeriodization);
  const cur = pctOf(grams);
  const [draft, setDraft] = useState<MacroPct | null>(null);
  const v = draft ?? cur;
  const res = macrosFromPct(kcal, v, plan.profile.weightKg, plan);
  const sum = v.p + v.c + v.f;
  const set = (k: keyof MacroPct, x: number) => {
    const val = Math.max(0, Math.min(100, Math.round(x)));
    const next = { ...v, [k]: val };
    // Auto-balanceo: el ajuste se compensa en el macro que no se tocó (HC ⇄ G; si se toca G, compensa HC).
    const free: keyof MacroPct = k === 'f' ? 'c' : k === 'c' ? 'f' : 'c';
    next[free] = Math.max(0, 100 - next.p - next.c - next.f + next[free]);
    setDraft(next);
  };
  const rows: [keyof MacroPct, string][] = [
    ['c', 'Carbohidratos'],
    ['p', 'Proteínas'],
    ['f', 'Grasas'],
  ];
  return (
    <div className={cx('rounded-lg border border-line bg-carbon/60 p-3', !flush && 'mt-5')} data-pct-editor={day}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-mono text-[10px] font-bold tracking-[0.14em] text-mute">REPARTO POR PORCENTAJES · {fmt0(kcal)} KCAL</span>
        <span className="ml-auto flex flex-wrap gap-1">
          {(
            [
              [40, 30, 30],
              [50, 25, 25],
              [45, 30, 25],
              [30, 35, 35],
            ] as const
          ).map(([c, p, f]) => (
            <button key={`${c}${p}${f}`} type="button" onClick={() => setDraft({ c, p, f })} className="rounded border border-line px-1.5 py-0.5 font-mono text-[10px] text-steel hover:border-cyan-hud/50 hover:text-ink">
              {c}/{p}/{f}
            </button>
          ))}
        </span>
      </div>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {rows.map(([k, label]) => (
          <label key={k} className="block">
            <span className="block truncate text-[11px] text-steel">{label}</span>
            <span className="relative block">
              <input
                type="number"
                inputMode="numeric"
                min={0}
                max={100}
                value={v[k]}
                data-pct={k}
                aria-label={`${label} (%)`}
                onChange={(e) => set(k, Number(e.target.value))}
                className="w-full rounded-md border border-line bg-panel px-2 py-1.5 pr-6 text-right font-mono text-[14px] text-ink outline-none focus:border-cyan-hud/60"
              />
              <span className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-[11px] text-mute">%</span>
            </span>
            <span className="tnum block text-right font-mono text-[10.5px] text-steel">{res.ok ? `${res.grams[k]} g` : '—'}</span>
          </label>
        ))}
      </div>
      <div className={cx('mt-1 font-mono text-[10.5px]', Math.abs(sum - 100) > 0.5 ? 'text-fire' : 'text-cyan-hud')} data-pct-sum>
        {Math.abs(sum - 100) > 0.5 ? `⚠ Suma ${sum} %: tiene que dar 100 %` : `✓ Suma 100 % · ${res.ok ? `${fmt1(res.gkg.c)} / ${fmt1(res.gkg.p)} / ${fmt1(res.gkg.f)} g/kg (HC / P / G)` : ''}`}
      </div>
      {res.ok && res.msg && <p className="mt-1 text-[11px] text-gold">{res.msg}</p>}
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          data-pct-apply={day}
          disabled={!res.ok || !draft}
          onClick={() => {
            if (!res.ok) return;
            setPeriodization({ [day]: res.gkg } as Partial<Periodization>);
            setDraft(null);
          }}
          className="min-h-[36px] rounded-md bg-cyan-hud/15 px-3 font-mono text-[10.5px] font-bold tracking-[0.08em] text-cyan-hud enabled:hover:bg-cyan-hud/25 disabled:opacity-40"
        >
          APLICAR REPARTO
        </button>
        {draft && (
          <button type="button" onClick={() => setDraft(null)} className="min-h-[36px] rounded-md border border-line px-3 text-[11.5px] text-steel hover:text-ink">
            Descartar
          </button>
        )}
      </div>
    </div>
  );
}

export function PeriodizationTab() {
  const plan = usePlanStore((s) => s.plan);
  const setPeriodization = usePlanStore((s) => s.setPeriodization);
  const t = computeTelemetry(plan);
  const { refeed, dietBreak } = plan.periodization;

  return (
    <div className="space-y-4">
      <PrecalcStrip />
      <Panel block="macros" title="PASO 1 · MACROS DE ENTRENO Y DESCANSO">
        <div className="grid gap-3 md:grid-cols-2">
          <div className="rounded-lg border border-line bg-carbon p-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Flame className="h-4 w-4 text-fire" /> Día de entreno (ON)
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-steel">
              Prioridad en <b className="font-semibold text-ink">carbohidratos alrededor del entrenamiento</b> para recargar glucógeno y sostener la alta intensidad.
              Grasas bajas para dejarles espacio.
            </p>
          </div>
          <div className="rounded-lg border border-line bg-carbon p-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-ink">
              <Moon className="h-4 w-4 text-cyan-hud" /> Día de descanso (OFF)
            </div>
            <p className="mt-1.5 text-[13px] leading-relaxed text-steel">
              Menos carbohidratos para el <b className="font-semibold text-ink">control glucémico</b>, más <b className="font-semibold text-ink">grasas saludables</b> para el
              soporte hormonal y la <b className="font-semibold text-ink">proteína constante</b> para seguir construyendo músculo.
            </p>
          </div>
        </div>
        <p className="mt-3 font-mono text-[10px] tracking-[0.06em] text-mute">
          Arrastrá el slider o escribí el valor en g/kg. Cian = rango óptimo · Naranja = zona de riesgo.
        </p>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <DayColumn day="on" />
        <DayColumn day="off" />
      </div>

      <Panel block="macros" title="BALANCE SEMANAL · PROYECCIÓN">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Ingesta media" value={fmt0(t.kcalWeekly)} unit="kcal/d" />
          <Readout label="TDEE medio" value={fmt0(t.tdeeWeekly)} unit="kcal/d" />
          <Readout label="Balance" value={`${t.deltaWeeklyPct >= 0 ? '+' : ''}${fmt1(t.deltaWeeklyPct)}`} unit="%" tone={t.deltaWeeklyPct < -25 ? 'fire' : 'cyan'} />
          <Readout
            label="Proyección"
            value={`${t.weeklyKgProjection >= 0 ? '+' : ''}${fmt1(t.weeklyKgProjection)}`}
            unit="kg/sem"
            tone={Math.abs(t.weeklyKgProjection) > plan.profile.weightKg * 0.01 ? 'fire' : 'cyan'}
            sub={`${fmt1((Math.abs(t.weeklyKgProjection) / plan.profile.weightKg) * 100)}% del peso corporal`}
          />
        </div>
        <div className="mt-3 flex flex-col gap-1">
          <Cite c={CITES.carbs} />
          <Cite c={CITES.morton} />
        </div>
      </Panel>

      <div className="grid gap-4 xl:grid-cols-2">
        <Panel block="macros" title="REFEED" tone="fire" right={<BatteryCharging className="h-4 w-4 text-fire" />}>
          <p className="mb-4 text-[13px] leading-relaxed text-steel">
            Carga estratégica de carbohidratos (48 a 72 hs) para resensibilizar leptina y rellenar glucógeno sin acumular grasa.
          </p>
          <Toggle tone="fire" checked={refeed.enabled} onChange={(enabled) => setPeriodization({ refeed: { ...refeed, enabled } })} label="Programar refeed" />
          <div className={cx('mt-4 space-y-4 transition', !refeed.enabled && 'pointer-events-none opacity-40')}>
            <div>
              <Label>Duración</Label>
              <Segmented
                value={String(refeed.hours) as '48' | '72'}
                onChange={(h) => setPeriodization({ refeed: { ...refeed, hours: h === '48' ? 48 : 72 } })}
                tone="fire"
                size="sm"
                options={[
                  { value: '48', label: '48 h' },
                  { value: '72', label: '72 h' },
                ]}
              />
            </div>
            <Slider label="Carbohidratos del refeed" value={refeed.carbsGkg} min={5} max={12} step={0.5} suffix="g/kg" onChange={(carbsGkg) => setPeriodization({ refeed: { ...refeed, carbsGkg } })} />
            {t.refeedGrams && (
              <div className="tnum font-mono text-[11px] text-ink">
                {fmt0(t.refeedKcal!)} kcal/día · P{t.refeedGrams.p} C{t.refeedGrams.c} F{t.refeedGrams.f}
              </div>
            )}
          </div>
        </Panel>

        <Panel block="macros" title="DIET BREAK" tone="fire" right={<PauseCircle className="h-4 w-4 text-fire" />}>
          <p className="mb-4 text-[13px] leading-relaxed text-steel">
            Pausa en mantenimiento (7 a 14 días) para prevenir la ralentización metabólica tras un déficit prolongado (estudio MATADOR).
          </p>
          <Toggle tone="fire" checked={dietBreak.enabled} onChange={(enabled) => setPeriodization({ dietBreak: { ...dietBreak, enabled } })} label="Programar diet break" />
          <div className={cx('mt-4 space-y-3 transition', !dietBreak.enabled && 'pointer-events-none opacity-40')}>
            <Slider label="Duración" value={dietBreak.days} min={7} max={14} step={1} suffix="días" onChange={(days) => setPeriodization({ dietBreak: { ...dietBreak, days: Math.round(days) } })} />
            <div className="tnum font-mono text-[11px] text-ink">Mantenimiento ≈ {fmt0(t.tdeeWeekly)} kcal/día · proteína constante</div>
          </div>
          <div className="mt-3">
            <Cite c={CITES.matador} />
          </div>
        </Panel>
      </div>
    </div>
  );
}

/** Macros precalculados desde el perfil (sexo, peso, deporte y objetivo): un toque los copia a los deslizadores. */
function PrecalcStrip() {
  const plan = usePlanStore((s) => s.plan);
  const applyPrecalcMacros = usePlanStore((s) => s.applyPrecalcMacros);
  const pc = precalc(plan);
  const same = (['on', 'off'] as const).every((d) => (['p', 'c', 'f'] as const).every((k) => Math.abs(plan.periodization[d][k] - pc.gkg[d][k]) < 0.01));
  const g = (d: 'on' | 'off') => `P ${fmt1(pc.gkg[d].p)} · C ${fmt1(pc.gkg[d].c)} · G ${fmt1(pc.gkg[d].f)} g/kg (${fmt0(pc.kcal[d])} kcal)`;
  return (
    <div data-precalc-strip className="flex flex-wrap items-center gap-3 rounded-xl border border-[#A78BFA]/30 bg-[#A78BFA]/[0.06] px-4 py-3">
      <div className="min-w-0 flex-1">
        <div className="font-mono text-[9.5px] font-bold tracking-[0.16em] text-[#A78BFA]">PRECALCULADO DESDE EL PERFIL · {planLabel(pc.sel).toUpperCase()}</div>
        <div className="tnum mt-1 text-[12.5px] text-steel">
          <b className="text-fire">Entreno</b> {g('on')} · <b className="text-cyan-hud">Descanso</b> {g('off')}
        </div>
      </div>
      <button
        type="button"
        disabled={same}
        onClick={applyPrecalcMacros}
        className="rounded-lg border border-[#A78BFA]/50 px-3 py-2 text-[12.5px] font-semibold text-[#C4B5FD] hover:bg-[#A78BFA]/10 disabled:cursor-default disabled:border-line disabled:text-mute"
      >
        {same ? '✓ En uso' : 'Usar estos macros'}
      </button>
    </div>
  );
}

'use client';

import { useEffect, useMemo, useState } from 'react';
import { CoachJpLogo, CobrandAmp, NutrirCeLogo } from '@/components/hud/NutrirCe';
import { DEFAULT_NUTRITIONIST } from '@/lib/brand';
import {
  ALERGIAS,
  ANTOJOS,
  COCINA,
  DISCIPLINAS,
  emptyIntake,
  ENFOQUES,
  favoritosText,
  fichaText,
  fichaWaLink,
  INFUSIONES,
  NEAT,
  OBJETIVOS,
  PRESUPUESTO,
  stepErrors,
  SUENO,
  disciplinaText,
  type IntakeData,
} from '@/lib/intake';

/**
 * FORMULARIO PÚBLICO DE INGRESO (/ingreso): wizard de 5 pasos, mobile-first, que arma la ficha del alumno y la
 * manda por WhatsApp al coach (número en el link: /ingreso/?wa=549…, lo copia el Builder desde Publicar). Las
 * respuestas se guardan en el celular para seguir después si cierra el navegador.
 */
const KEY = 'cjp-ingreso-v1';
const GOLD = '#E5C378';
// Horarios sugeridos al empezar (Safari iOS muestra vacío un <input type="time"> sin valor): el alumno los ajusta.
const HORAS_SUGERIDAS = { despertar: '08:00', dormir: '23:30', desayuno: '09:00', almuerzo: '13:00', merienda: '18:00', cena: '21:30' } as const;
const freshIntake = (): IntakeData => ({ ...emptyIntake(), ...HORAS_SUGERIDAS });
const STEPS = ['Datos personales', 'Objetivo y deporte', 'Protocolo y alergias', 'Horarios reales', 'Gustos y estilo de vida'];

const inputCls =
  '!min-h-[48px] block w-full min-w-0 max-w-full box-border rounded-xl border border-white/10 bg-[#0E1420] px-3.5 text-[16px] text-white outline-none transition placeholder:text-[#64748B] focus:border-[#F97316]/70 focus:ring-2 focus:ring-[#F97316]/20';
const cx = (...c: (string | false | undefined)[]) => c.filter(Boolean).join(' ');
// Áreas de texto: misma estética, más altas y con padding vertical.
const textCls = `${inputCls.replace('!min-h-[48px] ', '')} py-3`;

function Field({ label, hint, error, children, opt }: { label: string; hint?: string; error?: string; children: React.ReactNode; opt?: boolean }) {
  return (
    <label className="block min-w-0 max-w-full">
      <span className="mb-1.5 flex items-baseline gap-2 text-[13px] font-semibold text-[#CBD5E1]">
        {label}
        {opt && <em className="text-[11px] font-normal not-italic text-[#64748B]">opcional</em>}
      </span>
      {children}
      {hint && !error && <span className="mt-1 block text-[11.5px] text-[#64748B]">{hint}</span>}
      {error && (
        <span className="mt-1 block text-[12px] font-semibold text-[#F97316]" data-field-error>
          {error}
        </span>
      )}
    </label>
  );
}

/** Hora: en Safari iOS un <input type="time"> tiene ancho propio y se ve vacío sin valor; acá ocupa su columna y, vacío, muestra «Elegir hora». */
function TimeInput({ value, onChange, name }: { value: string; onChange: (v: string) => void; name: string }) {
  return (
    <span className="relative block min-w-0 max-w-full">
      <input
        type="time"
        className={cx(inputCls, 'ingreso-time [color-scheme:dark]', !value && 'text-transparent')}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        name={name}
      />
      {!value && <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-[15px] text-[#64748B]">Elegir hora</span>}
    </span>
  );
}

function Chips({ options, value, onChange, multi, name }: { options: readonly string[]; value: string | string[]; onChange: (v: string | string[]) => void; multi?: boolean; name: string }) {
  const on = (o: string) => (multi ? (value as string[]).includes(o) : value === o);
  return (
    <div className="flex flex-wrap gap-2" role={multi ? 'group' : 'radiogroup'} aria-label={name}>
      {options.map((o) => (
        <button
          key={o}
          type="button"
          role={multi ? 'checkbox' : 'radio'}
          aria-checked={on(o)}
          data-chip={o}
          onClick={() => (multi ? onChange(on(o) ? (value as string[]).filter((x) => x !== o) : [...(value as string[]), o]) : onChange(o))}
          className={cx(
            'min-h-[44px] rounded-xl border px-3.5 py-2 text-left text-[14px] font-semibold transition',
            on(o) ? 'border-[#F97316] bg-[#F97316]/15 text-white' : 'border-white/10 bg-[#0E1420] text-[#94A3B8] hover:text-white',
          )}
        >
          {multi && <span className="mr-1.5">{on(o) ? '✓' : '+'}</span>}
          {o}
        </button>
      ))}
    </div>
  );
}

function CoBrand({ small }: { small?: boolean }) {
  const h = small ? 30 : 40;
  return (
    <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1" data-ingreso-cobrand>
      <span data-cobrand-first="nutrirce" className="-my-1">
        <NutrirCeLogo size={small ? 40 : 52} />
      </span>
      <CobrandAmp scale={small ? 0.8 : 1} className="mx-1" />
      <span className="flex items-center gap-2" data-cobrand-coach>
        <CoachJpLogo size={h} />
        <b className="text-[16px] tracking-[0.05em] text-white">
          COACH <span className="text-[#F97316]">JP</span>
        </b>
      </span>
    </div>
  );
}

export default function Ingreso() {
  const [d, setD] = useState<IntakeData>(freshIntake);
  const [step, setStep] = useState(0);
  const [tried, setTried] = useState<Record<number, boolean>>({});
  const [done, setDone] = useState(false);
  const [copied, setCopied] = useState('');
  const [coachWa, setCoachWa] = useState('');
  const [loaded, setLoaded] = useState(false);

  // Número del coach en el link (?wa=…) y respuestas guardadas en el celular.
  useEffect(() => {
    try {
      const q = new URLSearchParams(location.search);
      setCoachWa((q.get('wa') || q.get('c') || '').replace(/\D/g, ''));
    } catch {}
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw) as { d?: Partial<IntakeData>; step?: number; done?: boolean };
        if (saved.d) setD({ ...emptyIntake(), ...saved.d });
        if (typeof saved.step === 'number') setStep(Math.min(4, Math.max(0, saved.step)));
        if (saved.done) setDone(true);
      }
    } catch {}
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(KEY, JSON.stringify({ d, step, done, at: Date.now() }));
    } catch {}
  }, [d, step, done, loaded]);

  const up = <K extends keyof IntakeData>(k: K, v: IntakeData[K]) => setD((x) => ({ ...x, [k]: v }));
  const errors = tried[step] ? stepErrors(d, step) : {};
  const text = useMemo(() => fichaText(d), [d]);
  const top = () => {
    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {}
  };
  const next = () => {
    if (Object.keys(stepErrors(d, step)).length) {
      setTried((t) => ({ ...t, [step]: true }));
      setTimeout(() => document.querySelector('[data-field-error]')?.scrollIntoView({ block: 'center', behavior: 'smooth' }), 30);
      return;
    }
    if (step === 4) setDone(true);
    else setStep(step + 1);
    top();
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied('✓ Ficha copiada: pegala en el chat con tu coach.');
    } catch {
      const ta = document.getElementById('ficha-text') as HTMLTextAreaElement | null;
      ta?.select();
      setCopied('Seleccionamos el texto: mantené apretado y elegí «Copiar».');
    }
  };
  const n = DEFAULT_NUTRITIONIST.name;

  return (
    <div className="min-h-[100dvh] overflow-x-hidden bg-[#0B0F17] text-[#E2E8F0]" data-ingreso>
      <div className="pointer-events-none fixed inset-0 opacity-[0.35] [background-image:linear-gradient(rgba(255,255,255,.035)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,.035)_1px,transparent_1px)] [background-size:32px_32px]" />
      <main className="relative mx-auto w-full max-w-[560px] px-4 pb-[calc(env(safe-area-inset-bottom)+28px)] pt-[calc(env(safe-area-inset-top)+18px)]">
        <header className="text-center">
          <CoBrand />
          <p className="mt-2 text-[12.5px] leading-snug" style={{ color: GOLD }} data-ingreso-sub>
            Evaluación Inicial · Entrenamiento &amp; Nutrición · {n}
          </p>
        </header>

        {!done ? (
          <>
            {/* Progreso del wizard */}
            <div className="mt-5" data-progress>
              <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.14em]">
                <span className="text-[#F97316]">
                  Paso {step + 1} de 5
                </span>
                <span className="truncate pl-3 text-[#94A3B8]">{STEPS[step]}</span>
              </div>
              <div className="mt-2 grid grid-cols-5 gap-1.5">
                {STEPS.map((s, i) => (
                  <button
                    key={s}
                    type="button"
                    aria-label={`Ir al paso ${i + 1}: ${s}`}
                    disabled={i > step}
                    onClick={() => {
                      setStep(i);
                      top();
                    }}
                    className={cx('!min-h-0 h-2 rounded-full transition', i < step ? 'bg-[#E5C378]' : i === step ? 'bg-[#F97316]' : 'bg-white/10')}
                  />
                ))}
              </div>
            </div>

            <section className="mt-5 min-w-0 max-w-full space-y-4 overflow-x-hidden rounded-2xl border border-white/[0.08] bg-[#131B2A]/90 p-4 shadow-[0_20px_60px_-30px_rgba(0,0,0,.9)]" data-step={step + 1}>
              <h1 className="text-[19px] font-bold text-white">{STEPS[step]}</h1>

              {step === 0 && (
                <>
                  <Field label="Nombre y apellido" error={errors.nombre}>
                    <input className={inputCls} value={d.nombre} onChange={(e) => up('nombre', e.target.value)} autoComplete="name" name="nombre" />
                  </Field>
                  <Field label="Sexo biológico" error={errors.sexo}>
                    <Chips name="Sexo biológico" options={['Femenino', 'Masculino']} value={d.sexo} onChange={(v) => up('sexo', v as IntakeData['sexo'])} />
                  </Field>
                  <div className="grid grid-cols-2 gap-2.5 [&>*]:min-w-0">
                    <Field label="Edad" error={errors.edad}>
                      <input className={inputCls} value={d.edad} onChange={(e) => up('edad', e.target.value)} inputMode="numeric" name="edad" placeholder="años" />
                    </Field>
                    <Field label="Peso" error={errors.peso}>
                      <input className={inputCls} value={d.peso} onChange={(e) => up('peso', e.target.value)} inputMode="decimal" name="peso" placeholder="kg" />
                    </Field>
                    <Field label="Altura" error={errors.altura}>
                      <input className={inputCls} value={d.altura} onChange={(e) => up('altura', e.target.value)} inputMode="numeric" name="altura" placeholder="cm" />
                    </Field>
                    <Field label="% de grasa" opt error={errors.grasa}>
                      <input className={inputCls} value={d.grasa} onChange={(e) => up('grasa', e.target.value)} inputMode="decimal" name="grasa" placeholder="si lo sabés" />
                    </Field>
                  </div>
                  <Field label="Tu WhatsApp" hint="Con código de área, ej. 381 555-1234" error={errors.whatsapp}>
                    <input className={inputCls} value={d.whatsapp} onChange={(e) => up('whatsapp', e.target.value)} inputMode="tel" autoComplete="tel" name="whatsapp" />
                  </Field>
                  <Field label="Ciudad / país" opt>
                    <input className={inputCls} value={d.ciudad} onChange={(e) => up('ciudad', e.target.value)} name="ciudad" />
                  </Field>
                  <Field label="Email" opt error={errors.email}>
                    <input className={inputCls} value={d.email} onChange={(e) => up('email', e.target.value)} inputMode="email" autoComplete="email" name="email" />
                  </Field>
                </>
              )}

              {step === 1 && (
                <>
                  <Field label="Objetivo principal" error={errors.objetivo}>
                    <Chips name="Objetivo principal" options={OBJETIVOS} value={d.objetivo} onChange={(v) => up('objetivo', v as string)} />
                  </Field>
                  <Field label="Deporte / disciplina" hint="Podés elegir más de uno" error={errors.deportes}>
                    <Chips name="Deporte" multi options={DISCIPLINAS} value={d.deportes} onChange={(v) => up('deportes', v as string[])} />
                  </Field>
                  <Field label="Otro deporte" opt>
                    <input className={inputCls} value={d.deporteOtro} onChange={(e) => up('deporteOtro', e.target.value)} name="deporteOtro" placeholder="Ej. vóley, escalada" />
                  </Field>
                  <div className="grid grid-cols-2 gap-2.5 [&>*]:min-w-0">
                    <Field label="Días de entreno por semana" error={errors.dias}>
                      <select className={inputCls} value={d.dias} onChange={(e) => up('dias', e.target.value)} name="dias">
                        <option value="">Elegí</option>
                        {[1, 2, 3, 4, 5, 6, 7].map((x) => (
                          <option key={x} value={x}>
                            {x}
                          </option>
                        ))}
                      </select>
                    </Field>
                    <Field label="Duración por sesión" error={errors.duracion}>
                      <select className={inputCls} value={d.duracion} onChange={(e) => up('duracion', e.target.value)} name="duracion">
                        <option value="">Elegí</option>
                        {[30, 45, 60, 75, 90, 120].map((x) => (
                          <option key={x} value={x}>
                            {x} min
                          </option>
                        ))}
                      </select>
                    </Field>
                  </div>
                  <Field label="Horario habitual de entreno" error={errors.horario}>
                    <TimeInput value={d.horario} onChange={(v) => up('horario', v)} name="horario" />
                  </Field>
                  <Field label="Actividad fuera del gimnasio (trabajo y día a día)" error={errors.neat}>
                    <Chips name="NEAT" options={NEAT} value={d.neat} onChange={(v) => up('neat', v as string)} />
                  </Field>
                  <Field label="Lesiones, molestias o condiciones médicas" opt>
                    <textarea className={cx(textCls, '!min-h-[84px]')} value={d.lesiones} onChange={(e) => up('lesiones', e.target.value)} name="lesiones" placeholder="Ej. hombro derecho, hipotiroidismo" />
                  </Field>
                </>
              )}

              {step === 2 && (
                <>
                  <Field label="Enfoque alimentario preferido" error={errors.enfoque}>
                    <Chips name="Enfoque" options={ENFOQUES} value={d.enfoque} onChange={(v) => up('enfoque', v as string)} />
                  </Field>
                  <Field label="Alergias o intolerancias" hint="Si no tenés ninguna, dejalo vacío">
                    <Chips name="Alergias" multi options={ALERGIAS} value={d.alergias} onChange={(v) => up('alergias', v as string[])} />
                  </Field>
                  <Field label="Medicación" opt>
                    <input className={inputCls} value={d.medicacion} onChange={(e) => up('medicacion', e.target.value)} name="medicacion" />
                  </Field>
                  <Field label="Suplementos que tomás" opt>
                    <input className={inputCls} value={d.suplementos} onChange={(e) => up('suplementos', e.target.value)} name="suplementos" placeholder="Ej. creatina 5 g, whey, magnesio" />
                  </Field>
                  <Field label="Comentarios digestivos" opt>
                    <textarea className={cx(textCls, '!min-h-[84px]')} value={d.digestivo} onChange={(e) => up('digestivo', e.target.value)} name="digestivo" placeholder="Ej. hinchazón con legumbres, reflujo" />
                  </Field>
                </>
              )}

              {step === 3 && (
                <>
                  <div className="grid grid-cols-2 gap-2.5 [&>*]:min-w-0">
                    <Field label="Me despierto" error={errors.despertar}>
                      <TimeInput value={d.despertar} onChange={(v) => up('despertar', v)} name="despertar" />
                    </Field>
                    <Field label="Me acuesto" error={errors.dormir}>
                      <TimeInput value={d.dormir} onChange={(v) => up('dormir', v)} name="dormir" />
                    </Field>
                  </div>
                  <Field label="¿Querés colación de media mañana?" error={errors.colacion}>
                    <Chips name="Colación de media mañana" options={['Sí', 'No']} value={d.colacion} onChange={(v) => up('colacion', v as IntakeData['colacion'])} />
                  </Field>
                  <Field
                    label="Comidas por día que te resultan cómodas"
                    opt
                    hint={
                      d.colacion === 'No'
                        ? Number(d.comidas) > 4
                          ? `Sin colación de media mañana: las ${d.comidas} comidas se reparten entre la tarde y la noche.`
                          : 'Sin colación de media mañana: 4 comidas principales (desayuno, almuerzo, merienda y cena).'
                        : undefined
                    }
                  >
                    <Chips name="Comidas por día" options={['3', '4', '5', '6']} value={d.comidas} onChange={(v) => up('comidas', v as string)} />
                  </Field>
                  <div className="grid grid-cols-2 gap-2.5 [&>*]:min-w-0">
                    {(
                      [
                        ['desayuno', 'Desayuno'],
                        ['almuerzo', 'Almuerzo'],
                        ['merienda', 'Merienda'],
                        ['cena', 'Cena'],
                      ] as const
                    ).map(([k, l]) => (
                      <Field key={k} label={l} error={errors[k]} opt={k === 'merienda'}>
                        <TimeInput value={d[k]} onChange={(v) => up(k, v)} name={k} />
                      </Field>
                    ))}
                  </div>
                  <Field label="Agua por día (litros)" opt>
                    <Chips name="Agua" options={['1', '1.5', '2', '2.5', '3', '3.5+']} value={d.agua} onChange={(v) => up('agua', v as string)} />
                  </Field>
                  <Field label="Infusiones habituales" opt>
                    <Chips name="Infusiones" multi options={INFUSIONES} value={d.infusiones} onChange={(v) => up('infusiones', v as string[])} />
                  </Field>
                  <Field label="Momento de mayor hambre o antojos" opt>
                    <Chips
                      name="Hambre y antojos"
                      multi
                      options={ANTOJOS}
                      value={d.antojos}
                      onChange={(v) => {
                        const a = v as string[];
                        // «No tengo» excluye a los demás (y elegir otro lo saca).
                        up('antojos', a.includes('No tengo') && !d.antojos.includes('No tengo') ? ['No tengo'] : a.filter((x) => x !== 'No tengo' || a.length === 1));
                      }}
                    />
                  </Field>
                  <Field label="Calidad de sueño y estrés" opt>
                    <Chips name="Sueño y estrés" options={SUENO} value={d.sueno} onChange={(v) => up('sueno', v as IntakeData['sueno'])} />
                  </Field>
                </>
              )}

              {step === 4 && (
                <>
                  <p className="-mt-1 text-[13px] text-[#94A3B8]">Tus favoritos por grupo (separados por coma): los usamos para armar tu plan.</p>
                  {(
                    [
                      ['favProteinas', 'Proteínas', 'Ej. pollo, carne, huevo, atún'],
                      ['favCarbos', 'Carbohidratos', 'Ej. arroz, papa, avena, pan'],
                      ['favFrutas', 'Frutas y verduras', 'Ej. banana, manzana, zapallo'],
                      ['favGrasas', 'Grasas y snacks', 'Ej. palta, maní, chocolate 70 %'],
                    ] as const
                  ).map(([k, l, ph]) => (
                    <Field key={k} label={l} opt>
                      <input className={inputCls} value={d[k]} onChange={(e) => up(k, e.target.value)} name={k} placeholder={ph} />
                    </Field>
                  ))}
                  <Field label="Alimentos que NO comés o no te gustan" hint="Los sacamos del plan" opt>
                    <textarea className={cx(textCls, '!min-h-[84px]')} value={d.noCome} onChange={(e) => up('noCome', e.target.value)} name="noCome" />
                  </Field>
                  <Field label="¿Cocinás?" opt>
                    <Chips name="Cocina" options={COCINA} value={d.cocina} onChange={(v) => up('cocina', v as string)} />
                  </Field>
                  <Field label="Presupuesto" opt>
                    <Chips name="Presupuesto" options={PRESUPUESTO} value={d.presupuesto} onChange={(v) => up('presupuesto', v as string)} />
                  </Field>
                  <Field label="Comidas afuera / salidas por semana" opt>
                    <Chips name="Salidas" options={['0', '1', '2', '3', '4+']} value={d.salidas} onChange={(v) => up('salidas', v as string)} />
                  </Field>
                  <Field label="Nota para tu coach y tu nutricionista" opt>
                    <textarea className={cx(textCls, '!min-h-[96px]')} value={d.notas} onChange={(e) => up('notas', e.target.value)} name="notas" />
                  </Field>
                </>
              )}
            </section>

            <div className="mt-4 flex gap-2.5">
              {step > 0 && (
                <button
                  type="button"
                  data-prev
                  onClick={() => {
                    setStep(step - 1);
                    top();
                  }}
                  className="min-h-[52px] flex-1 rounded-xl border border-white/10 text-[15px] font-semibold text-[#CBD5E1]"
                >
                  ← Atrás
                </button>
              )}
              <button type="button" data-next onClick={next} className="min-h-[52px] flex-[2] rounded-xl bg-[#F97316] text-[15.5px] font-bold text-white shadow-[0_10px_30px_-12px_rgba(249,115,22,.9)] active:scale-[.99]">
                {step === 4 ? 'Ver mi ficha y enviar' : 'Siguiente →'}
              </button>
            </div>
            <p className="mt-3 text-center text-[11.5px] text-[#64748B]" data-autosave>
              🔒 Tus respuestas se guardan en este celular: si cerrás, seguís después desde acá.
            </p>
          </>
        ) : (
          <section className="mt-5 space-y-3" data-done>
            <div className="rounded-2xl border border-[#E5C378]/40 bg-[#131B2A]/90 p-4">
              <div className="text-[11px] font-bold uppercase tracking-[0.16em]" style={{ color: GOLD }}>
                Ficha lista
              </div>
              <h1 className="mt-1 text-[20px] font-bold text-white">¡Gracias, {d.nombre.split(' ')[0] || 'campeón'}!</h1>
              <p className="mt-1 text-[13.5px] text-[#94A3B8]">Revisá el resumen y mandala por WhatsApp. Con esto armamos tu plan de entrenamiento y nutrición.</p>
              <dl className="mt-3 grid grid-cols-2 gap-2 text-[13px]" data-summary>
                {(
                  [
                    ['Datos', `${d.sexo} · ${d.edad} años · ${d.peso} kg · ${d.altura} cm${d.grasa.trim() ? ` · ${d.grasa.trim().replace(/\s*%$/, '')} % grasa` : ''}`],
                    ['Objetivo', d.objetivo],
                    ['Deporte', `${disciplinaText(d)} · ${d.dias} días · ${d.duracion} min`],
                    ['Enfoque', `${d.enfoque}${d.alergias.length ? ` · ${d.alergias.join(', ')}` : ''}`],
                    ['Horarios', `${d.despertar}–${d.dormir} · colación ${d.colacion.toLowerCase()}${d.sueno ? ` · sueño ${d.sueno.toLowerCase()}` : ''}${d.antojos.length ? ` · antojos: ${d.antojos.join(', ').toLowerCase()}` : ''}`],
                    ['Favoritos', favoritosText(d) || '—'],
                  ] as const
                ).map(([k, v], i) => (
                  <div key={k} className={cx('min-w-0 rounded-xl border border-white/[0.06] bg-[#0E1420] p-2.5', i >= 4 && 'col-span-2')}>
                    <dt className="text-[10.5px] font-bold uppercase tracking-[0.12em] text-[#64748B]">{k}</dt>
                    <dd className="mt-0.5 break-words text-[#E2E8F0]">{v}</dd>
                  </div>
                ))}
              </dl>
            </div>
            <a
              href={fichaWaLink(d, coachWa)}
              target="_blank"
              rel="noopener"
              data-send-wa
              className="flex min-h-[56px] w-full items-center justify-center rounded-xl bg-[#22C55E] px-4 text-center text-[16px] font-bold text-[#0B0F17] shadow-[0_10px_30px_-12px_rgba(34,197,94,.9)]"
            >
              Enviar ficha a Coach JP por WhatsApp
            </a>
            <button type="button" data-copy onClick={copy} className="min-h-[52px] w-full rounded-xl border border-[#E5C378]/50 text-[15px] font-semibold" style={{ color: GOLD }}>
              Copiar texto de la ficha
            </button>
            {copied && (
              <p className="text-center text-[12.5px] text-[#4ADE80]" data-copied>
                {copied}
              </p>
            )}
            <details className="rounded-xl border border-white/[0.08] bg-[#131B2A]/80 p-3">
              <summary className="cursor-pointer text-[13px] font-semibold text-[#CBD5E1]">Ver el texto que se envía</summary>
              <textarea id="ficha-text" readOnly value={text} className="mt-2 h-64 w-full resize-none rounded-lg border border-white/10 bg-[#0B0F17] p-2.5 font-mono text-[11.5px] leading-relaxed text-[#CBD5E1]" data-ficha-text />
            </details>
            <button
              type="button"
              data-edit
              onClick={() => {
                setDone(false);
                setStep(0);
                top();
              }}
              className="min-h-[48px] w-full text-[13.5px] font-semibold text-[#94A3B8] underline-offset-4 hover:underline"
            >
              ← Corregir mis respuestas
            </button>
          </section>
        )}

        <footer className="mt-8 border-t border-white/[0.06] pt-4 text-center" data-ingreso-footer>
          <CoBrand small />
          <p className="mt-2 text-[11px] leading-snug text-[#64748B]">
            NutrirCe &amp; Coach JP High Performance System · {n} ({DEFAULT_NUTRITIONIST.specialty})
          </p>
        </footer>
      </main>
    </div>
  );
}

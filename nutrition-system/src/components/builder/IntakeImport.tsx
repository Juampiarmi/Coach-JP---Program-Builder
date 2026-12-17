'use client';

import { useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import { ClipboardPaste, Copy, FileInput, Link2, Send, X } from 'lucide-react';
import { BASE_PATH } from '@/lib/cloud/config';
import { normalizePhone } from '@/lib/coachContact';
import { applyIntake, parseFicha } from '@/lib/intake';
import { usePlanStore } from '@/store/usePlanStore';
import { cx } from '../hud/primitives';

/** Link público del formulario de ingreso con el WhatsApp del coach (la ficha le llega directo a ese número). */
export function ingresoLink(phone: string) {
  const origin = typeof location !== 'undefined' ? location.origin : '';
  const wa = normalizePhone(phone);
  return `${origin}${BASE_PATH}/ingreso/${wa ? `?wa=${wa}` : ''}`;
}

/** Link del formulario de ingreso: copiar o mandarlo por WhatsApp al alumno nuevo. */
export function IntakeLinkCard({ className }: { className?: string }) {
  const phone = usePlanStore((s) => s.coachPhone);
  const [msg, setMsg] = useState('');
  const link = ingresoLink(phone);
  const invite = `¡Hola! Para armar tu plan de entrenamiento y nutrición completá esta ficha de ingreso (5 pasos cortos, desde el celular). Al final se envía sola por WhatsApp: ${link}`;
  return (
    <div className={cx('rounded-lg border border-[#E5C378]/35 bg-[#E5C378]/[0.05] p-3', className)} data-intake-link>
      <div className="flex items-center gap-2 text-[12.5px] font-semibold text-[#E5C378]">
        <Link2 className="h-4 w-4" /> Formulario de ingreso para alumnos nuevos
      </div>
      <div className="mt-1.5 break-all rounded-md border border-line bg-carbon px-2.5 py-1.5 font-mono text-[11.5px] text-steel" data-intake-url>
        {link}
      </div>
      {!normalizePhone(phone) && <p className="mt-1 text-[11.5px] text-gold">Cargá tu WhatsApp de coach en Publicar para que la ficha te llegue directo (si no, el alumno elige a quién mandarla).</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        <button
          type="button"
          data-intake-copy
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(link);
              setMsg('✓ Link copiado');
            } catch {
              setMsg('Copialo desde el recuadro');
            }
          }}
          className="flex min-h-[36px] items-center gap-1.5 rounded-md border border-line px-3 text-[12px] font-semibold text-steel hover:text-ink"
        >
          <Copy className="h-3.5 w-3.5" /> Copiar link
        </button>
        <a href={`https://wa.me/?text=${encodeURIComponent(invite)}`} target="_blank" rel="noopener" className="flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#22C55E]/50 px-3 text-[12px] font-semibold text-[#4ADE80] hover:bg-[#22C55E]/10">
          <Send className="h-3.5 w-3.5" /> Mandárselo por WhatsApp
        </a>
        {msg && <span className="self-center text-[11.5px] text-cyan-hud">{msg}</span>}
      </div>
    </div>
  );
}

/** «Importar ficha de ingreso»: pegar el mensaje de WhatsApp, revisar y cargar en un clic. */
export function IntakeImportButton() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button
        type="button"
        data-intake-import
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 rounded-lg border border-[#E5C378]/50 px-3 py-2 text-[12.5px] font-bold text-[#E5C378] hover:bg-[#E5C378]/10"
      >
        <FileInput className="h-4 w-4" /> Importar ficha de ingreso
      </button>
      {open && <IntakeImportModal onClose={() => setOpen(false)} />}
    </>
  );
}

function IntakeImportModal({ onClose }: { onClose: () => void }) {
  const plan = usePlanStore((s) => s.plan);
  const importIntake = usePlanStore((s) => s.importIntake);
  const [text, setText] = useState('');
  const [mode, setMode] = useState<'new' | 'active'>('new');
  const [done, setDone] = useState('');
  const parsed = useMemo(() => (text.trim() ? parseFicha(text) : null), [text]);
  const preview = useMemo(() => (parsed ? applyIntake(plan, parsed.data).changes : []), [parsed, plan]);
  const paste = async () => {
    try {
      setText(await navigator.clipboard.readText());
    } catch {
      /* el navegador no deja leer el portapapeles: se pega a mano */
    }
  };
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 backdrop-blur-sm sm:items-center sm:p-6" role="dialog" aria-modal="true" aria-label="Importar ficha de ingreso" onClick={onClose}>
      <div data-intake-modal className="flex max-h-[92dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl border border-line bg-panel shadow-2xl sm:rounded-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start gap-3 border-b border-line px-4 py-3">
          <div className="min-w-0 flex-1">
            <div className="font-mono text-[10px] font-bold tracking-[0.14em] text-[#E5C378]">FICHA DE INGRESO · NUTRIRCE &amp; COACH JP</div>
            <div className="text-[13px] text-steel">Pegá el mensaje que te mandó el alumno por WhatsApp: se cargan perfil, objetivo, deporte, alergias, protocolo, horarios y gustos.</div>
          </div>
          <button type="button" onClick={onClose} aria-label="Cerrar" className="p-1.5 text-steel hover:text-ink">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-4 py-3">
          {!done ? (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <button type="button" onClick={paste} className="flex min-h-[36px] items-center gap-1.5 rounded-md border border-line px-3 text-[12px] font-semibold text-steel hover:text-ink">
                  <ClipboardPaste className="h-3.5 w-3.5" /> Pegar del portapapeles
                </button>
                <span className="text-[11.5px] text-mute">o pegalo acá abajo (Ctrl/⌘ + V)</span>
              </div>
              <textarea
                data-intake-text
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder="--- FICHA DE INGRESO NUTRIRCE & COACH JP --- …"
                className="h-40 w-full resize-y rounded-lg border border-line bg-carbon p-2.5 font-mono text-[12px] text-ink outline-none focus:border-[#E5C378]/60"
              />
              {text.trim() && !parsed && <p className="text-[12.5px] text-fire" data-intake-error>No encontramos una ficha en el texto: tiene que incluir desde «--- FICHA DE INGRESO …» hasta «--- FIN FICHA ---».</p>}
              {parsed && (
                <>
                  <div className="rounded-lg border border-line bg-carbon p-3" data-intake-preview>
                    <div className="mb-1.5 font-mono text-[10px] font-bold tracking-[0.12em] text-mute">SE VA A CARGAR</div>
                    <dl className="grid gap-x-4 gap-y-1 text-[12.5px] sm:grid-cols-2">
                      {preview.map((c) => (
                        <div key={c.label} className="flex min-w-0 gap-2">
                          <dt className="flex-none text-mute">{c.label}:</dt>
                          <dd className="min-w-0 break-words text-ink">{c.value}</dd>
                        </div>
                      ))}
                    </dl>
                  </div>
                  <div className="grid gap-2 sm:grid-cols-2" role="radiogroup" aria-label="Dónde cargar la ficha">
                    {(
                      [
                        ['new', 'Alumno nuevo', `Crea «${parsed.data.nombre || 'Alumno'}» en tu base`],
                        ['active', 'Actualizar al alumno activo', `Reemplaza los datos de ${plan.profile.name}`],
                      ] as const
                    ).map(([v, t, sub]) => (
                      <button key={v} type="button" role="radio" aria-checked={mode === v} data-intake-mode={v} onClick={() => setMode(v)} className={cx('rounded-lg border px-3 py-2 text-left', mode === v ? 'border-[#E5C378] bg-[#E5C378]/10' : 'border-line hover:border-line2')}>
                        <div className="text-[13px] font-semibold text-ink">{t}</div>
                        <div className="text-[11.5px] text-steel">{sub}</div>
                      </button>
                    ))}
                  </div>
                </>
              )}
              <IntakeLinkCard />
            </>
          ) : (
            <div className="space-y-2" data-intake-done>
              <p className="text-[14px] font-semibold text-[#4ADE80]">✓ Ficha de {done} cargada.</p>
              <p className="text-[12.5px] text-steel">
                Revisá el perfil y los horarios en la pestaña Alumno. Siguiente paso: <b className="text-ink">Nuevo plan / Asignar rápido</b> o <b className="text-ink">Armar plan completo</b> desde el Banco: ya respetan sus alergias, su protocolo, sus horarios y la colación de media mañana.
              </p>
            </div>
          )}
        </div>
        <div className="flex gap-2 border-t border-line px-4 py-3 pb-[calc(env(safe-area-inset-bottom)+12px)]">
          <button type="button" onClick={onClose} className="min-h-[44px] flex-1 rounded-lg border border-line text-[13px] text-steel hover:text-ink">
            {done ? 'Listo' : 'Cancelar'}
          </button>
          {!done && (
            <button
              type="button"
              data-intake-apply
              disabled={!parsed}
              onClick={() => parsed && setDone(importIntake(parsed.data, mode))}
              className="min-h-[44px] flex-[2] rounded-lg bg-[#E5C378] text-[13.5px] font-bold text-carbon enabled:hover:brightness-110 disabled:opacity-40"
            >
              Cargar ficha en un clic
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

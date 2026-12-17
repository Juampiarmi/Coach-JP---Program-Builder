'use client';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ExternalLink, KeyRound, Loader2, ShieldAlert, X } from 'lucide-react';
import { diagnoseKey, type DiagStep } from '@/lib/ai/copyAI';
import { cleanKey, looksLikeGeminiKey } from '@/lib/ai/errors';
import { ErrorNote } from './ErrorNote';
import { VoiceSettings } from './VoiceSettings';
import { HotelKitSettings } from './HotelKit';
import { aiReady, GEMINI_MODELS, IMAGE_MODELS, useAi, useAiUi, type GeminiModel, type ImageModel } from '@/lib/ai/settings';
import { Btn, Field, Segmented, inputCls } from './ui';

/** Modal global de Configuración: se monta una vez en el estudio y lo abre useAiUi().show(). */
export function SettingsModal() {
  const open = useAiUi((s) => s.open);
  if (!open) return null;
  return <SettingsDialog />;
}

function SettingsDialog() {
  const notice = useAiUi((s) => s.notice);
  const onClose = useAiUi((s) => s.close);
  const ai = useAi();
  const [show, setShow] = useState(false);
  const [test, setTest] = useState<{ state: 'idle' | 'busy' | 'done'; steps?: DiagStep[] }>({ state: 'idle' });

  // diagnóstico paso a paso con pedidos reales a Google; nunca bloquea la app si algo falla
  const run = async () => {
    setTest({ state: 'busy' });
    try {
      setTest({ state: 'done', steps: await diagnoseKey(ai.geminiKey, ai.geminiModel, ai.imageModel) });
    } catch (e) {
      setTest({ state: 'done', steps: [{ label: 'Conexión', ok: false, detail: (e as Error).message }] });
    }
  };
  // Escape cierra el modal
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [onClose]);
  const allOk = test.steps?.every((s) => s.ok !== false);

  const model = GEMINI_MODELS.find((m) => m.id === ai.geminiModel) ?? GEMINI_MODELS[0];

  // portal al body: el header tiene backdrop-filter y recortaría un modal fijo anidado
  return createPortal(
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4 backdrop-blur-sm" onClick={onClose}>
      <div className="scroll-thin max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-2xl bg-carbon p-5 ring-1 ring-white/10" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xs font-bold uppercase tracking-[0.25em] text-white">Configuración</h2>
          <button onClick={onClose} className="text-white/50 hover:text-white" aria-label="Cerrar">
            <X className="h-5 w-5" />
          </button>
        </div>

        {notice && (
          <div className="mb-4 rounded-xl bg-neon/10 p-3 text-[12.5px] leading-snug text-white ring-1 ring-neon/50">
            <b className="text-neon">Falta un paso:</b> {notice}
          </div>
        )}
        {!notice && <HotelKitSettings />}
        <h3 className="mb-1 flex items-center gap-2 text-sm font-semibold text-white">
          <KeyRound className="h-4 w-4 text-neon" /> Copys con IA · Google Gemini
        </h3>
        <p className="mb-4 text-[12px] leading-snug text-white/55">
          Con una API key de Gemini, el Módulo B escribe cada pieza en vivo con la voz de GEA. Sin key, sigue usando el banco de copys de la marca.
        </p>

        <div className="space-y-3">
          <Field label="API Key de Google Gemini">
            <div className="flex gap-1">
              <input
                type={show ? 'text' : 'password'}
                autoFocus={!!notice}
                autoComplete="off"
                spellCheck={false}
                className={`${inputCls} font-mono text-xs`}
                placeholder="AIza…"
                value={ai.geminiKey}
                onChange={(e) => {
                  // sin espacios, saltos de línea ni comillas pegadas por accidente
                  ai.set({ geminiKey: cleanKey(e.target.value) });
                  setTest({ state: 'idle' });
                }}
              />
              <Btn onClick={() => setShow(!show)} className="shrink-0">
                {show ? 'Ocultar' : 'Ver'}
              </Btn>
            </div>
          </Field>
          <a
            href="https://aistudio.google.com/app/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[11px] text-neon hover:underline"
          >
            Obtener una API key en Google AI Studio <ExternalLink className="h-3 w-3" />
          </a>

          <Field label="Modelo">
            <Segmented
              value={ai.geminiModel}
              onChange={(geminiModel: GeminiModel) => {
                ai.set({ geminiModel });
                setTest({ state: 'idle' });
              }}
              options={GEMINI_MODELS.map((m) => ({ value: m.id, label: m.name, title: m.hint }))}
            />
            <span className="mt-1 block text-[11px] text-white/45">{model.hint}</span>
          </Field>

          <Field label="Modelo para fondos (imágenes)">
            <select
              className={inputCls}
              value={ai.imageModel}
              onChange={(e) => ai.set({ imageModel: e.target.value as ImageModel })}
            >
              {IMAGE_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name} · {m.id}
                </option>
              ))}
            </select>
            <span className="mt-1 block text-[11px] text-white/45">{IMAGE_MODELS.find((m) => m.id === ai.imageModel)?.hint}</span>
          </Field>

          <label className="flex items-center gap-2 text-[12px] text-white/75">
            <input type="checkbox" checked={ai.enabled} onChange={(e) => ai.set({ enabled: e.target.checked })} className="accent-[#FF2E88]" />
            Usar IA por defecto al generar copys
          </label>

          <div className="flex items-center gap-2">
            <Btn variant="primary" onClick={run} disabled={!aiReady(ai) || test.state === 'busy'}>
              {test.state === 'busy' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />} Probar conexión
            </Btn>
            {ai.geminiKey && (
              <Btn
                variant="danger"
                onClick={() => {
                  ai.set({ geminiKey: '' });
                  setTest({ state: 'idle' });
                }}
              >
                Borrar key
              </Btn>
            )}
          </div>
          {ai.geminiKey && !looksLikeGeminiKey(ai.geminiKey) && (
            <p className="text-[11px] leading-snug text-amber-200/90">
              Ojo: las keys de la Gemini API empiezan con “AIza” y tienen 39 caracteres (esta tiene {ai.geminiKey.length}).
            </p>
          )}
          {test.state === 'done' && test.steps && (
            <div className={`space-y-2 rounded-xl p-3 ring-1 ${allOk ? 'bg-emerald-500/10 ring-emerald-400/30' : 'bg-white/[0.03] ring-white/10'}`}>
              <div className={`text-[12px] font-semibold ${allOk ? 'text-emerald-200' : 'text-white'}`}>
                {allOk ? 'Todo en orden: la key funciona con texto e imágenes.' : 'Diagnóstico de la key'}
              </div>
              {test.steps.map((st, i, all) => {
                // si el motivo es el mismo que el del paso anterior, no se repite el recuadro
                const same = !!st.error && all.slice(0, i).some((x) => x.error?.technical === st.error?.technical);
                return (
                <div key={st.label}>
                  <div className="flex items-start gap-2 text-[12px]">
                    <span className={st.ok ? 'text-emerald-300' : st.ok === false ? 'text-red-300' : 'text-white/40'}>{st.ok ? '✓' : st.ok === false ? '✗' : '·'}</span>
                    <span className="text-white/85">
                      <b>{st.label}:</b> {st.ok || !st.error ? st.detail : ''}
                    </span>
                  </div>
                  {st.error && !same && (
                    <div className="ml-5 mt-1">
                      <ErrorNote error={st.error} compact />
                    </div>
                  )}
                  {same && <div className="ml-5 text-[11px] text-white/45">Mismo motivo que arriba.</div>}
                </div>
                );
              })}
              <p className="text-[10.5px] text-white/40">
                Origen de esta app: <code className="text-white/60">{typeof window !== 'undefined' ? window.location.origin : ''}</code> (agregalo si la key tiene restricción de sitios web).
              </p>
            </div>
          )}

          <div className="flex gap-2 rounded-lg bg-white/[0.03] p-3 text-[11px] leading-snug text-white/50 ring-1 ring-white/5">
            <ShieldAlert className="h-4 w-4 shrink-0 text-amber-300" />
            <span>
              La key se guarda solo en este navegador (no entra en los respaldos JSON) y se envía directo a Google. Como es una key de pago, restringila en Google Cloud a la API de Gemini y a los sitios donde publiquen la app, fijá un presupuesto con alertas y no la cargues en equipos compartidos.
            </span>
          </div>
          <VoiceSettings />
        </div>
      </div>
    </div>,
    document.body,
  );
}

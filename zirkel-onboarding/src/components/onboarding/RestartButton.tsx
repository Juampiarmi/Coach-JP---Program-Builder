import { RotateCcw } from 'lucide-react';
import { useState } from 'react';

const BUTTON = 'focus-gold min-h-11 cursor-pointer rounded-lg px-4 font-medium transition-colors';

export function RestartButton({ onRestart }: { onRestart: () => void }) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <button type="button" onClick={() => setConfirming(true)} className={`${BUTTON} flex items-center gap-2 text-slate-300 hover:text-white`}>
        <RotateCcw aria-hidden className="size-4" />
        Iniciar nuevo onboarding
      </button>
    );
  }
  return (
    <div role="group" aria-label="Confirmar nuevo onboarding" className="flex flex-wrap items-center justify-center gap-3">
      <p className="text-slate-300">Se van a borrar todas las respuestas de este dispositivo.</p>
      <div className="flex gap-2">
        <button type="button" autoFocus onClick={() => setConfirming(false)} className={`${BUTTON} border border-slate-700 text-slate-200 hover:border-slate-500`}>
          Cancelar
        </button>
        <button type="button" onClick={onRestart} className={`${BUTTON} bg-red-400 text-ink hover:bg-red-300`}>
          Borrar y empezar
        </button>
      </div>
    </div>
  );
}

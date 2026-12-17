'use client';
import { ExternalLink } from 'lucide-react';
import { AiError } from '@/lib/ai/errors';

/** Error de IA legible: qué pasó, qué hacer, enlace al lugar exacto y el código técnico de Google. */
export function ErrorNote({ error, compact }: { error: unknown; compact?: boolean }) {
  if (!error) return null;
  const e = error instanceof AiError ? error : null;
  const msg = error instanceof Error ? error.message : String(error);
  return (
    <div className={`rounded-lg bg-red-500/10 ring-1 ring-red-400/30 ${compact ? 'p-2' : 'p-2.5'} text-[12px] leading-snug text-red-100`}>
      <div className="font-semibold">{msg}</div>
      {e?.hint && <div className="mt-1 text-red-100/85">{e.hint}</div>}
      {e?.link && (
        <a href={e.link.href} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-neon hover:underline">
          {e.link.label} <ExternalLink className="h-3 w-3" />
        </a>
      )}
      {e?.technical && (
        <details className="mt-1.5">
          <summary className="cursor-pointer text-[10.5px] text-red-200/70">Detalle técnico de Google</summary>
          <code className="mt-1 block break-words font-mono text-[10.5px] text-red-200/80">{e.technical}</code>
        </details>
      )}
    </div>
  );
}

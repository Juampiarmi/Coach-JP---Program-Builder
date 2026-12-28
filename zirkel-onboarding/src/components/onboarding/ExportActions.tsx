import { Check, Copy, Download, MessageCircle, TriangleAlert } from 'lucide-react';
import { useEffect, useState } from 'react';
import { copyText, downloadFile } from '@/lib/browser';

interface Props {
  markdown: string;
  json: string;
  fileName: string;
  whatsappUrl: string;
}

const BUTTON = 'focus-gold flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-center font-semibold transition-colors';
const SECONDARY = `${BUTTON} border border-slate-700 bg-surface text-slate-100 hover:border-slate-500`;

export function ExportActions({ markdown, json, fileName, whatsappUrl }: Props) {
  const [copyStatus, setCopyStatus] = useState<'idle' | 'ok' | 'error'>('idle');

  useEffect(() => {
    if (copyStatus === 'idle') return;
    const timer = setTimeout(() => setCopyStatus('idle'), 3000);
    return () => clearTimeout(timer);
  }, [copyStatus]);

  const copyLabel = {
    idle: 'Copiar Blueprint (Markdown)',
    ok: 'Blueprint copiado',
    error: 'No se pudo copiar',
  }[copyStatus];
  const CopyIcon = { idle: Copy, ok: Check, error: TriangleAlert }[copyStatus];

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <a href={whatsappUrl} target="_blank" rel="noopener noreferrer" className={`${BUTTON} bg-gold text-ink hover:bg-[#f0d596] sm:col-span-2`}>
        <MessageCircle aria-hidden className="size-5" />
        Enviar resumen por WhatsApp
      </a>
      <button
        type="button"
        onClick={async () => setCopyStatus((await copyText(markdown)) ? 'ok' : 'error')}
        className={copyStatus === 'ok' ? `${BUTTON} border border-cyan bg-cyan/10 text-cyan` : SECONDARY}
      >
        <CopyIcon aria-hidden className="size-5" />
        <span aria-live="polite">{copyLabel}</span>
      </button>
      <button type="button" onClick={() => downloadFile(fileName, json, 'application/json')} className={SECONDARY}>
        <Download aria-hidden className="size-5" />
        Descargar JSON
      </button>
    </div>
  );
}

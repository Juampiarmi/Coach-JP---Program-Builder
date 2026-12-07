'use client';
import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Zap, Clapperboard, Download, Grid3x3, Images, Loader2, RefreshCcw, Redo2, Settings, Smartphone, Undo2 } from 'lucide-react';
import { findConflicts, fitIntoSafe } from '@/lib/canvas/safe';
import { useAiUi } from '@/lib/ai/settings';
import { hasMotion } from '@/lib/motion/timeline';
import { reelMime } from '@/lib/motion/exportReel';
import { ReelExportDialog } from './ReelExportDialog';
import { GeaLogo } from '@/brand/GeaLogo';
import { exportPage, slug } from '@/lib/canvas/export';
import type { MediaEl } from '@/lib/canvas/render';
import { loadMediaElement } from '@/lib/media';
import { deliver } from '@/lib/share';
import { FORMATS, type FormatKey } from '@/lib/types';
import { useCurrent, usePage, useStudio } from '@/store/studio';
import { Btn } from './ui';

export function TopBar({ media, onExpress }: { media: MediaEl | null; onExpress: () => void }) {
  const project = useCurrent();
  const page = usePage();
  const pageIndex = useStudio((s) => s.pageIndex);
  const setFormat = useStudio((s) => s.setFormat);
  const mutate = useStudio((s) => s.mutate);
  const undo = useStudio((s) => s.undo);
  const redo = useStudio((s) => s.redo);
  const canUndo = useStudio((s) => s.past.length > 0);
  const canRedo = useStudio((s) => s.future.length > 0);
  const guides = useStudio((s) => s.guides);
  const toggleGuides = useStudio((s) => s.toggleGuides);
  const igUi = useStudio((s) => s.igUi);
  const toggleIgUi = useStudio((s) => s.toggleIgUi);
  const [busy, setBusy] = useState<string | null>(null);
  const showSettings = useAiUi((s) => s.show);

  const conflicts = useMemo(() => findConflicts(page, project.format), [page, project.format]);
  const fixAll = () =>
    mutate((p) => {
      const pg = p.pages.find((x) => x.id === page.id);
      if (!pg) return;
      for (const l of pg.layers) if (conflicts.has(l.id)) Object.assign(l, fitIntoSafe(l, p.format, pg.span));
    });
  /** Antes de exportar: avisa si algo queda tapado por Instagram. */
  const okToExport = (pages = [page]) => {
    const n = pages.reduce((s, pg) => s + findConflicts(pg, project.format).size, 0);
    return n === 0 || confirm(`${n} sticker(s) quedan debajo de la interfaz de Instagram. ¿Exportar igual?`);
  };

  const base = `gea-${slug(project.name)}`;
  const startIndex = project.pages.slice(0, pageIndex).reduce((a, p) => a + p.span, 0) + 1;

  const exportCurrent = async () => {
    if (!okToExport()) return;
    setBusy('png');
    try {
      await deliver(await exportPage(page, project.format, media, base, startIndex));
    } finally {
      setBusy(null);
    }
  };

  const exportAll = async () => {
    if (!okToExport(project.pages)) return;
    setBusy('all');
    try {
      const files = [];
      let n = 1;
      for (const pg of project.pages) {
        const m = pg.id === page.id ? media : await loadMediaElement(pg.background);
        files.push(...(await exportPage(pg, project.format, m, base, n)));
        n += pg.span;
      }
      await deliver(files);
    } finally {
      setBusy(null);
    }
  };

  // el Reel se exporta cuando hay algo que se mueve o suena (video, voz, música, cámara o animaciones)
  const canReel = page.span === 1 && hasMotion(project, page) && !!reelMime();
  const [reelOpen, setReelOpen] = useState(false);
  // el Director IA pide exportar desde su panel
  useEffect(() => {
    const on = () => canReel && setReelOpen(true);
    window.addEventListener('gea:export-reel', on);
    return () => window.removeEventListener('gea:export-reel', on);
  }, [canReel]);

  return (
    <header className="flex h-14 shrink-0 items-center gap-1.5 border-b border-line bg-night/90 px-3 backdrop-blur md:gap-3 md:px-4">
      <div className="flex items-center gap-2.5">
        <GeaLogo className="h-5 w-auto text-white" />
        <span className="hidden font-display text-[9px] font-bold uppercase tracking-[0.3em] text-neon lg:inline">Content Canvas</span>
      </div>
      <input
        value={project.name}
        onChange={(e) => mutate((p) => (p.name = e.target.value), { history: false })}
        title={project.name}
        className="hidden min-w-0 max-w-[220px] flex-1 truncate rounded-md bg-transparent px-2 py-1 text-sm text-white/85 hover:bg-white/5 focus:bg-white/5 focus:outline-none md:block"
        aria-label="Nombre de la pieza"
      />
      <select
        value={project.format}
        onChange={(e) => setFormat(e.target.value as FormatKey)}
        className="min-w-0 rounded-lg bg-white/[0.05] px-1.5 py-1.5 text-xs font-semibold text-white ring-1 ring-white/10 focus:outline-none sm:px-2"
        aria-label="Formato"
      >
        {(Object.keys(FORMATS) as FormatKey[]).map((f) => (
          <option key={f} value={f} className="bg-ink">
            {FORMATS[f].short}
          </option>
        ))}
      </select>
      <Btn
        className="hidden !px-2 sm:inline-flex"
        onClick={() => setFormat(project.format === 'story' || project.format === 'reel' ? 'feed45' : 'story')}
        title={`Adaptar a ${project.format === 'story' || project.format === 'reel' ? 'Feed 4:5' : 'Story 9:16'}: reubica y reescala los stickers en la zona segura`}
      >
        <RefreshCcw className="h-4 w-4" />
        <span className="hidden xl:inline">{project.format === 'story' || project.format === 'reel' ? 'Adaptar a 4:5' : 'Adaptar a 9:16'}</span>
      </Btn>
      <div className="ml-auto flex min-w-0 items-center gap-1 sm:gap-1.5">
        <Btn className="!px-2" onClick={undo} disabled={!canUndo} title="Deshacer (Ctrl+Z)">
          <Undo2 className="h-4 w-4" />
        </Btn>
        <Btn className="hidden !px-2 sm:inline-flex" onClick={redo} disabled={!canRedo} title="Rehacer (Ctrl+Shift+Z)">
          <Redo2 className="h-4 w-4" />
        </Btn>
        {conflicts.size > 0 && (
          <Btn onClick={fixAll} className="!bg-red-500/15 !text-red-200 !ring-red-400/40" title="Mover a la zona segura los stickers tapados por Instagram">
            <AlertTriangle className="h-4 w-4" />
            <span className="hidden sm:inline">{conflicts.size} tapado{conflicts.size > 1 ? 's' : ''} · Reubicar</span>
            <span className="sm:hidden">{conflicts.size}</span>
          </Btn>
        )}
        <Btn onClick={onExpress} className="hidden !text-neon lg:inline-flex" title="Historia Express: 3 pasos para una historia">
          <Zap className="h-4 w-4" /> Express
        </Btn>
        <Btn className={`!px-2 ${igUi ? '!text-neon' : ''}`} onClick={toggleIgUi} title="Simular la interfaz de Instagram">
          <Smartphone className="h-4 w-4" />
        </Btn>
        <Btn className={`hidden !px-2 sm:inline-flex ${guides ? '!text-neon' : ''}`} onClick={toggleGuides} title="Zonas seguras">
          <Grid3x3 className="h-4 w-4" />
        </Btn>
        <Btn className="!px-2" onClick={() => showSettings()} title="Configuración (IA)">
          <Settings className="h-4 w-4" />
        </Btn>
        {canReel && (
          <Btn onClick={() => setReelOpen(true)} disabled={!!busy} className="!bg-white !text-ink" title="Exportar el Reel en video con voz y música">
            <Clapperboard className="h-4 w-4" />
            <span className="hidden sm:inline">Exportar video</span>
          </Btn>
        )}
        {project.pages.length > 1 && (
          <Btn onClick={exportAll} disabled={!!busy} title="Exportar todas las páginas">
            {busy === 'all' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Images className="h-4 w-4" />}
            <span className="hidden sm:inline">Todo</span>
          </Btn>
        )}
        <Btn variant="primary" onClick={exportCurrent} disabled={!!busy}>
          {busy === 'png' ? <Loader2 className="h-4 w-4 animate-spin" /> : <Download className="h-4 w-4" />}
          <span>PNG</span>
        </Btn>
      </div>
      {reelOpen && <ReelExportDialog onClose={() => setReelOpen(false)} />}
    </header>
  );
}

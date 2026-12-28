import { DraftingCompass } from 'lucide-react';
import { BRAND } from '@/config';

export function Header() {
  return (
    <header className="border-b border-slate-800/80">
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-4 sm:px-6">
        <DraftingCompass aria-hidden className="size-8 shrink-0 text-gold" strokeWidth={1.5} />
        <div>
          <p className="font-display text-xl leading-tight font-bold tracking-[0.28em] text-white">{BRAND.name}</p>
          <p className="text-xs text-slate-400 sm:text-sm">{BRAND.slogan}</p>
        </div>
      </div>
    </header>
  );
}

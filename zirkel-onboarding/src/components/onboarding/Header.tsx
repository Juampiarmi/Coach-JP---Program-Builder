import Image from 'next/image';
import { BRAND } from '@/config';

export function Header() {
  return (
    <header className="border-b border-slate-800/80">
      <div className="mx-auto flex max-w-3xl items-center gap-3 px-4 py-4 sm:gap-4 sm:px-6">
        <Image src="/seven-tangos-icon.svg" alt="" width={96} height={78} priority className="h-11 w-auto shrink-0 sm:h-13" />
        <div>
          <p className="font-display text-lg leading-tight font-bold tracking-[0.16em] whitespace-nowrap text-white uppercase sm:text-xl">
            {BRAND.name}
          </p>
          <p className="text-xs text-slate-400 sm:text-sm">{BRAND.slogan}</p>
        </div>
      </div>
    </header>
  );
}

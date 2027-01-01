import Image from 'next/image';
import { BRAND } from '@/config';

export function Header() {
  return (
    <header className="mx-auto flex max-w-3xl items-center gap-4 px-4 py-5 sm:gap-5 sm:px-6 sm:py-7">
      <Image src="/seven-tangos-icon.svg" alt="" width={96} height={78} priority className="h-12 w-auto shrink-0 drop-shadow-[0_0_18px_rgb(229_195_120/0.35)] sm:h-15" />
      <div>
        <p className="font-display text-xl leading-tight font-bold tracking-[0.18em] whitespace-nowrap text-white uppercase sm:text-2xl">
          {BRAND.name}
        </p>
        <p className="mt-0.5 text-[13px] text-slate-300 sm:text-sm">{BRAND.slogan}</p>
      </div>
    </header>
  );
}

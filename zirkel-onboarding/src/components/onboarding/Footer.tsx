import Image from 'next/image';
import { BRAND } from '@/config';

export function Footer() {
  return (
    <footer className="border-t border-slate-800/80 py-10">
      <Image src="/seven-tangos-logo.svg" alt={`${BRAND.name}, sistemas a medida`} width={192} height={126} className="mx-auto h-auto w-40" />
    </footer>
  );
}

import Image from 'next/image';
import { BRAND } from '@/config';

export function Footer() {
  return (
    <footer className="pt-4 pb-12">
      <div aria-hidden className="mx-auto mb-10 h-px max-w-3xl bg-linear-to-r from-transparent via-gold/40 to-transparent" />
      <Image src="/seven-tangos-logo.svg" alt={`${BRAND.name}, sistemas a medida`} width={192} height={126} className="mx-auto h-auto w-32 opacity-90" />
    </footer>
  );
}

import { useState } from 'react'
import { BANK_CATEGORIES, CONTENT_BANK, type BankCarousel, type BankCategory } from '../data/contentBank'

/** BANCO DE CONTENIDO: carruseles completos de Coach JP, filtrables por categoría, en 1 clic. */
export function ContentBankPanel({ onLoad }: { onLoad: (c: BankCarousel) => void }) {
  const [cat, setCat] = useState<BankCategory | 'all'>('all')
  const list = CONTENT_BANK.filter((c) => cat === 'all' || c.category === cat)
  const chip = (on: boolean) =>
    `rounded-full border px-2 py-0.5 font-mono text-[9px] font-semibold tracking-wider transition ${on ? 'border-cyan/70 bg-cyan/15 text-cyan' : 'border-line text-steel hover:text-white'}`
  return (
    <div className="space-y-2" data-testid="content-bank">
      <div className="flex flex-wrap gap-1">
        <button type="button" onClick={() => setCat('all')} className={chip(cat === 'all')}>
          TODOS · {CONTENT_BANK.length}
        </button>
        {BANK_CATEGORIES.map((c) => (
          <button key={c.id} type="button" onClick={() => setCat(c.id)} className={chip(cat === c.id)}>
            {c.label}
          </button>
        ))}
      </div>
      <ul className="space-y-1.5">
        {list.map((c) => (
          <li key={c.id} className="rounded-lg border border-line bg-surface-2/50 p-2.5" data-bank={c.id}>
            <p className="font-mono text-[8px] tracking-[0.14em] text-steel/70 uppercase">{BANK_CATEGORIES.find((x) => x.id === c.category)?.label} · 5 placas</p>
            <p className="text-[12px] leading-snug font-semibold text-white">{c.title}</p>
            <p className="mt-0.5 text-[11px] leading-snug text-steel">{c.summary}</p>
            <div className="mt-1.5 flex items-center justify-between gap-2">
              <span className="truncate font-mono text-[9px] text-gold/80">{c.cite || 'Sin paper: glosario de sala'}</span>
              <button type="button" onClick={() => onLoad(c)} className="shrink-0 rounded border border-cyan/50 px-2 py-0.5 font-mono text-[9px] font-semibold tracking-wider text-cyan hover:bg-cyan/10">
                CARGAR
              </button>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

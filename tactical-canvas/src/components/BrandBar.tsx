import { ShieldLogo } from './ShieldLogo'

/** `compact`: una sola línea (barra lateral de ~56 px), sin la bajada de versión. */
export function BrandBar({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`flex items-center ${compact ? 'gap-2' : 'gap-3'}`} title={compact ? `Coach JP · generador de placas · build ${__APP_BUILD__}` : undefined}>
      <ShieldLogo size={compact ? 24 : 30} glow />
      <div className="leading-none">
        <p className={`font-display font-bold tracking-wide whitespace-nowrap ${compact ? 'text-[14px]' : 'text-[15px] sm:text-[17px]'}`}>
          JP TACTICAL <span className="text-fire">CANVAS</span>
        </p>
        {!compact && <p className="mt-1 hidden font-mono text-[9px] tracking-[0.2em] text-steel sm:block">COACH JP · GENERADOR DE PLACAS · <span title={`Build ${__APP_BUILD__}`}>{__APP_BUILD__.slice(5, 16)}</span></p>}
      </div>
    </div>
  )
}

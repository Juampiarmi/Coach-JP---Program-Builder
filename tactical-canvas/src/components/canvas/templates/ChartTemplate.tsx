import { PAPER_INK, useCanvasTheme } from '../../../lib/canvasTheme'
import type { CanvasState } from '../../../types'
import { TelemetryChart } from '../charts/TelemetryChart'
import { Paragraph } from '../Paragraph'

interface Props {
  state: CanvasState
  contentWidth: number
  fontFamily: string
  scale: number
}

export function ChartTemplate({ state, contentWidth, fontFamily, scale }: Props) {
  const paper = useCanvasTheme() === 'paper'
  const isStory = state.aspect === 'story'
  const base = state.chart.mode === 'gauge' ? 0 : isStory ? 420 : 300
  return (
    <div style={{ display: 'flex', flexDirection: 'column' }}>
      {paper ? (
        // En Minimal Paper la telemetría va en un panel oscuro (pantalla de datos sobre el papel).
        <div data-part="chart-panel" style={{ background: PAPER_INK.panel, borderRadius: 18 * scale, padding: `${30 * scale}px ${28 * scale}px` }}>
          <TelemetryChart chart={state.chart} width={contentWidth - 56 * scale} height={Math.round(base * scale)} fontFamily={fontFamily} scale={scale} />
        </div>
      ) : (
        <TelemetryChart chart={state.chart} width={contentWidth} height={Math.round(base * scale)} fontFamily={fontFamily} scale={scale} />
      )}
      <div style={{ marginTop: 44 * scale }}>
        <Paragraph text={state.body} scale={scale} />
      </div>
    </div>
  )
}

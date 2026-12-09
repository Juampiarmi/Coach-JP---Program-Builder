/**
 * GeaChatQaReel · plantilla de preguntas frecuentes en burbujas de chat (1080×1920, sin locución, sin fotos).
 * Fondo de marca (pizarra + arquitectura + isotipo en paralaje), escribiendo… de 0.6 s antes de cada
 * respuesta, scroll suave, SFX de burbuja y placa de cierre de 2.5 s. La duración sale de chatPlan().
 */
import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { LAYOUTS } from './brand';
import { FPS } from './timing';
import { Capsula, CAPSULAS } from './guion/chatQa';
import { BrandBackdrop, ChatHeader, ChatMessage, ChatMsg, ClosingPill, plain } from './components/Chat';
import { LogoMark } from './components/Stickers';
import { Grain } from './components/Shot';
import { FontGate } from './components/FontGate';

export type ChatQaProps = { capsula: Capsula; musicVolume: number; sfxVolume: number };

const LEAD = 14; // el encabezado entra solo
const TYPING = Math.round(0.6 * FPS); // "escribiendo…" de 0.6 s
const CLOSING = Math.round(2.5 * FPS); // placa final
/** Tiempo de lectura: base + por carácter (calibrado para 15–18 s con 3 preguntas). */
const readQ = (s: string) => Math.round((0.45 + 0.016 * plain(s).length) * FPS);
const readA = (s: string) => Math.round((1.0 + 0.02 * plain(s).length) * FPS);

export function chatPlan(c: Capsula) {
  const msgs: ChatMsg[] = [];
  const sfx: { at: number; file: string }[] = [];
  const typing: [number, number][] = [];
  let t = LEAD;
  for (const { q, a } of c.qa) {
    msgs.push({ kind: 'client', text: q, at: t });
    sfx.push({ at: t, file: 'sfx-enviado.wav' });
    t += readQ(q);
    msgs.push({ kind: 'typing', at: t, until: t + TYPING });
    typing.push([t, t + TYPING]);
    t += TYPING;
    msgs.push({ kind: 'hotel', text: a, at: t });
    sfx.push({ at: t, file: 'sfx-recibido.wav' });
    t += readA(a);
  }
  return { msgs, sfx, typing, closeAt: t, total: t + CLOSING };
}

export const chatDuration = (c: Capsula) => chatPlan(c).total;
export const CAPSULA_DEFAULT = CAPSULAS.reservasPagosRoomService;

export const GeaChatQa: React.FC<ChatQaProps> = ({ capsula, musicVolume, sfxVolume }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: F } = useVideoConfig();
  const L = LAYOUTS.reel;
  const plan = chatPlan(capsula);
  const isTyping = plan.typing.some(([a, b]) => frame >= a && frame < b);
  const close = interpolate(frame, [plan.closeAt, plan.closeAt + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const headerH = 132;
  const chatTop = L.top + headerH + 16;
  const music = (f: number) => Math.min(1, f / FPS, Math.max(0, (F - 1 - f) / (1.4 * FPS))) * musicVolume;
  return (
    <FontGate>
      <AbsoluteFill style={{ background: '#09090B' }}>
        <BrandBackdrop />
        {/* encabezado dentro de la zona segura */}
        <div style={{ position: 'absolute', top: L.top, left: L.left, right: L.right }}>
          <ChatHeader typing={isTyping} opacity={1 - close} />
        </div>
        {/* conversación: arriba mientras entra, después ancla abajo (nunca baja de los 320 px) */}
        <div
          style={{
            position: 'absolute',
            top: chatTop,
            bottom: L.bottom,
            left: L.left,
            right: L.right,
            display: 'flex',
            flexDirection: 'column',
            opacity: 1 - close,
            transform: `translateY(${-30 * close}px)`,
            maskImage: 'linear-gradient(180deg, transparent 0px, #000 60px)',
            WebkitMaskImage: 'linear-gradient(180deg, transparent 0px, #000 60px)',
          }}
        >
          <div style={{ flex: '0 1 auto', minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', paddingTop: 40 }}>
            {plan.msgs.map((m, i) => (
              <ChatMessage key={i} m={m} />
            ))}
          </div>
        </div>
        {/* placa de cierre, centrada en la zona segura */}
        {frame >= plan.closeAt && (
          <div
            style={{
              position: 'absolute',
              top: L.top,
              bottom: L.bottom,
              left: L.left,
              right: L.right,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 70,
            }}
          >
            <div style={{ opacity: close, transform: `scale(${0.95 + 0.05 * close})` }}>
              <LogoMark width={460} />
            </div>
            <ClosingPill parts={capsula.cierre} start={plan.closeAt + 8} />
          </div>
        )}
        <Grain />
        <Audio src={staticFile('musica-chill.mp3')} volume={music} />
        {plan.sfx.map((s, i) => (
          <Sequence key={i} from={s.at} durationInFrames={FPS}>
            <Audio src={staticFile(s.file)} volume={sfxVolume} />
          </Sequence>
        ))}
      </AbsoluteFill>
    </FontGate>
  );
};

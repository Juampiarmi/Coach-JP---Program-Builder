/**
 * GeaChatQaReel · plantilla de preguntas frecuentes en burbujas de chat (1080×1920, sin locución, sin fotos).
 * Fondo de marca (pizarra + arquitectura + isotipo en paralaje), escribiendo… de 0.6 s antes de cada
 * respuesta, scroll suave, SFX de burbuja y placa de cierre de 2.5 s. La duración sale de chatPlan().
 */
import React from 'react';
import { AbsoluteFill, Audio, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { LAYOUTS, MUSICA } from './brand';
import { FPS } from './timing';
import { Capsula, CAPSULAS, GANCHOS } from './guion/chatQa';
import { BrandBackdrop, ChatHeader, ChatMessage, ChatMsg, ClosingPill, HookCard, plain, ProgressBar } from './components/Chat';
import { LogoMark } from './components/Stickers';
import { Grain } from './components/Shot';
import { FontGate } from './components/FontGate';

export type ChatQaProps = {
  capsula: Capsula;
  /** Gancho de portada (0 → 2.2 s): configurable por cápsula. */
  hookKicker: string;
  hookTitle: string;
  hookSubtitle: string;
  musicVolume: number;
  sfxVolume: number;
};

// portada de gancho (por defecto 2.2 s; cada cápsula puede pedir otra duración con `hookSeconds`)
const hookOf = (c: Capsula) => Math.round((c.hookSeconds ?? 2.2) * FPS);
const FADE = 150; // franja superior donde se desvanecen los mensajes viejos al subir
// "escribiendo…": 0.6 s por defecto; las cápsulas largas lo bajan con `typingSeconds` (0.4 s en la de 4 preguntas)
const typingOf = (c: Capsula) => Math.round((c.typingSeconds ?? 0.6) * FPS);
const CLOSING = Math.round(2.5 * FPS); // placa final
/** Tiempo de lectura: base + por carácter (calibrado para 15–18 s con 3 preguntas). */
const readQ = (s: string) => Math.round((0.45 + 0.016 * plain(s).length) * FPS);
const readA = (s: string) => Math.round((1.0 + 0.02 * plain(s).length) * FPS);

export function chatPlan(c: Capsula) {
  const msgs: ChatMsg[] = [];
  const sfx: { at: number; file: string }[] = [];
  const typing: [number, number][] = [];
  const HOOK = hookOf(c);
  const TYPING = typingOf(c);
  let t = HOOK + 8; // el encabezado del chat entra mientras sale la portada
  for (const { q, a } of c.qa) {
    msgs.push({ kind: 'client', text: q, at: t });
    sfx.push({ at: t, file: 'sfx-enviado.wav' });
    t += readQ(q);
    msgs.push({ kind: 'typing', at: t, until: t + TYPING });
    typing.push([t, t + TYPING]);
    t += TYPING;
    msgs.push({ kind: 'hotel', text: a, at: t });
    sfx.push({ at: t, file: 'sfx-recibido.wav' });
    t += readA(a) + Math.round((c.readExtraSeconds ?? 0) * FPS);
  }
  const starts = msgs.filter((m) => m.kind === 'client').map((m) => m.at);
  const progress = starts.map((a, i) => [a, starts[i + 1] ?? t] as [number, number]);
  return { msgs, sfx, typing, progress, hook: HOOK, closeAt: t, total: t + CLOSING };
}

export const chatDuration = (c: Capsula) => chatPlan(c).total;
export const CAPSULA_DEFAULT = CAPSULAS.completo;
export const HOOK_DEFAULT = GANCHOS.completo;

export const GeaChatQa: React.FC<ChatQaProps> = ({ capsula, hookKicker, hookTitle, hookSubtitle, musicVolume, sfxVolume }) => {
  const frame = useCurrentFrame();
  const { durationInFrames: F } = useVideoConfig();
  const L = LAYOUTS.reel;
  const plan = chatPlan(capsula);
  const isTyping = plan.typing.some(([a, b]) => frame >= a && frame < b);
  const step = plan.progress.filter(([a]) => frame >= a).length; // 1/3, 2/3, 3/3
  const close = interpolate(frame, [plan.closeAt, plan.closeAt + 12], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic) });
  const headerH = 132;
  const progressTop = L.top + headerH + 18;
  const chatTop = progressTop + 8;
  const HOOK = plan.hook;
  const showChat = interpolate(frame, [HOOK + 4, HOOK + 16], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const music = (f: number) => Math.min(1, f / FPS, Math.max(0, (F - 1 - f) / (1.4 * FPS))) * musicVolume;
  return (
    <FontGate>
      <AbsoluteFill style={{ background: '#09090B' }}>
        <BrandBackdrop />
        {/* encabezado dentro de la zona segura */}
        <div style={{ position: 'absolute', top: L.top, left: L.left, right: L.right }}>
          <ChatHeader typing={isTyping} opacity={1 - close} start={HOOK + 4} step={step} steps={plan.progress.length} />
        </div>
        <div style={{ position: 'absolute', top: progressTop, left: L.left + 30, right: L.right + 30 }}>
          <ProgressBar spans={plan.progress} opacity={showChat * (1 - close)} />
        </div>
        {/* gancho de portada, centrado en la zona segura */}
        {frame < HOOK + 16 && (
          <div style={{ position: 'absolute', top: L.top, bottom: L.bottom, left: L.left, right: L.right, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <HookCard kicker={hookKicker} title={hookTitle} subtitle={hookSubtitle} exitAt={HOOK} />
          </div>
        )}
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
            // los mensajes viejos se desvanecen al subir: zona transparente arriba y fundido largo
            maskImage: `linear-gradient(180deg, transparent 0px, transparent 46px, rgba(0,0,0,0.18) 92px, rgba(0,0,0,0.6) 122px, #000 ${FADE}px)`,
            WebkitMaskImage: `linear-gradient(180deg, transparent 0px, transparent 46px, rgba(0,0,0,0.18) 92px, rgba(0,0,0,0.6) 122px, #000 ${FADE}px)`,
          }}
        >
          <div style={{ flex: '0 1 auto', minHeight: 0, overflow: 'hidden', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', paddingTop: FADE - 26, paddingBottom: 28 }}>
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
        <Audio src={staticFile(MUSICA)} volume={music} />
        {plan.sfx.map((s, i) => (
          <Sequence key={i} from={s.at} durationInFrames={FPS}>
            <Audio src={staticFile(s.file)} volume={sfxVolume} />
          </Sequence>
        ))}
      </AbsoluteFill>
    </FontGate>
  );
};

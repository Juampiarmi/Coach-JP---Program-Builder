import React from 'react';
import { CalculateMetadataFunction, Composition, staticFile } from 'remotion';
import { GeaVerano, VeranoProps } from './GeaVerano';
import { CorteSatProps, GeaCorteSat } from './GeaCorteSat';
import { CAPSULA_DEFAULT, chatDuration, ChatQaProps, GeaChatQa, HOOK_DEFAULT } from './GeaChatQa';
import { CAPSULAS, GANCHOS } from './guion/chatQa';
import { GeaSalirRutina, SalirRutinaProps } from './GeaSalirRutina';
import { GeaSalirRutinaEditorial } from './GeaSalirRutinaEditorial';
import { GeaPlaca } from './GeaPlaca';
import { PLACAS, PLACA_IDS } from './guion/semanaFiestas';
import { GeaMiniReel, MINI_REELS } from './GeaMiniReel';
import { GeaNochebuenaV2, NOCHEBUENA_V2 } from './GeaNochebuenaV2';
import { GeaModoNoche, MODO_NOCHE } from './GeaModoNoche';
import { GeaPovDetalles, POV } from './GeaPovDetalles';
import { GeaDiccionario } from './GeaDiccionario';
import { GeaHotHistoria, GeaHotPlaca, GeaModoHot } from './GeaModoHot';
import { HOT_CARRUSEL_IDS, HOT_HISTORIA_IDS, HOT_REEL } from './guion/modoHot';
import { GeaModoHot2 } from './GeaModoHot2';
import { GeaEscapada } from './GeaEscapada';
import { GeaFeliz2027 } from './GeaFeliz2027';
import { FELIZ_2027 } from './guion/feliz2027';
import { ESCAPADA } from './guion/escapada';
import { HOT2_CARRUSEL_IDS, HOT2_HISTORIA_IDS, HOT2_REEL } from './guion/modoHot2';
import { FIN_HISTORIA_IDS } from './guion/finDeAno';
import { PICARON_IDS } from './guion/carruselPicaron';
import { DICC_IDS, PLAN, PLAN_IDS } from './guion/tandaCreativa';
import { Placa } from './components/Placa';
import { FontGate } from './components/FontGate';
import { durationFrames, FPS, VozTiming } from './timing';

/** Lee los tiempos de la locución y fija la duración exacta: voz + 1.5 s de cierre. */
const voiceFrom =
  <P extends { timing: VozTiming | null }>(file: string): CalculateMetadataFunction<P> =>
  async ({ props }) => {
    const res = await fetch(staticFile(file));
    const timing = (await res.json()) as VozTiming;
    return { durationInFrames: durationFrames(timing), props: { ...props, timing } };
  };
const withVoice = voiceFrom<VeranoProps>('voz-ceci-verano.json');

const defaults = { timing: null, musicVolume: 0.32, duckTo: 0.28 };

export const Root: React.FC = () => (
  <>
    <Composition
      id="GeaVeranoReel"
      component={GeaVerano}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={30 * 40}
      defaultProps={{ format: 'reel' as const, ...defaults }}
      calculateMetadata={withVoice}
    />
    <Composition
      id="GeaVeranoFeed"
      component={GeaVerano}
      width={1080}
      height={1350}
      fps={FPS}
      durationInFrames={30 * 40}
      defaultProps={{ format: 'feed' as const, ...defaults }}
      calculateMetadata={withVoice}
    />
    {/* Aviso: corte de tránsito por obras de la SAT (Reel/Story) */}
    <Composition
      id="GeaCorteSat"
      component={GeaCorteSat}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={30 * 20}
      defaultProps={{ ...defaults, musicVolume: 0.26 } as CorteSatProps}
      calculateMetadata={voiceFrom<CorteSatProps>('voz-ceci-corte-sat.json')}
    />
    {/* Preguntas frecuentes en chat (sin voz, sin fotos). GeaChatQaReel = Reel unificado de 4 preguntas */}
    <Composition
      id="GeaChatQaReel"
      component={GeaChatQa}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={chatDuration(CAPSULA_DEFAULT)}
      defaultProps={{ capsula: CAPSULA_DEFAULT, ...HOOK_DEFAULT, musicVolume: 1.0, sfxVolume: 0.45 } as ChatQaProps}
      calculateMetadata={({ props }) => ({ durationInFrames: chatDuration(props.capsula) })}
    />
    {/* Parte 1 (entregada): reservas, pagos y room service */}
    <Composition
      id="GeaChatQaParte1"
      component={GeaChatQa}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={chatDuration(CAPSULAS.reservasPagosRoomService)}
      defaultProps={{ capsula: CAPSULAS.reservasPagosRoomService, ...GANCHOS.parte1, musicVolume: 1.0, sfxVolume: 0.45 } as ChatQaProps}
      calculateMetadata={({ props }) => ({ durationInFrames: chatDuration(props.capsula) })}
    />
    {/* Parte 2: turnos e ingreso */}
    <Composition
      id="GeaChatQaParte2"
      component={GeaChatQa}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={chatDuration(CAPSULAS.turnosIngreso)}
      defaultProps={{ capsula: CAPSULAS.turnosIngreso, ...GANCHOS.parte2, musicVolume: 1.0, sfxVolume: 0.45 } as ChatQaProps}
      calculateMetadata={({ props }) => ({ durationInFrames: chatDuration(props.capsula) })}
    />
    {/* Reel comercial "Salir de la rutina sin organizar nada" (locución de Ceci + fotos reales) */}
    <Composition
      id="GeaSalirRutina"
      component={GeaSalirRutina}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={30 * 30}
      defaultProps={{ timing: null, musicVolume: 0.4, duckTo: 0.5 } as SalirRutinaProps}
      calculateMetadata={voiceFrom<SalirRutinaProps>('voz-ceci-salir-rutina.json')}
    />
    {/* Misma voz y guion, montaje editorial: split-screen, whip-pans en el beat y titulares con máscara */}
    <Composition
      id="GeaSalirRutinaEditorial"
      component={GeaSalirRutinaEditorial}
      width={1080}
      height={1920}
      fps={FPS}
      durationInFrames={30 * 30}
      defaultProps={{ timing: null, musicVolume: 0.4, duckTo: 0.5 } as SalirRutinaProps}
      calculateMetadata={voiceFrom<SalirRutinaProps>('voz-ceci-salir-rutina.json')}
    />
    {/* Semana de Fiestas: placas estáticas (Fiestas-<id>) y mini-Reels sin voz */}
    {PLACA_IDS.map((id) => (
      <Composition
        key={id}
        id={`Fiestas-${id}`}
        component={GeaPlaca}
        width={1080}
        height={PLACAS[id].format === 'story' ? 1920 : 1350}
        fps={FPS}
        durationInFrames={1}
        defaultProps={{ id }}
      />
    ))}
    {Object.entries(MINI_REELS).map(([id, r]) => (
      <Composition key={id} id={`Fiestas-${id}`} component={GeaMiniReel} width={1080} height={1920} fps={FPS} durationInFrames={r.duration} defaultProps={{ id, clipMoto: null }} />
    ))}
    {/* Día 4 · Nochebuena V2: los tres momentos del 24 y el 25 (reemplaza al mini-Reel de 7.5 s) */}
    <Composition id="GeaNochebuenaV2" component={GeaNochebuenaV2} width={1080} height={1920} fps={FPS} durationInFrames={NOCHEBUENA_V2.duration} />
    {/* Tanda creativa (borradores): Modo noche, POV, carrusel "Elegí el plan" y Diccionario GEA */}
    <Composition id="GeaModoNoche" component={GeaModoNoche} width={1080} height={1920} fps={FPS} durationInFrames={MODO_NOCHE.duration} />
    <Composition id="GeaPovDetalles" component={GeaPovDetalles} width={1080} height={1920} fps={FPS} durationInFrames={POV.duration} />
    {PLAN_IDS.map((id) => (
      <Composition key={id} id={`Tanda-${id}`} component={TandaPlaca} width={1080} height={1350} fps={FPS} durationInFrames={1} defaultProps={{ id }} />
    ))}
    {DICC_IDS.map((id) => (
      <Composition key={id} id={`Tanda-${id}`} component={GeaDiccionario} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{ id }} />
    ))}
    {/* Modo hot (borradores): Reel corto, carrusel de 4 placas y 2 historias nocturnas */}
    <Composition id="GeaModoHot" component={GeaModoHot} width={1080} height={1920} fps={FPS} durationInFrames={HOT_REEL.duration} />
    {HOT_CARRUSEL_IDS.map((id) => (
      <Composition key={id} id={`Hot-${id}`} component={GeaHotPlaca} width={1080} height={1350} fps={FPS} durationInFrames={1} defaultProps={{ id }} />
    ))}
    {HOT_HISTORIA_IDS.map((id) => (
      <Composition key={id} id={`Hot-${id}`} component={GeaHotHistoria} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{ id }} />
    ))}
    {/* Modo hot · paquete 2 (borradores): Reel "Reglas de la suite", carrusel "Qué traer" y 2 historias */}
    <Composition id="GeaModoHot2" component={GeaModoHot2} width={1080} height={1920} fps={FPS} durationInFrames={HOT2_REEL.duration} />
    {/* Reel "Escapada" (mudo: la música se agrega en Instagram) */}
    <Composition id="GeaEscapada" component={GeaEscapada} width={1080} height={1920} fps={FPS} durationInFrames={ESCAPADA.duration} />
    {/* Reel "Feliz 2027" (mudo) */}
    <Composition id="GeaFeliz2027" component={GeaFeliz2027} width={1080} height={1920} fps={FPS} durationInFrames={FELIZ_2027.duration} />
    {HOT2_CARRUSEL_IDS.map((id) => (
      <Composition key={id} id={`Hot-${id}`} component={GeaHotPlaca} width={1080} height={1350} fps={FPS} durationInFrames={1} defaultProps={{ id }} />
    ))}
    {HOT2_HISTORIA_IDS.map((id) => (
      <Composition key={id} id={`Hot-${id}`} component={GeaHotHistoria} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{ id }} />
    ))}
    {/* Fin de año (borradores): 4 historias, lunes 28 a jueves 31, con el lote nuevo de fotos */}
    {FIN_HISTORIA_IDS.map((id) => (
      <Composition key={id} id={id} component={GeaHotHistoria} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{ id }} />
    ))}
    {/* Carrusel picarón "para mandar sin decir mucho" (borrador, atemporal) */}
    {PICARON_IDS.map((id) => (
      <Composition key={id} id={id} component={GeaHotPlaca} width={1080} height={1350} fps={FPS} durationInFrames={1} defaultProps={{ id }} />
    ))}
  </>
);

const TandaPlaca: React.FC<{ id: string }> = ({ id }) => (
  <FontGate>
    <Placa spec={PLAN[id]} />
  </FontGate>
);

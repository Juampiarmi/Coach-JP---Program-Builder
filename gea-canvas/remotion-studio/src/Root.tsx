import React from 'react';
import { CalculateMetadataFunction, Composition, staticFile } from 'remotion';
import { GeaVerano, VeranoProps } from './GeaVerano';
import { durationFrames, FPS, VozTiming } from './timing';

/** Lee los tiempos de la locución y fija la duración exacta: voz + 1.5 s de cierre. */
const withVoice: CalculateMetadataFunction<VeranoProps> = async ({ props }) => {
  const res = await fetch(staticFile('voz-ceci-verano.json'));
  const timing = (await res.json()) as VozTiming;
  return { durationInFrames: durationFrames(timing), props: { ...props, timing } };
};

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
  </>
);

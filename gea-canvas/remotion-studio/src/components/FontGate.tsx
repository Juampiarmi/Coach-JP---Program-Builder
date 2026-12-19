import React, { useEffect, useState } from 'react';
import { continueRender, delayRender } from 'remotion';

const FACES = ['700 30px Syncopate', '400 20px Michroma', '800 40px Manrope', '700 30px Manrope', '500 40px Manrope'];

/** Espera a que estén cargadas las tipografías antes de dibujar el primer cuadro. */
export const FontGate: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [handle] = useState(() => delayRender('Cargando tipografías GEA'));
  useEffect(() => {
    Promise.all(FACES.map((f) => document.fonts.load(f)))
      .catch(() => undefined)
      .finally(() => continueRender(handle));
  }, [handle]);
  return <>{children}</>;
};

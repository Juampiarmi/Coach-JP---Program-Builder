import React from 'react';
import { FontGate } from './components/FontGate';
import { Placa } from './components/Placa';
import { PLACAS } from './guion/semanaFiestas';

export type PlacaProps = { id: string };
export const GeaPlaca: React.FC<PlacaProps> = ({ id }) => (
  <FontGate>
    <Placa spec={PLACAS[id]} />
  </FontGate>
);

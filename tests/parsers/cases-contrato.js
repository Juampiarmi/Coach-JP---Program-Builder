/* ============================================================
   CASOS · contrato jp.v1 (Fase 0): corpus, esquema y lectores de dosis. No cambian la app: fijan lo que hace HOY
   ============================================================ */
(function(){
  var A = 'Contrato jp.v1 · lectores de dosis';
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    { id: 'ctr.esq.01', area: A, fn: 'contrato', input: 'esquema', expect: { casos: 44, invalidos: [], ejesPrincipales: true, rirCompatible: true, reporte: [], sinPerderTexto: true }, modo: 'subset',
      nota: 'Todo el corpus entra en docs/contrato/jp-v1.schema.json sin perder un renglón; RPE y % como ejes, RIR compatible y el reporte de cargas del alumno' },
    { id: 'ctr.esq.02', area: A, fn: 'contrato', input: 'rechazos', expect: { pasan: [] }, modo: 'subset',
      nota: 'El esquema rechaza lo mal formado: ei sin forma, esfuerzo sin escala, RPE 11, campo que sobra, tramo sin medida, carga real del alumno dentro del plan, progresión por RIR' },
    { id: 'ctr.lec.01', area: A, fn: 'contrato', input: 'divergencias', expect: { nuevas: [], cambiadas: [], resueltas: [] }, modo: 'subset',
      nota: 'Los lectores reales divergen exactamente en lo ya conocido. Si arreglaste una divergencia: node tools/mapa-lectores.mjs --fijar' },
    { id: 'ctr.his.01', area: A, fn: 'contrato', input: 'posiciones', expect: { nuevas: [], cambiadas: [], resueltas: [] }, modo: 'subset',
      nota: 'Posición de cada ejercicio en la clave de cargas (semana|día|bloque|exIdx|serie): si cambia, los alumnos dejan de ver lo que anotaron' },
    { id: 'ctr.fmt.01', area: A, fn: 'contrato', input: 'formato', expect: { nuevas: [], cambiadas: [], resueltas: [] }, modo: 'subset',
      nota: 'El auto-formato cambia la dosis solo en los casos conocidos (segundos, acumulados, escaleras, prosa)' }
  ]);
})();

/* ============================================================
   CASOS · v70: bloque limpio en la app del alumno — placa «06 / 07» dentro del encabezado, biset con menos líneas
   y nombre + video + Cambiar alineados como un grupo (solo presentación)
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v70.blo.01', area: 'Alumno · placa del bloque', fn: 'v42', input: { caso: 'bloqueLimpio' },
    expect: { placaEnElEncabezado: true, sinEncabezadoComoAntes: true, filaActivacionEntera: true, sigueAlEncabezadoVisible: true }, modo: 'subset',
    nota: 'La placa «[ 02 / 04 ]» va dentro del encabezado visible (fila del rótulo antes del chevron, fila ACTIVACIÓN antes de 0/4, renglón completado antes de Reabrir), nunca montada sobre el filete; al reabrir pasa a la fila del rótulo sin duplicarse; un bloque sin encabezado la conserva como en v64' },
  { id: 'v70.blo.02', area: 'Alumno · biset limpio', fn: 'v42', input: { caso: 'bloqueLimpio' },
    expect: { bisetMenosLineas: true, grupoAlineado: true }, modo: 'subset',
    nota: 'Biset: sin recuadro (v81), una sola guía naranja de 2 px, letras A1/A2 en contorno parejo, caja del nombre sin segunda barra naranja, sin raya sobre 30 SEG / 12-20 REPS ni rayitas junto a SIN PAUSA; video y Cambiar de 64 × 44 (v85) apilados con la caja del nombre del mismo alto y la letra centrada' }
]);

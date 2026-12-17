/* ============================================================
   CASOS · v67: ficha imprimible (PDF) resumida — solo lo esencial, filas y columnas ordenadas, jerarquía y aire
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v67.pdf.01', area: 'Builder · PDF resumido', fn: 'v42', input: { caso: 'fichaResumida' },
    expect: { columnasClaras: true, datosAlineados: true }, modo: 'subset',
    nota: 'Una fila por ejercicio con Ejercicio · Series / Rondas · Reps · RIR / Carga · Descanso llenos (antes los renglones de la Pizarra iban pegados en una sola fila con las columnas vacías); semana activa; biset con «sin pausa» y descanso al cerrar la ronda' },
  { id: 'v67.pdf.02', area: 'Builder · PDF resumido', fn: 'v42', input: { caso: 'fichaResumida' },
    expect: { soloLoEsencial: true, jerarquiaYAire: true, formatoSimpleSinNotas: true, noGuardaNada: true }, modo: 'subset',
    nota: 'Sin SET-UP / EJECUCIÓN / CUIDADO / TRANSICIÓN / PROGRESIÓN ni notas largas ni nombres en inglés ni emojis; títulos de bloque cortos y numerados, días vacíos fuera; el PDF del formato simple tampoco lleva notas; no guarda nada' }
]);

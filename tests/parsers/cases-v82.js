/* ============================================================
   CASOS · v82: planilla editable en el Builder (cada bloque se lee y se edita como la planilla del alumno)
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
  { id: 'v82.pla.01', area: 'Builder · planilla editable (v82)', fn: 'v42', input: { caso: 'planillaV82' },
    expect: { leeTodo: true, textoLibre: true, mismasDosisQueElPdf: true }, modo: 'subset',
    nota: 'Series, reps, RIR / RPE, carga, tempo y descanso de «4x8 | RIR 2», «4 Series: 8 reps», nombre y dosis juntos, tramos y entrada en calor; la consigna de un EMOM o «Every 2:00 x 5 sets» no se confunde con una dosis. En todo el Banco coincide con el lector del PDF' },
  { id: 'v82.pla.02', area: 'Builder · planilla editable (v82)', fn: 'v42', input: { caso: 'planillaV82' },
    expect: { soloElTramo: true, agregaYQuita: true, noEntiendeNoEscribe: true, moverRenumera: true }, modo: 'subset',
    nota: 'Cambia solo el tramo tocado del renglón (Drop-set, «por lado», inglés y lo demás quedan igual); RIR, tempo y descanso se agregan o se quitan; un valor que no se entiende no se escribe; al mover, A1 / A2, «Minuto N» y el descanso de la ronda quedan en su lugar' },
  { id: 'v82.pla.03', area: 'Builder · planilla editable (v82)', fn: 'v42', input: { caso: 'planillaV82' },
    expect: { plegadoYAbierto: true, mirarNoEscribe: true, soloEsaSemana: true, enterBaja: true, invalidoVuelve: true }, modo: 'subset',
    nota: 'Se ve y se edita con el bloque plegado; mirar o cambiar de semana no escribe nada; editar S2 deja S1, S3 y S4 igual; Enter pasa a la celda de abajo; un valor inválido vuelve al anterior' },
  { id: 'v82.pla.04', area: 'Builder · planilla editable (v82)', fn: 'v42', input: { caso: 'planillaV82' },
    expect: { botones: true, cambiarEjercicio: true, resumen: true, tactil: true }, modo: 'subset',
    nota: '− / + y subir / bajar escriben en el texto de siempre; «Cambiar» abre el buscador del bloque; «Ver resumen» vuelve al renglón compacto; todo control mide 44 px o más, sin emojis' }
]);

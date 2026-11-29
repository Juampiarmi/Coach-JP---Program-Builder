/* ============================================================
   CASOS · v50: «Sugerido hoy» en la hoja de registro del alumno (el peso que ya propone el casillero, con su razón y el RPE de la semana) y volumen
   semanal por grupo muscular en el Builder (rangos del Banco por género, nivel y días; indicador en la mesa, detalle y panel unificado).
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v50.sug.01', area: 'App del alumno · sugerido hoy', fn: 'v42', input: { caso: 'hojaV50' },
    expect: { subeConRazon: true, mantieneConRazon: true, primeraVez: true }, modo: 'subset',
    nota: 'En la primera serie pendiente la hoja muestra «SUGERIDO HOY» (naranja) con el mismo peso que el casillero y su razón hablando de hoy: S1 80 × 10 → «82,5 kg · Subís +2,5 kg: la progresión de esta semana (+2,5 %)»; S1 80 × 7 → «80 kg · Mismo peso: la última vez no llegaste a 8 reps»; sin registros → «A elección · Primera vez… (RPE 8)»' },
  { id: 'v50.sug.02', area: 'App del alumno · sugerido hoy', fn: 'v42', input: { caso: 'hojaV50' },
    expect: { soloEnLaPrimeraPendiente: true, rpeJuntoAlObjetivo: true, noGuardaNada: true }, modo: 'subset',
    nota: 'La razón aparece solo en la serie que decide la carga del día (en la serie 2 con la 1 pendiente, no); el objetivo suma el esfuerzo de la semana («objetivo 8-10 reps · RPE 9»); abrir la hoja no escribe nada' },
  { id: 'v50.vol.01', area: 'Builder · volumen por músculo (cálculo)', fn: 'v42', input: { caso: 'builderV50' },
    expect: { leeElTexto: true, soloBloquesDeTrabajo: true, rangosPorGeneroYNivel: true, diaRealYOpcional: true, listaLoQueNoReconoce: true, avanzadoRangoCompleto: true }, modo: 'subset',
    nota: 'Lee el texto como las filas de dosis (nombre en el título, notas en el medio, letras B / D, back-off que suma series); sin entrada en calor, cardio ni finishers. Rangos del Banco: alumna intermedia = 70 % (glúteo 14-25), avanzado = rango completo (pecho 10-16); los días opcionales no cuentan y el desglose usa el número real del día. Lo que no está en la biblioteca se lista aparte' },
  { id: 'v50.vol.02', area: 'Builder · volumen por músculo (vista)', fn: 'v42', input: { caso: 'builderV50' },
    expect: { indicadorEnLaMesa: true, enMenuPlan: true, abreDetalle: true, enVivo: true, cierraConEsc: true, panelUnificado: true, enCtrlK: true, soloLectura: true }, modo: 'subset',
    nota: 'Indicador compacto en la mesa (ícono de barras, cian si todo está en rango, con una insignia naranja que cuenta los grupos fuera de rango; el resumen completo en el título), para que la mesa siga en una sola línea a 1440 px, detalle con una fila por grupo y sin emojis, que se recalcula al escribir en un bloque; Esc lo cierra; el panel «Volumen semanal de series efectivas» usa la misma cuenta y tiene «Ver detalle»; también en «Plan» y Ctrl+K; no escribe claves nuevas' }
]);

/* ============================================================
   CASOS · v45: rótulos de tips tolerantes (Builder y app), ejercicios sin título propio en el Builder, video siempre al lado del ejercicio,
   selectores y menús de Semana y Día, RPE objetivo por semana (S1 → S3 gradual, S4 descarga) con las cargas computadas acompañando la
   proyección, y las 6 sesiones base de Running en el Banco. Adaptador v42 (runner.html); el Builder usa la pasada del sandbox (medirV45).
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v45.tips.01', area: 'Coaching Tips · rótulos tolerantes', fn: 'v42', input: { caso: 'tipsTolerantes' },
    expect: { alumnoRotula: true, builderRotula: true, sinRotuloSigueSiendoNota: true, renderConRotulos: true }, modo: 'subset',
    nota: '«- SET-UP:», «**EJECUCIÓN:**», «Set-up —», «[CUIDADO]», «Control / cuidado:», «1) PROGRESIÓN:», con emoji adelante o con la letra de la estación en minúscula se leen como su rótulo, en el Builder (vista del alumno y revisión) y en la app (ESTRATEGIA BIOMECÁNICA & TIPS). Una línea sin rótulo sigue siendo «Nota». El texto guardado no cambia' },
  { id: 'v45.bld.01', area: 'Builder · ejercicios sin título propio', fn: 'v42', input: { caso: 'builderEjercicios' },
    expect: { etiquetaCompacta: true, codigoEnPlaca: true, sinRepetirEncabezado: true, placeholderDeBloque: true, planIntacto: true }, modo: 'subset',
    nota: 'Los ejercicios del bloque no se tratan como títulos: en la dosis cada uno lleva una etiqueta compacta (A1 en su placa + nombre corto, sin el inglés) y, en un bloque de un solo ejercicio cuyo título ya lo nombra, solo «Dosis». El título del bloque pide un título de bloque (no «Nombre del ejercicio»). El plan no cambia' },
  { id: 'v45.vid.01', area: 'Video · siempre al lado del ejercicio', fn: 'v42', input: { caso: 'videoAlLado' },
    expect: { equivalencias: true, videoAlLadoDelEjercicio: true, cajonVacio: true }, modo: 'subset',
    nota: 'El video «Rowing Erg» se pega junto a «Remo ergómetro» (equivalencias español ↔ inglés: remo / row, ergómetro / erg, cinta / treadmill, trineo / sled...) y el cajón de abajo queda vacío; antes, sin palabras en común, caía abajo suelto' },
  { id: 'v45.sel.01', area: 'Selectores de Semana y Día', fn: 'v42', input: { caso: 'selectores' },
    expect: { botonesTactiles: true, diaConPresencia: true, filasEnColumnas: true, activoNaranja: true, descripcionCian: true, vidrioConGrilla: true }, modo: 'subset',
    nota: 'SEMANA y DÍA a 48 px en Chakra Petch, el día ocupando el resto del ancho; los menús con vidrio y grilla, el activo en naranja y cada fila en columnas (rótulo | descripción en cian), con aire: nunca más «SEMANA 4Bloque D…» pegado' },
  { id: 'v45.rpe.01', area: 'RPE objetivo por semana', fn: 'v42', input: { caso: 'rpeSemanal' },
    expect: { eliteGradual: true, intermedioGradual: true, s3MayorQueS2: true, descargaMenor: true, sinDatos: true, descargaSinPauta: true }, modo: 'subset',
    nota: 'El RPE OBJETIVO de la cabecera sale del esfuerzo típico del día (la mediana, una línea = un valor) en S1 y progresa: S2 medio punto, S3 un punto (pico) y S4 su pauta de descarga. Élite: 8-9 / 9 / 9-10 / 6-7; intermedio: 7-8 / 8 / 8-9 / 6-7 (antes S2 y S3 quedaban en 8-10)' },
  { id: 'v45.rpe.02', area: 'Proyección S1-S4 y cargas computadas', fn: 'v42', input: { caso: 'proyeccionV45' },
    expect: { s2SinFallo: true, s3EsElPico: true, rpeMesoElite: true, rpeMesoIntermedio: true, cargaComputadaPorSemana: true, sinCargaNoCambia: true, ondularAcompana: true }, modo: 'subset',
    nota: 'Al asignar o proyectar (nunca sobre un plan guardado): S2 queda un escalón antes del pico (RIR 0-1 → 1), S3 es el pico y el RPE del mesociclo escala 8-9 / 9 / 9-10 / 6-7 (élite) y 7-8 / 8 / 8-9 / 6-7 (intermedio). Una carga computada al final de la línea («| 100 kg») acompaña a la semana: 102,5 / 105 / 85 kg. Lo que el alumno registra no pasa por acá' },
  { id: 'v45.run.01', area: 'Banco · 6 sesiones base de Running', fn: 'v42', input: { caso: 'running' },
    expect: { seisSesiones: true, tresBloques: true, objetivoYTips: true, tipsConRotulo: true, guiaDeEsfuerzo: true, sinEmojis: true, seccionDeportes: true, sinDosisDeFuerza: true }, modo: 'subset',
    nota: 'Rodaje Base Z2, Intervalos VO2 Máx, Tempo / Umbral, Fartlek, Cuestas + Técnica y Sesión Corta / Post-Fuerza: cada una con entrada en calor y técnica, parte principal con su guía de esfuerzo (RPE) y vuelta a la calma (como bloque de tiempo, no como activación), Objetivo fisiológico y Coaching Tips rotulados (SET-UP, EJECUCIÓN, CUIDADO, PROGRESIÓN, NOTA DEL DÍA), sin emojis ni dosis de fuerza en la carrera' }
]);

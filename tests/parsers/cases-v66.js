/* ============================================================
   CASOS · v66: proyección del mesociclo coherente y formato simple para el alumno (PDF / WhatsApp) en el Builder
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v66.mes.01', area: 'Builder · proyección del mesociclo', fn: 'v42', input: { caso: 'mesoV66' },
    expect: { escaleraEnDescarga: true, rirDesdeS1: true, posturalNuncaAlFallo: true, picoEsUnEscalon: true }, modo: 'subset',
    nota: 'En la descarga la escalera / pirámide pierde su último escalón con la serie; «Proyectar» toma el RIR de S1 (S2 un escalón, S3 dos, sin fallo en S2); posturales nunca a RIR 0; S3 del Banco es un escalón real' },
  { id: 'v66.mes.02', area: 'Builder · proyección del mesociclo', fn: 'v42', input: { caso: 'mesoV66' },
    expect: { sinEntradaEnCalor: true, metaExacta: true, plantillasCoherentes: true, detectaDesajustes: true, resumenReal: true }, modo: 'subset',
    nota: 'La entrada en calor no se ondula; fail solo en el pico y deload solo en la descarga; las plantillas del Banco quedan sin desajustes (con y sin «Proyectar»); el control detecta escaleras y metadata incoherentes; el aviso de asignación muestra la progresión real' },
  { id: 'v66.fs.01', area: 'Builder · formato simple (WhatsApp)', fn: 'v42', input: { caso: 'formatoSimple' },
    expect: { textoClaro: true, bisetYEscalera: true, semanaYDia: true }, modo: 'subset',
    nota: 'Texto para WhatsApp por día, bloque y ejercicio: series y repeticiones en palabras, carga, descanso, tempo y esfuerzo; biset, escalera y entrada en calor legibles; elige semana y día' },
  { id: 'v66.fs.02', area: 'Builder · formato simple (PDF)', fn: 'v42', input: { caso: 'formatoSimple' },
    expect: { pdfLegible: true, sinEmojisYEscapado: true, panelEnElBuilder: true, noGuardaNada: true }, modo: 'subset',
    nota: 'PDF A4 de letra grande con casilleros por serie y un día por hoja; sin emojis y con el texto escapado; panel en el Builder (menú Plan) con botones de 44 px; nunca guarda nada' }
]);

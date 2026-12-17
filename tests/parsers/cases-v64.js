/* ============================================================
   CASOS · v64: orientación (01 / 07), completar sin salto, dorado sutil, pautas parejas, criterio legible, pie y Story Card
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v64.ori.01', area: 'App del alumno · orientación', fn: 'v42', input: { caso: 'ordenDorado' },
    expect: { numeraBloques: true, numeroDoradoFino: true, completarSinSalto: true }, modo: 'subset',
    nota: 'Cada bloque lleva su posición «01 / 03» (solo cuentan los que se ven, sin duplicarse) en una placa dorada fina; al completar, la línea del bloque queda donde estaba el botón (desplazamiento instantáneo) antes de bajar al siguiente' },
  { id: 'v64.pau.01', area: 'App del alumno · pautas y criterio', fn: 'v42', input: { caso: 'ordenDorado' },
    expect: { doradoEnPautas: true, pautasParejas: true, criterioEnOraciones: true }, modo: 'subset',
    nota: 'PAUTAS TÉCNICAS con filete dorado fino; SET-UP / EJECUCIÓN / CUIDADO con el mismo vidrio y contraste; el Criterio del día se parte en oraciones sin perder texto' },
  { id: 'v64.cie.01', area: 'App del alumno · pie y Story Card', fn: 'v42', input: { caso: 'ordenDorado' },
    expect: { pieConAire: true, flotanteRespetaElPie: true, storySinBarritaBlanca: true, storyBotonesEnVidrio: true }, modo: 'subset',
    nota: 'El pie de autoría con aire sobre el botón flotante (que también se aparta de él); la Story sin cargas muestra un indicador vacío en vez del «—» gigante y con cargas el valor real; botones en vidrio separados' }
]);

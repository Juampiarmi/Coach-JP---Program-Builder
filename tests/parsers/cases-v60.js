/* ============================================================
   CASOS · v60: estaciones consecutivas de Fuerza con su conector «BLOQUES CONSECUTIVOS · PASÁ AL SIGUIENTE»
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v60.sig.01', area: 'App del alumno · estaciones consecutivas', fn: 'v42', input: { caso: 'estacionesConsecutivas' },
    expect: { conectorEntreEstaciones: true, textoConsecutivas: true, conectorSobrio: true, sinDuplicarAlRepintar: true }, modo: 'subset',
    nota: 'En un bloque de Fuerza, entre 01 y 02 (y entre 02 y 03) va un conector sobrio en vidrio oscuro, sin emojis: BLOQUES CONSECUTIVOS · PASÁ AL SIGUIENTE; repintar no lo duplica' },
  { id: 'v60.sig.02', area: 'App del alumno · estaciones consecutivas', fn: 'v42', input: { caso: 'estacionesConsecutivas' },
    expect: { descansoSigueEnPildora: true, noEnActivacionNiBiset: true }, modo: 'subset',
    nota: 'La píldora de descanso sigue compacta con 44 px de alto; la activación y el biset (que ya tiene su enlace) no llevan el conector' }
]);

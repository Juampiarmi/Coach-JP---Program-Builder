/* ============================================================
   CASOS · v59: descanso en píldora compacta, activación con sus videos y botón más visible, copias de rescate en IndexedDB
   (coachjp_respaldos › rescate) con localStorage solo como respaldo si IndexedDB no está.
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v59.des.01', area: 'App del alumno · descanso', fn: 'v42', input: { caso: 'descansoActivacion' },
    expect: { descansoCompacto: true, descansoConTextoYSegundos: true }, modo: 'subset',
    nota: 'INICIAR DESCANSO es una píldora compacta y centrada (no ocupa todo el ancho), con alto táctil de 44 px, filete fino, ícono en un círculo y los segundos' },
  { id: 'v59.act.01', area: 'App del alumno · activación', fn: 'v42', input: { caso: 'descansoActivacion' },
    expect: { videoEnLaActivacion: true, botonActivacionVisible: true, activacionCompletaEnCian: true }, modo: 'subset',
    nota: 'El video de un ejercicio de la activación va junto a su renglón; el botón ACTIVACIÓN se ve con filete y barra naranja (cian cuando está todo tildado)' },
  { id: 'v59.act.02', area: 'Builder · videos de la entrada en calor', fn: 'v42', input: { caso: 'builderV59' },
    expect: { activacionDetectaEjercicios: true, activacionCompilaSuVideo: true }, modo: 'subset',
    nota: 'En la entrada en calor escrita como en la Pizarra («nombre» y «2x8» en la línea siguiente) se detectan los ejercicios y su video viaja compilado a la app (antes el nombre se descartaba y el video no llegaba)' },
  { id: 'v59.res.01', area: 'Builder · copias de rescate en IndexedDB', fn: 'v42', input: { caso: 'builderV59' },
    expect: { rescateEnIndexedDB: true, mudanzaLiberaLocalStorage: true, rescateDesdeIndexedDB: true, respaldoEnLocalStorageSiFalla: true }, modo: 'subset',
    nota: 'La copia de rescate vive en IndexedDB (v1 la más reciente, v0 la anterior, con planes); las copias viejas de localStorage se mudan y se liberan; con 0 alumnos el rescate las encuentra ahí. Si IndexedDB no está, la copia sigue yendo a localStorage como antes' }
]);

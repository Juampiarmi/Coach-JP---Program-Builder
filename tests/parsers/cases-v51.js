/* ============================================================
   CASOS · v51: «máquina ocupada». El alumno cambia un ejercicio por una alternativa de su familia SOLO en esa sesión
   (state.cambiosEj['semana|día|bloque|ejercicio'] = { de, a, en, v, ts }, campo aprobado por el coach); las cargas no se mezclan con el original;
   el coach lo ve en el tablero de cumplimiento (evento cambio_ejercicio por la misma cola que «sesión completa»).
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v51.cam.01', area: 'App del alumno · máquina ocupada', fn: 'v42', input: { caso: 'cambioEj' },
    expect: { botonConAlternativas: true, hojaConAlternativas: true, guardaLaClaveAprobada: true, avisaAlCoach: true }, modo: 'subset',
    nota: '«Cambiar» aparece solo si el ejercicio tiene alternativas compiladas; la hoja dice «solo por hoy» y las lista con su estado de video. Elegir guarda exactamente { de, a, en, v, ts } en state.cambiosEj bajo semana|día|bloque|ejercicio y encola { tipo: cambio_ejercicio, dia, diaId, semana, de, a }' },
  { id: 'v51.cam.02', area: 'App del alumno · máquina ocupada', fn: 'v42', input: { caso: 'cambioEj' },
    expect: { muestraElReemplazo: true, otraSemanaVuelveElOriginal: true, volverAlOriginal: true }, modo: 'subset',
    nota: 'Esa semana y ese día la cabecera y la tarjeta de registro muestran el reemplazo con «Hoy en lugar de …» y «Volver al original»; la semana siguiente vuelve el ejercicio del plan. Volver al original borra la entrada y avisa al coach' },
  { id: 'v51.cam.03', area: 'App del alumno · máquina ocupada (cargas)', fn: 'v42', input: { caso: 'cambioEj' },
    expect: { noMezclaLasCargas: true, elReemplazoUsaSuHistoria: true }, modo: 'subset',
    nota: 'Si en S1 se hizo Prensa 200 × 10 en la posición del Hack squat, en S2 el Hack squat no hereda esos 200 kg (ni en la sugerencia ni en «Última vez»); con el mismo cambio en S2, la Prensa sí sigue su propia historia (205 kg)' },
  { id: 'v51.cam.04', area: 'Builder · máquina ocupada', fn: 'v42', input: { caso: 'builderV51' },
    expect: { porEjercicioDelPlan: true, porGenero: true, porSede: true, viajaCompilado: true, cambiosEnElTablero: true, seccionEnElDetalle: true }, modo: 'subset',
    nota: 'Alternativas para cada ejercicio de los bloques de trabajo (hasta 4, { es, en, v }), filtradas por género y por la sede del alumno, compiladas en PROGRAM_CONFIG.alternativas (no se guardan en el plan). El tablero de cumplimiento lista los cambios de las últimas 4 semanas (volver al original los anula) y marca el ejercicio que se cambió 2 veces o más' }
]);

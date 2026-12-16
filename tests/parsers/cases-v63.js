/* ============================================================
   CASOS · v63: placa de marca (blanco + naranja #EE5A12), rondas pendientes neutras, miniaturas, caja del nombre y botón flotante
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v63.ron.01', area: 'App del alumno · rondas del biset', fn: 'v42', input: { caso: 'marcaBlancoNaranja' },
    expect: { pendienteNeutra: true, cargasPendientesLegibles: true }, modo: 'subset',
    nota: 'La ronda pendiente es vidrio neutro de borde sólido y esquinas angulares (sin punteado rojizo); sus cargas (37,5×8, 15 reps) se leen mejor sin competir con las hechas, que siguen blancas' },
  { id: 'v63.mar.01', area: 'App del alumno · cifras de marca', fn: 'v42', input: { caso: 'marcaBlancoNaranja' },
    expect: { cifrasBlancoNaranja: true, barraSinDorado: true }, modo: 'subset',
    nota: 'Series en blanco y reps / escalera en naranja Coach JP; el número de estación blanco sobre naranja; D1 de la barra fija en naranja (el dorado queda para el escudo)' },
  { id: 'v63.min.01', area: 'App del alumno · miniaturas, nombre y botón flotante', fn: 'v42', input: { caso: 'marcaBlancoNaranja' },
    expect: { cajaNombreCentrada: true, miniaturaEncuadrada: true, flotanteConMargen: true }, modo: 'subset',
    nota: 'La miniatura se encuadra al centro (los títulos del video quedan afuera), nítida (v85); el nombre va centrado en su caja; el botón flotante tiene más margen y se aparta también de Cambiar, el video y el descanso' }
]);

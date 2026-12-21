/* ============================================================
   CASOS · v98 (BORRADOR): estándar de las 12 plantillas de Bodybuilding
   Cardio opcional y tradicional, formato editable de las sesiones base (PB.sesion), volumen del resumen calculado de los días,
   cues sin contradicciones y «Actualizar tips desfasados» (JPTD) sin pisar las notas del coach.
   ============================================================ */
(function(){
  var A = 'Plantillas de Bodybuilding (v98)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'v98', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v98.fmt.01', 'formato', { plantillas: 12, sesionesV98: true, dosisI: '4x5-7|1|180', dosisA: '5x5-7|1|180', bisetI: '3/4x8-10/12-15|1|90', bisetA: '3/4x8-10/12-15|1/0-1|90|drop', core: 'Core de la semana', cardio: true, recto: 1, tipoMalo: true, sinRastro: true }, 'Formato editable: cada sesión base se escribe con PB.sesion (ejercicios, series, reps, RIR, descanso, técnica, notas y bloques opcionales) y el avanzado solo lleva lo que cambia; un tipo de bloque desconocido avisa con el nombre de la sesión'),
    c('v98.est.01', 'estandar', { hyrox: [], bandas: [], cardioEnCalor: [], cardioFijo: [], partidos: [], largos: [] }, 'Las 12 plantillas: sin palabras de HYROX (SkiErg, trineo, wall balls, burpees), sin bandas en los bloques de trabajo, sin cardio en la entrada en calor, cardio solo opcional, ningún biset partido por el saneador y ninguna sesión de más de 90 minutos'),
    c('v98.vol.01', 'volumen', { conVolumen: 12, coincide: [], rango: [] }, 'El resumen de cada plantilla dice el volumen semanal real (los mismos números de EST.volumen sobre los días armados) y todos los grupos quedan dentro del rango del nivel'),
    c('v98.cue.01', 'cues', { barra: [], genero: [] }, 'Ningún tip de las 12 plantillas nombra una barra en un bloque sin barra ni habla en el género contrario de la plantilla'),
    c('v98.td.01', 'desfasados', { alDia: [], barra: true, rir: true, estacion: true, limpio: true, notaCoach: true, sinInventada: true, contexto: true }, 'JPTD marca los tips desfasados (implemento que el bloque no usa, RIR que contradice la dosis, pautas de una estación que ya no está), no marca un bloque al día, conserva la NOTA DEL COACH al fusionar la respuesta de la IA y le pasa a la IA el equipo real y el RIR de la dosis; las 12 plantillas quedan al día')
  ]);
})();

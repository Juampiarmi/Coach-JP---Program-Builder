/* ============================================================
   CASOS · v94: bloques por nivel (L3, L2, L1), variantes, fatiga acumulada, cambio de nivel y peso muerto L3
   ============================================================ */
(function(){
  var A = 'Bloques por nivel (v94)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'v94', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v94.niv.01', 'dosis', { tri: '12,9,6', pm: '5,4,3',
      l3: ['A1. Press lateral alternado sentado', '4x8-10 por lado | Tempo 2010 | RIR 2', 'A2. Extensión tríceps tras nuca a 2 manos', '4x10-12 | Tempo 3110 | RIR 1', 'A3. Flexiones diamante', '4x8-15 | Tempo 2010 | RIR 1', 'Rest 90s'],
      ultima: 'ÚLTIMA RONDA: hasta 8 reps más, manos en un banco. Cortá si se cae la cadera.',
      pm3: ['Peso muerto convencional', '1x3 (Aclimatación RPE 7) | Rest 120s', '1x5 (Top Set) | RIR 1 | Rest 180s', '3x6 (Back-off -8%) | RIR 2-3 | Rest 150s'] }, 'Las dosis aprobadas de las dos familias, nivel por nivel'),
    c('v94.niv.02', 'todas', { combinaciones: 42, problemas: [] }, 'Las 42 combinaciones: ejercicios de la biblioteca, ninguna variante suma series, la técnica de intensidad solo en L3 sin fatiga, pautas completas y en la app del alumno se leen todas'),
    c('v94.niv.03', 'fatiga', { series: true, rir: true, sinExtra: true }, 'Fatiga acumulada: una serie menos, un RIR más y sin la extensión de la última ronda'),
    c('v94.alu.01', 'alumno', { nivel: '3,2,1,2', hombro: 'hombro', codo: 'codo', lumbar: 'lumbar,lumbar', sano: '', avisa: true, prohibido: true, sinEscribir: true }, 'Nivel y variante salen de la ficha; un ejercicio prohibido no se agrega'),
    c('v94.cam.01', 'ida', { igual: true, otroNivel: true, deshacer: true, sinCampos: [] }, 'Cambiar de nivel y volver deja el bloque idéntico, se puede deshacer y no hay campos nuevos'),
    c('v94.cam.02', 'editado', { dosis: '5x12-15 | Tempo 3110 | RIR 1', tip: true, nota: true, avisa: true, semana2: true, semana3: true, sinTocar: true }, 'Lo editado a mano queda (dosis, tips y semanas propias) y se informa antes de aplicar'),
    c('v94.cam.03', 'cargas', { nuevos: true, guardada: true, vuelven: true, a2Queda: true }, 'Las cargas no se mezclan: un ejercicio distinto estrena su posición y el de antes recupera la suya al volver'),
    c('v94.cam.04', 'ajeno', { bloque: null, parecido: null, banco: [] }, 'Un bloque que no salió de estas plantillas no muestra «Cambiar nivel»'),
    c('v94.ond.01', 'ondular', { s3Tri: ['4x8-10 por lado | Tempo 2010 | RIR 1', '4x10-12 | Tempo 3110 | RIR 1', '4x8-15 | Tempo 2010 | RIR 1'], bajoCero: [], otroBloque: '3x8 | RIR 1-0', propio: 0, delBanco: 0, sinReescribir: 0, cambiaNivel: true, descarga: true }, '«Ondular» no baja de RIR 1 en S2 ni S3 en estos bloques, en ninguna combinación ni con la dosis editada; un bloque común sigue igual y S4 descarga como siempre'),
    c('v94.ond.02', 'progresion', { auto: [], rpe: [], otro: true }, '«Progresión y cargas» respeta el mismo tope: RIR 1 o RPE 9 como mucho'),
    c('v94.pm.01', 'reemplaza', { dia: 1, quedan: 0, total: 3, avisos: 2, deshacer: true }, 'Peso muerto L3: toma el lugar de la bisagra más pesada de la semana, en su día, y avisa de las otras'),
    c('v94.pm.02', 'bloquea', { compartido: true, sinTocar: true, cambiar: true }, 'Si la bisagra más pesada comparte bloque, o ya hay una más pesada al cambiar de nivel, no se suma nada'),
    c('v94.pm.03', 'horas', { cerca: true, lejos: 0, rir: true, hip: true, calor: 0 }, '48 h con los días de la semana y RIR 2 o más en el resto; la entrada en calor no cuenta'),
    c('v94.ui.01', 'panel', { boton: true, abre: true, tactil: [], aplica: true, fila: true, crossfit: false }, 'Panel en el Builder: se abre, se aplica y los botones miden 44 px o más'),
    c('v94.ui.02', 'barra', { enDosRenglones: [], conLetraAncha: [], cortados: [] }, 'Las cinco acciones del día entran en un renglón desde 1250 px con el texto entero; con una letra más ancha (la web no cargó) tampoco pasan a dos renglones')
  ]);
})();

/* ============================================================
   CASOS · v92: encabezado corto del ejercicio en la app del alumno, rótulos ÚLTIMA RONDA / BASE CIENTÍFICA y videos en S2-S4
   ============================================================ */
(function(){
  var A = 'Alumno · encabezado corto (v92)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'v92', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v92.nc.01', 'nombres', { fueraDeBiblioteca: [], repetidos: [], masLargos: [], cantidad: true, sinEntrada: 'Ejercicio inventado', conIngles: 'Curl inclinado', conAclaracion: 'Curl martillo (agarre cerrado)' }, 'Cada nombre corto sale de un ejercicio real de la biblioteca, ninguno se repite y todos son más cortos que el original; sin entrada se ve el nombre completo'),
    c('v92.enc.01', 'triserie', { chips: ['RPE 8', 'RPE 9', 'RPE 9'], cortos: ['Press alternado', 'Tríceps nuca', 'Flexiones diamante'], cods: ['A1 · ', 'A2 · ', 'A3 · '], completos: true, sinRirNiTempoArriba: true, porLado: true, unSoloChip: true }, 'Triserie: código, nombre corto y un solo chip; el nombre completo sigue en la tarjeta para el reloj, los videos y el registro'),
    c('v92.enc.02', 'porcentaje', { chip: '80 %', cargaRepetida: false, rirAbajo: true }, 'Con % escrito el chip es el %, la celda de carga no lo repite y el RIR queda en las pautas'),
    c('v92.enc.03', 'tramos', { chip: 'RPE 9', filas: ['1 × 3 reps|Aclimatación|RPE 7|120s', '1 × 5 reps|Top Set||180s', '3 × 6 reps|Back-off -8%|RPE 7-8|150s'], rir: true }, 'Series escalonadas: manda el Top Set y solo se aclara el RPE de las series que se apartan'),
    c('v92.enc.07', 'rirComun', { chip: 'RPE 9-10', rir: true }, 'Series escalonadas con un solo RIR para todas: el chip sale de ese RIR y se explica una vez en las pautas'),
    c('v92.enc.04', 'sinDato', { chips: 0, nombre: true }, 'Sin RIR ni % escritos no aparece ningún chip: no se inventa una intensidad'),
    c('v92.enc.05', 'fuera', { calor: 0, abierto: 0 }, 'La Activación y los formatos abiertos (AMRAP) quedan como estaban'),
    c('v92.enc.06', 'chocan', { cortos: ['Extensión tríceps tras nuca a 2 manos', 'Flexiones diamante'], distinto: true }, 'Dos ejercicios de un mismo bloque que compartieran nombre corto se muestran completos'),
    c('v92.pau.01', 'pautas', { tempo: 'bajá en 3 s · frená 1 s abajo · subí en 1 s', rir: true, semana: '20 kg × 12, 12, 11, 10', soloLee: true, sinRepetir: true, sinS1: true, enOrden: 'A1,A2,A3' }, 'Pautas: tempo y RIR en un renglón y lo anotado la semana anterior, solo de lectura'),
    c('v92.pau.02', 'ultima', { enA3: 1, noEnPautas: true, textoEntero: true, conCodigo: 'A1', textoPlanIgual: true }, '«ÚLTIMA RONDA» se lee una sola vez, debajo de las reps de su estación'),
    c('v92.pau.03', 'base', { acordeones: 1, cerrado: true, entero: true, fueraDelAcordeon: false, alto: true }, '«BASE CIENTÍFICA» va en su acordeón, siempre cerrado y con el texto entero'),
    c('v92.rot.01', 'rotulos', { alumno: ['ÚLTIMA RONDA: x', 'BASE CIENTÍFICA: x', 'BASE CIENTÍFICA: x', 'A3 · ÚLTIMA RONDA: x'], builderIgual: true, importa: 'A3 · ÚLTIMA RONDA: x' }, 'Los dos rótulos se reconocen igual en la app, en el Builder y al importar, con viñetas, negritas o sin tilde'),
    c('v92.vid.01', 'videos', { s1: 3, s2IgualQueS1: true, s4IgualQueS1: true, semanaPropia: true, quitadoNoVuelve: true }, 'S2, S3 y S4 sin texto propio muestran los mismos videos que S1; una semana con texto propio usa los suyos y un video quitado no vuelve')
  ]);
})();

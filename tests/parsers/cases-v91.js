/* ============================================================
   CASOS · v91: pautas cortas del generador del Banco (objetivo, dosis, ejecución y cuidado) y los tres errores de texto corregidos
   ============================================================ */
(function(){
  var A = 'Banco · pautas cortas (v91)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'v91', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v91.tip.01', 'flexiones', { empujaElPiso: true, noExtension: true, cerradas: true, triceps: 'triceps', unaVez: true, tope: true, sinPeso: true, conPeso: true }, 'Flexiones diamante y cerradas con su propia técnica (antes usaban la de las extensiones) y drop-set con tope: una vez, última ronda, se corta cuando se hunde la cadera'),
    c('v91.tip.02', 'rango', { cadaUno: true, sinRangoDeA1: true, sinCarga: true, transiciones: 1 }, 'En un triset cada ejercicio progresa con su propio rango (antes el de A1 valía para los tres)'),
    c('v91.tip.03', 'barra', { press: [] }, 'Los textos de press y rumano hablan del peso, no de la barra: sirven con mancuernas'),
    c('v91.tip.04', 'plantillas', { problemas: [], bloques: true }, 'Bodybuilding, Hyrox y Box: sin rótulos viejos, objetivo de hasta 110 letras, una ejecución y un cuidado por ejercicio, una sola transición y una sola dosis, también en los bisets que se arman solos'),
    c('v91.tip.05', 'cambio', { corto: true, iaIgual: true, ficha: 2 }, 'Al cambiar un ejercicio entran las dos líneas cortas con su código; los tips con IA siguen con tres'),
    c('v91.tip.06', 'nota', { primeraEntera: 'día.', sinRepetir: 'Codos altos.', sola: 'Codos altos. Pausa de 1.5 segundos abajo.' }, 'La nota del coach nunca se corta a mitad de una oración y no repite lo que ya dice la transición'),
    c('v91.bib.01', 'biblioteca', { en: 'Seated Alternating Dumbbell Press', grupo: 'Hombros', patron: 'Empuje vertical', equipo: 'Mancuernas', riesgo: ['hombro'], video: '', lado: 2, pautas: 'press_v', otroNombre: 'Press Lateral Sentado', version: true }, 'Press lateral alternado sentado: en la biblioteca, con riesgo de hombro, alternado y video pendiente; el auto-formato no le cambia el nombre a «Press Lateral Sentado»')
  ]);
})();

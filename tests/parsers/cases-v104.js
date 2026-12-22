/* ============================================================
   CASOS · v104 (BORRADOR): vista del Banco como la del alumno, videos con el lector compartido y tríceps de Hombre 3 intermedio
   Lector: un nombre de la biblioteca de más de 45 caracteres («Curl de bíceps en banco inclinado con mancuernas») ya no se descarta como prosa; una instrucción larga sí.
   Vista: miniatura 76×54 o «SIN VIDEO», biset enlazado con un solo descanso, EMOM por minuto, tempo a la vista, estándar/extendida por día, sin emojis y sin tocar la plantilla.
   ============================================================ */
(function(){
  var A = 'Banco de Rutinas · vista y videos (v104)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'v104', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v104.lec.01', 'lector', { largosSinDetectar: [], prosaDetectada: 0, curlDelBiset: true }, 'Los nombres largos de la biblioteca se detectan (con «A2.» y el inglés, y con la dosis en el renglón siguiente); una instrucción larga sin números sigue sin contar como ejercicio; el curl inclinado del biset de Hombre 4 recibe su video.'),
    c('v104.ban.01', 'vista', { miniaturas: true, sinVideoConCartel: true, bisetsConUnDescanso: true, rotuloBiset: true, emom: true, tempo: true, duracion: true, sinEmojis: true, plantillaIntacta: true }, 'Previsualizar Hombre 4 avanzado: miniaturas del mismo lector que el alumno, «SIN VIDEO» cuando falta, biset enlazado con un solo descanso al cerrar la ronda, EMOM por minuto, tempo, estándar y extendida por día; nada cambia en S.banco.'),
    c('v104.ban.02', 'video', { abre: true, iframe: true, encima: true }, 'Tocar una miniatura abre el reproductor de la Biblioteca por encima de la previsualización.'),
    c('v104.h3.01', 'triceps', { tricepsH3: 3, rondasH3: 3, rondasH5: 2, pechoH5EnRango: true }, 'Hombre 3 intermedio hace 3 rondas del biset de tríceps (3 series por semana); Hombre 5 sigue en 2 porque el cruce suma al pecho, que ya está en el techo.')
  ]);
})();

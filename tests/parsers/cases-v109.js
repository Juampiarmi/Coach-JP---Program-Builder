/* ============================================================
   CASOS · v109 (borrador v2): vista TABLA de la app del alumno (094-ficha.js + 137-ficha.css)
   La ficha solo lee lo que ya muestran las tarjetas: no guarda nada, no cambia cargas ni el plan, y cada renglón lleva a su tarjeta.
   ============================================================ */
(function(){
  var A = 'Alumno · vista ficha (v109)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'v109', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v109.fx.01', 'barra', { hayBarra: true, textos: 'Detalle|Tabla|Imprimir o guardar en PDF', sinJerga: true, botones44: true, fichaOculta: true, tarjetasOcultas: true, unBloquePorBloque: true, vuelveATarjetas: true, noGuarda: true }, 'Detalle / Tabla e Imprimir (ícono) de 44 px: la tabla esconde las tarjetas (siguen en la página), tiene un bloque por bloque y no escribe nada en el teléfono'),
    c('v109.fx.02', 'filas', { hayEjercicios: true, setsIguales: true, repsIguales: true, pausaDelBoton: true }, 'Cada ejercicio de la ficha muestra las mismas series, reps y pausa que su tarjeta'),
    c('v109.fx.03', 'ir', { vaATarjetas: true, tarjetaVisible: true, vuelveAFicha: true, noGuarda: true }, 'Tocar el nombre lleva a la tarjeta (para registrar la carga) y «Volver a la ficha» regresa'),
    c('v109.fx.06', 'alineado', { hayColumnas: true, alineadas: true, sinColumnasVacias: true, iconosFuera: true }, 'Cada valor cae exacto bajo su rótulo (±1 px), sin columnas vacías, y el video o los tips no corren las columnas'),
    c('v109.fx.07', 'tips', { conTips: true, abre: true, textoPlano: true, cierraEscape: true, sinBotonSinTips: true, noGuarda: true }, 'Los tips de coaching de cada ejercicio se abren en un panel y se cierran con Escape; sin tips no hay botón'),
    c('v109.fx.04', 'imprimir', { hoja: true, mismasFilas: true, sinBotones: true, conTitulo: true, seLimpia: true, noGuarda: true }, 'La hoja para imprimir trae las mismas filas, sin botones, y desaparece al terminar de imprimir'),
    c('v109.fx.05', 'escape', { sinEtiquetas: true }, 'Un nombre con < y > se muestra como texto, nunca como HTML')
  ]);
})();

/* ============================================================
   CASOS · v86: Builder en orden, progresión por RPE y %, cargas del alumno, sesión simple, textos breves, IA sin cuelgues y arranque en frío
   ============================================================ */
(function(){
  var b = { caso: 'builderV86' }, t = { caso: 'alumnoV86' }, P = 'Builder · progresión S1–S4 (v86)', O = 'Builder · orden (v86)', I = 'Builder · sesión simple (v86)', A = 'App del alumno · RPE, % y textos breves (v86)';
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    { id: 'v86.pro.01', area: P, fn: 'v42', input: b, expect: { rpeSube: true, accesorios: true, porcentaje: true, rirCompatible: true, sinTempoInventado: true, escaleras: true }, modo: 'subset',
      nota: 'S1 RPE 7-8 → S2 RPE 8 → S3 RPE 9 (9-10 en aislamiento) con menos reps → S4 RPE 6-7 con menos series y las reps de S1; el % acompaña; lo escrito en RIR sigue en RIR; nunca se agrega tempo' },
    { id: 'v86.pro.02', area: P, fn: 'v42', input: b, expect: { noEscribeSolo: true, semanaPropiaSinMarcar: true, escribeLoMarcado: true, noPisaLoManual: true, s1Intacta: true, editable: true, tactil: true }, modo: 'subset',
      nota: 'Abrir la ventana no cambia el plan; una semana con dosis propia aparece como «Tuya» y sin marcar; se aplica solo lo marcado, con el texto editado' },
    { id: 'v86.car.01', area: P, fn: 'v42', input: b, expect: { reporteDeLaApp: true, lineasLibres: true, exactoOEstimado: true, listaLoQueNoLee: true, kilosDesdeElPct: true, noConfundeVariantes: true, guardaSoloConBoton: true, nuncaBaja: true }, modo: 'subset',
      nota: 'Lee el reporte de WhatsApp y líneas como «80x8 RPE 8»; 1RM = kg × (1 + (reps + RIR) / 30); la marca de la ficha se guarda solo con el botón y nunca baja' },
    { id: 'v86.car.02', area: P, fn: 'v42', input: b, expect: { compilaConKilos: true, planGuardadoIgual: true }, modo: 'subset',
      nota: 'Con marca en la ficha, «5x5 | 75%» llega al alumno como «75% (90 kg)»; el plan guardado sigue diciendo 75%' },
    { id: 'v86.ses.01', area: I, fn: 'v42', input: b, expect: { sinTempo: true, rpeYPct: true, bisetArmado: true, soloEsaSemana: true, listaLoQueFalta: true }, modo: 'subset',
      nota: 'Una sesión simple (nombre + dosis con RPE o %) se lee sin agregar tempo; con la semana 2 elegida escribe solo la semana 2 y avisa qué ejercicio no estaba en la base' },
    { id: 'v86.ord.01', area: O, fn: 'v42', input: b, expect: { arrancaPlegado: true, primerBloqueArriba: true, seAbreConUnToque: true, idsIntactos: true, resumen: true, logisticaEnUnRenglon: true, masOpciones: true, porLadoNoEsEjercicio: true }, modo: 'subset',
      nota: 'Datos del plan y del alumno detrás de un renglón con resumen; la logística de salón en un renglón que se abre; herramientas ocasionales del bloque en «Más opciones»' },
    { id: 'v86.ia.01', area: 'Builder · IA sin cuelgues (v86)', fn: 'v42', input: b, expect: { topePorTamano: true, barraConDetener: true, detenerCancela: true, errorConReintentar: true, promptsBreves: true, tipsCortosValidos: true }, modo: 'subset',
      nota: 'Tope total por pedido, barra con tiempo y Detener, error claro con Reintentar; los pedidos exigen una oración corta por objetivo y por tip' },
    { id: 'v86.alu.01', area: A, fn: 'v42', input: t, expect: { rpeNoEsEjercicio: true, rangoYDecimal: true, porcentaje: true, porcentajeConKilos: true, rirEscritoManda: true, prosaIntacta: true }, modo: 'subset',
      nota: '«4x8 | RPE 8» abría un ejercicio fantasma «RPE 8» y el % se perdía: ahora se leen como parte de la dosis' },
    { id: 'v86.alu.02', area: A, fn: 'v42', input: t, expect: { cortoQuedaIgual: true, ideaPrincipal: true, nadaSePierde: true, verMasAbre: true, tactil: true }, modo: 'subset',
      nota: 'Un texto largo muestra su primera idea y «Ver más» abre el resto en el lugar; el texto completo sigue ahí' },
    { id: 'v86.arr.01', area: 'App del alumno · arranque en frío (v86)', fn: 'v42', input: t, expect: { esperaElDiseno: true, sinTopeCorto: true, comparaFormas: true, escudoConColorPropio: true, mismoFondo: true }, modo: 'subset',
      nota: 'La pantalla de carga se levanta cuando el diseño final está quieto (antes a los 1,1 s fijos, con los estilos a medio llegar); el escudo no se repinta' }
  ]);
})();

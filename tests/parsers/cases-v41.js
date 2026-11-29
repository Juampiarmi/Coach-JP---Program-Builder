/* ============================================================
   CASOS · v41: reloj con grilla y vidrio (pantalla chica y grande), tips sin cortes letra por letra, aire entre bloques, RONDAS NORMALES centradas,
   EMOM con mayúscula y placas M1 / M2 / M3 parejas, Perfil & Ajustes más directo con la Guía arriba. Adaptador v42 (runner.html, función v42Caso).
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v41.timer.01', area: 'HUD TIMER · pantalla chica', fn: 'v42', input: { caso: 'timerChico' },
    expect: { relojDeArenaDeLinea: true, continuarNaranja: true, saltarSinDorado: true, minimizarYCerrarPareja: true, grillaYVidrio: true, aireAbajo: true }, modo: 'subset',
    nota: 'PREPARACIÓN con un reloj de arena de línea (no el emoji ⏳), CONTINUAR en el naranja de la app y SALTAR FASE sin el dorado suelto, minimizar y cerrar como pareja (ícono de línea, mismo tamaño), display con vidrio oscuro y grilla técnica y aire hasta «Cambiar modalidad»' },
  { id: 'v41.timer.02', area: 'Timer · pantalla grande', fn: 'v42', input: { caso: 'timerGrande' },
    expect: { nucleoConElEscudo: true, faseSeparada: true, relojHolgado: true, botonesDebajo: true, rayoSutil: true, vidrioConForma: true }, modo: 'subset',
    nota: 'El escudo se encuadra con el reloj, la ronda y la barra (.cf-core); «PREPARACIÓN · EN PAUSA» queda arriba con aire, los dígitos entran holgados, los botones van debajo de la punta, el rayo es muy sutil y el vidrio con grilla sigue la forma del escudo' },
  { id: 'v41.tips.01', area: 'Pautas · rótulos de los tips', fn: 'v42', input: { caso: 'tipsRotulo' },
    expect: { rotuloEntero: true, pistaDebajo: true, cortaDondeTerminaLaIdea: true, nuncaAMitadDePalabra: true, cortoQuedaIgual: true }, modo: 'subset',
    nota: 'El rótulo («[ PROGRAMACIÓN Y CARGA ]», «NOTA») va entero en su renglón (antes se partía letra por letra) y la pista va debajo, cortada donde termina una idea o entre palabras, nunca a mitad de palabra' },
  { id: 'v41.bloques.01', area: 'Tablero · bloques, rondas y EMOM', fn: 'v42', input: { caso: 'bloques' },
    expect: { mayusculaInicial: true, placasMismoAncho: true, nombresAlineados: true, rondasCentradas: true, aireAntesDelDropSet: true, aireEntreBloques: true }, modo: 'subset',
    nota: 'La consigna del EMOM empieza con mayúscula (solo la primera letra), M1 / M2 / M3 tienen el mismo ancho y los nombres arrancan alineados con o sin miniatura de video, RONDAS NORMALES y sus números van sobre la misma línea con aire antes del DROP-SET y hay más aire entre un bloque y el siguiente' },
  { id: 'v41.perfil.01', area: 'Perfil & Ajustes · Guía', fn: 'v42', input: { caso: 'perfil' },
    expect: { sinBloqueDeVoz: true, sinTamanoDeTexto: true, guiaArriba: true, subtituloAlDia: true, faqVozEnElTimer: true }, modo: 'subset',
    nota: 'Perfil sin el bloque largo de la voz ni el tamaño de texto (los controles siguen existiendo: chip VOZ del timer y «Tamaño de letra» del menú), la Guía justo debajo del programa activo con el subtítulo «La app · Técnica · RPE/RIR · Zonas FC y Glosario» y la respuesta del timer apuntando al botón VOZ' }
]);

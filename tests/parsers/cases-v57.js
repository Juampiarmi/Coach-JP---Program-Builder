/* ============================================================
   CASOS · v57: alternativas de CAMBIAR sin repetidos y ordenadas por equivalencia biomecánica; ajustes del coach (S.altAjustes, clave aprobada)
   desde la lista de CAMBIAR (Fijar / Ocultar / Restablecer) y el panel «Reemplazos personalizados».
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v57.alt.01', area: 'Builder · alternativas de Cambiar', fn: 'v42', input: { caso: 'builderV57' },
    expect: { sinRepetidos: true, casiIgualConCriterio: true, primeroLoEquivalente: true }, modo: 'subset',
    nota: 'Sin repetidos por nombre normalizado, por las mismas palabras de contenido («Press de banca agarre cerrado» = «Press banca con agarre cerrado») ni casi iguales (una palabra de más que no es variante: «Remo pecho apoyado…» / «Remo apoyado…»). Equipo, ángulo, agarre o unilateral siguen siendo otra variante. Primero lo del mismo patrón y nombre más parecido (Peso muerto rumano → sus variantes antes que el curl nórdico)' },
  { id: 'v57.alt.02', area: 'Builder · ajustes de reemplazos', fn: 'v42', input: { caso: 'builderV57' },
    expect: { claveAprobada: true, fijadoArribaYOcultoFuera: true, llegaALaAppDelAlumno: true, accionesEnCadaAlternativa: true, ocultarYRestablecerDesdeCambiar: true, panelConNunca: true, quitarTodoBorraLaClave: true, cierraConEsc: true }, modo: 'subset',
    nota: 'S.altAjustes = { v: 1, porEjercicio: { nombre: { ocultar, agregar, ts } }, nunca } (solo existe si hay ajustes). Fijar pone el equivalente arriba y Ocultar lo saca, también en las alternativas compiladas para la app del alumno. En CAMBIAR cada alternativa trae Fijar / Ocultar y hay Restablecer; el panel «Reemplazos personalizados» (Plan y Ctrl+K) lista lo fijado y oculto con ×, y «en todos» lo pasa a «no sugerir nunca»' }
]);

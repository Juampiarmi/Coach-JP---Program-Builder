/* ============================================================
   CASOS · v47: el selector ESTÁNDAR · 60 MIN / EXTENDIDA · 90 MIN (y su leyenda de complementarios) solo aparece en los días con cardio; sin él, el día
   muestra todos sus bloques (un core complementario no se pierde) y la preferencia del alumno no se toca. Control manual en el Builder («Plan»).
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v47.sel.01', area: 'App del alumno · selector 60 / 90 min', fn: 'v42', input: { caso: 'selectorVersion' },
    expect: { detectaCardio: true, ocultoSinCardio: true, visibleConCardio: true, sinSelectorMuestraTodo: true, conSelectorEstandarComoSiempre: true, preferenciaIntacta: true }, modo: 'subset',
    nota: 'Un día sin bloques de cardio (cardio, finisher, cierre metabólico, rodaje, intervalos, EMOM / AMRAP) no muestra el selector ni su leyenda y muestra TODOS sus bloques, también el core complementario, aunque el alumno esté en ESTÁNDAR. Un día con cardio lo muestra y ESTÁNDAR esconde los complementarios como siempre. El state.mode guardado no cambia' },
  { id: 'v47.sel.02', area: 'App del alumno · selector manual', fn: 'v42', input: { caso: 'selectorVersion' },
    expect: { manualOculta: true, manualMuestra: true, crossfitSinCambios: true }, modo: 'subset',
    nota: 'Con el control del coach: «oculto» lo saca aunque haya cardio (y se ven todos los bloques); «siempre visible» lo muestra aunque no haya. CrossFit no cambia' },
  { id: 'v47.bld.01', area: 'Builder · selector 60 / 90 min', fn: 'v42', input: { caso: 'builderV47' },
    expect: { enMenuPlan: true, porDefectoAutomatico: true, etiqueta: true, cicla: true, planIntacto: true }, modo: 'subset',
    nota: '«Plan» → «Selector 60 / 90 min: automático · siempre visible · oculto» cicla entre los tres; es un campo opcional del plan (meta.selectorVersion) que solo existe si el coach lo cambia y viaja a la app compilada. En automático el campo no existe y el plan queda idéntico' }
]);

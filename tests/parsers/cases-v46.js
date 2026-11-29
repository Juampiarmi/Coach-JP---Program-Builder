/* ============================================================
   CASOS · v46 (Builder): desplegables sin emojis (piel HUD) y «Versiones de esta sesión» — fotos del plan solo en memoria, con
   tope, que dejan volver a un estado anterior con dos toques sin crear claves nuevas. Pasada del sandbox (medirV46); todo se deshace.
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v46.hud.01', area: 'Builder · sin emojis en los desplegables', fn: 'v42', input: { caso: 'builderV46' },
    expect: { desplegablesSinEmojis: true, opcionDeModalidadLegible: true }, modo: 'subset',
    nota: 'Las opciones de los desplegables del Builder (modalidad del bloque, sede, disciplina, nivel...) quedan sin emoji —un <option> no puede llevar un ícono de línea— y con su texto intacto («Carga · Fuerza»)' },
  { id: 'v46.ver.01', area: 'Builder · versiones de esta sesión', fn: 'v42', input: { caso: 'builderV46' },
    expect: { fotoTrasGuardar: true, enMenuPlan: true, enCtrlK: true, panel: true, pideConfirmar: true, vuelveIdentico: true }, modo: 'subset',
    nota: 'Cada guardado con cambios deja una foto del plan con la hora y qué días cambiaron; «Versiones de esta sesión» (menú Plan y Ctrl+K) las lista con la ACTUAL marcada y «Volver a esta versión» pide un segundo toque. Al volver, el plan queda idéntico al de esa versión' },
  { id: 'v46.ver.02', area: 'Builder · versiones seguras', fn: 'v42', input: { caso: 'builderV46' },
    expect: { sinClavesNuevas: true, livianoEnMemoria: true, planIntacto: true }, modo: 'subset',
    nota: 'Las versiones viven solo en la memoria de la pestaña (ninguna clave nueva en el almacenamiento local), con tope de 25 por alumno y ~8 millones de caracteres en total; el plan de la pasada queda idéntico al final' }
]);

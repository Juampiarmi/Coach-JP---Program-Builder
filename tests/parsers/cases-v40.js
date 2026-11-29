/* ============================================================
   CASOS · v40: RPE coherente en la semana 1 (Banco y prompts de IA), tips del bloque agrupados por tema, aire en los encabezados,
   Guía con la pestaña «La app» y Builder (menú Plan, versión estándar / extendida del bloque, editor con lo operativo primero, RPE directo).
   Adaptador v40 (runner.html). Los casos de Builder usan la pasada del sandbox (medirV40), que deshace todo y verifica el plan intacto.
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v40.rpe.01', area: 'Banco · RPE de la semana 1', fn: 'v40', input: { caso: 'proyeccionS1' },
    expect: { eliteS1MasMargen: true, eliteAislamientoS1: true, facePullNoAlFallo: true, intermedioS1: true, s2ConservaLoEscrito: true, nombresIntactos: true, proyectarS1: true, mesoEscalonado: true }, modo: 'subset',
    nota: 'Al asignar una plantilla, la semana 1 ya no queda clavada en RPE 9-10: en élite sube un escalón de margen sin pasar de RIR 1-2 (RIR 0-1 → 1-2, RIR 0 → 1); en intermedio +1 RIR; face pull, rotadores y core quedan en RIR 1-2 / 2 (nunca al fallo). S2 queda un escalón antes del pico (desde v45: sin fallo, RIR 0-1 → 1) y S3 es el pico; el mesociclo élite queda 8-9 / 9 / 9-10 (desde v45) con fallo solo en S3 y S4 de descarga. Solo se aplica al asignar: ningún plan guardado se toca' },
  { id: 'v40.ia.01', area: 'IA · RPE de la semana 1', fn: 'v40', input: { caso: 'prompts' },
    expect: { s1SinFallo: true, volumenS1: true, accesoriosNoRpe10: true, posturalesRir2: true }, modo: 'subset',
    nota: 'Los prompts de élite piden la semana 1 a RIR 1-2 (el fallo queda para el pico), aislamientos a RIR 1, posturales y core a RIR 2 y aclaran que un face pull o un cierre metabólico no van a RPE 10' },
  { id: 'v40.tips.01', area: 'Pautas · tips agrupados', fn: 'v40', input: { caso: 'agrupar' },
    expect: { unGrupoPorTema: true, ordenNotaProgTec: true, plegadoDeEntrada: true, textoCompleto: true, pocosNoSeAgrupan: true, idempotente: true }, modo: 'subset',
    nota: 'En ESTRATEGIA BIOMECÁNICA & TIPS, con 3 tips o más los del mismo tema van juntos en un desplegable (Nota del día · Programación y carga · Técnica · Transición y descanso), con la lista de rótulos y la cantidad a la vista; un tema con un solo tip queda como estaba, con 1 o 2 tips no se agrupa nada y el texto se ve completo' },
  { id: 'v40.aire.01', area: 'Tablero · aire en los encabezados', fn: 'v40', input: { caso: 'aire' },
    expect: { tagConAire: true, bisetSeparado: true, tituloBisetConAire: true, tableroMovil: true }, modo: 'subset',
    nota: 'El rótulo del bloque y el encabezado del biset / triset tienen margen propio (no quedan pegados al borde ni al ejercicio anterior), y en el teléfono el tablero suma aire arriba' },
  { id: 'v40.guia.01', area: 'Guía · La app', fn: 'v40', input: { caso: 'guia' },
    expect: { primeraYActiva: true, cuatroPestanas: true, preguntasPlegadas: true, cubreLaApp: true, seAbre: true, cambiaDePestana: true, vuelve: true }, modo: 'subset',
    nota: 'La Guía abre en «La app»: preguntas frecuentes plegables (semana y día, versión estándar / extendida, RPE, registrar cargas y Cómo te fue, biset, unilateral ⇄, tips, timer con voz y pantalla completa, pausar, finalizar día, Story Card, historial). Técnica, Glosario y Zonas FC siguen igual' },
  { id: 'v40.bld.01', area: 'Builder · menú Plan y editor', fn: 'v40', input: { caso: 'builder' },
    expect: { menuPlan: true, enCtrlK: true, editorOrdenado: true, objetivoYTipsAbajo: true, pastillasEnRpe: true, chipsEnRpe: true }, modo: 'subset',
    nota: 'El menú «Plan» de la mesa junta copiar con Proyectar S1 → S2–S4 (RPE y volumen), Adaptar a la sede y Revisar el plan (también en Ctrl + K). En el editor del bloque va primero lo operativo (texto, series / reps / descanso / RPE, pastillas «RPE 8 · RIR 2») y abajo Objetivo del bloque · Tips / Notas, con el botón de IA debajo de los dos' },
  { id: 'v40.bld.02', area: 'Builder · versión del bloque', fn: 'v40', input: { caso: 'builder' },
    expect: { botonVersion: true, marcaExtendida: true, idaYVueltaIntacta: true, planIntacto: true }, modo: 'subset',
    nota: 'Desde el bloque se marca «Solo versión extendida» (el mismo campo optional de siempre: el alumno lo ve solo en EXTENDIDA · 90 MIN) y el resumen plegado lo dice; volver a tocarlo lo deja en las dos versiones y el plan queda idéntico' }
]);

/* ============================================================
   CASOS · v71: Builder y Exportar más claros (acciones sin cortar, un solo «Cambiar», conflictos con «Ir al bloque», explicación del
   mesociclo escaneable, Exportar en pasos) y reemplazos del alumno ejercicio por ejercicio (S.altAjustes.porAlumno, aprobado)
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v71.rep.01', area: 'Builder · reemplazos por alumno', fn: 'v42', input: { caso: 'builderV71' },
    expect: { listaDeLaAppIgualALaCompilada: true, soloLoCambiadoDelAlumno: true, quitarSacaDeLaApp: true, otroAlumnoSinCambios: true }, modo: 'subset',
    nota: 'Lo que el panel muestra es lo mismo que viaja en PROGRAM_CONFIG.alternativas; quitar para un alumno guarda solo ese cambio en S.altAjustes.porAlumno[id][ejercicio] = {ocultar, agregar, ts} y no toca a los demás alumnos' },
  { id: 'v71.rep.02', area: 'Builder · reemplazos por alumno', fn: 'v42', input: { caso: 'builderV71' },
    expect: { primeroArriba: true, sumarOtra: true, volverAOfrecer: true, restablecerBorraLaClave: true }, modo: 'subset',
    nota: 'Poner primero, sumar una de la biblioteca (tope de 4), volver a ofrecer lo quitado y restablecer; sin ajustes, la clave S.altAjustes desaparece' },
  { id: 'v71.rep.03', area: 'Builder · reemplazos para todos', fn: 'v42', input: { caso: 'builderV71' },
    expect: { todosUsaLosAjustesGenerales: true, alumnoGanaSobreTodos: true, todoVuelveSinClave: true }, modo: 'subset',
    nota: '«Todos los alumnos» usa los ajustes generales de v57 (sin porAlumno); lo elegido para un alumno gana sobre lo quitado para todos, solo para ese alumno' },
  { id: 'v71.rep.04', area: 'Builder · panel de reemplazos', fn: 'v42', input: { caso: 'builderV71' },
    expect: { botonEnCadaBloque: true, panelPorEjercicio: true, quitarDesdeElPanel: true, buscarYSumarDeLaBiblioteca: true, restablecerDesdeElPanel: true, cierraConEsc: true, planIntacto: true }, modo: 'subset',
    nota: '«Reemplazos del alumno» en la fila de acciones de cada bloque de trabajo (mismo alto que las acciones vecinas, 44 px en el celular; sin emojis); el panel lista cada ejercicio con lo que ve en la app, quita, busca y suma, restablece; Esc cierra y el plan no cambia' },
  { id: 'v71.bld.01', area: 'Builder · bloque sin redundancias', fn: 'v42', input: { caso: 'builderV71' },
    expect: { unSoloCambiar: true, sinVideoVinculadoRepetido: true, accionesDelDiaEnteras: true }, modo: 'subset',
    nota: 'Un solo «Cambiar» por ejercicio (se ocultan el ícono de sustitución del encabezado y el de la barra), sin «(Video vinculado)» repetido y con las acciones del día y las pestañas sin cortarse' },
  { id: 'v71.cf.01', area: 'Builder · conflictos', fn: 'v42', input: { caso: 'builderV71' },
    expect: { conflictoExplicado: true, irAlBloque: true }, modo: 'subset',
    nota: 'Un biset con dos poleas muestra «1 conflicto detectado», qué implica la logística de salón y un «Ir al bloque» que cambia de día, abre el bloque y lo marca' },
  { id: 'v71.exp.01', area: 'Exportar · revisión antes de compilar', fn: 'v42', input: { caso: 'builderV71' },
    expect: { auditoriaConDiaYBloque: true, conflictosVsAlertas: true, whatsappDelCoach: true, avisoSinWhatsapp: true }, modo: 'subset',
    nota: 'La auditoría lleva día y bloque (los textos de siempre no cambian); la leyenda separa conflictos de alertas antes de compilar; sin WhatsApp del coach hay un aviso claro' },
  { id: 'v71.exp.02', area: 'Exportar · orden y legibilidad', fn: 'v42', input: { caso: 'builderV71' },
    expect: { exportarEnPasos: true, camposLargosEnteros: true, entregaDelPlanActual: true, deployLegible: true, exportarSinEmojisNuevos: true }, modo: 'subset',
    nota: 'Pasos 1 a 5 (alumno y firma, revisión, descarga individual, entrega, compilación masiva); nombre del mesociclo y rol enteros; ficha y mensaje dicen de qué plan salen; código del deploy con contraste ≥ 7:1' },
  { id: 'v71.mes.01', area: 'Builder · explicación del mesociclo', fn: 'v42', input: { caso: 'builderV71' },
    expect: { explicacionEscaneable: true }, modo: 'subset',
    nota: 'Objetivo arriba con el perfil de bajada, tres ideas con su rótulo resaltado y el resto en «Ver la explicación completa»' }
]);

/* ============================================================
   CASOS · v48: tablero de cumplimiento del alumno (solo lectura: sesiones de la semana vs planificadas, RPE reportado vs objetivo, tonelaje, PRs,
   alertas) y buscador con autocompletado en el editor de bloques del Builder (pensado para el celular).
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v48.cum.01', area: 'Builder · tablero de cumplimiento (cálculo)', fn: 'v42', input: { caso: 'builderV48' },
    expect: { semanas: true, rpeVsObjetivo: true, prsSinRepetir: true, alertas14Dias: true, estados: true, planificadasPorFrecuencia: true }, modo: 'subset',
    nota: 'Semanas de lunes a domingo: una sesión repetida (mismo día del plan, misma semana, misma fecha) cuenta una vez y las de otro alumno no cuentan; planificadas = días no opcionales con bloques (o la frecuencia del alumno). El RPE reportado se compara con el punto medio del RPE de la semana del mesociclo que estaba haciendo. Un PR que llega por el feed y por el buzón aparece una sola vez. Las molestias de más de 14 días no alertan. Estados: alerta, al día, en curso, sin señal (7 días o más), sin datos' },
  { id: 'v48.cum.02', area: 'Builder · tablero de cumplimiento (vista)', fn: 'v42', input: { caso: 'builderV48' },
    expect: { enMenuPlan: true, abreDetalle: true, sinEmojis: true, cierraConEsc: true, vistaGeneral: true, generalADetalle: true, enCtrlK: true, soloLectura: true }, modo: 'subset',
    nota: '«Plan» → «Cumplimiento del alumno» abre el detalle (4 indicadores, 4 semanas) sin emojis; Esc lo cierra; la vista general lista a los alumnos y cada fila abre su detalle; también está en Ctrl+K. Abrir y cerrar el tablero deja los planes y las claves del almacenamiento idénticos' },
  { id: 'v48.bus.01', area: 'Builder · buscador con autocompletado', fn: 'v42', input: { caso: 'builderV48' },
    expect: { buscaOrden: true, buscaTolerante: true, insertaEnBiset: true, insertaSimple: true }, modo: 'subset',
    nota: 'Busca en español o inglés, sin tildes ni mayúsculas y por palabras en cualquier orden; primero lo que empieza con lo escrito y, a igual coincidencia, lo que tiene video. Al elegir, el ejercicio entra antes de la línea de descanso con la letra que sigue (A3.) y la dosis estándar, y dispara el mismo evento que el teclado' },
  { id: 'v48.bus.02', area: 'Builder · buscador en el editor', fn: 'v42', input: { caso: 'builderV48' },
    expect: { campoEnCadaBloque: true, listaConVideo: true, agregaConTeclado: true, guardaPorElCaminoDeSiempre: true, vuelveAlOriginal: true, cssMovil: true }, modo: 'subset',
    nota: 'Cada bloque tiene su campo «Agregar ejercicio…»; la lista muestra hasta 8 resultados con VIDEO / SIN VIDEO; ↓ + Enter agrega el elegido, limpia el campo y lo guarda en el plan por el camino de siempre (y volver el texto atrás deja el plan como estaba). La capa móvil (≤ 640 px) compacta las filas de dosis' }
]);

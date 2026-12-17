/* ============================================================
   CASOS · v69: asignar un plan con la memoria del navegador llena (guardado en el acto y vuelta atrás exacta) y PDF resumido pulido
   (sin YouTube, encabezados enteros en cada página, descanso y títulos sin cortes sueltos, entrada en calor clara)
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v69.mem.01', area: 'Builder · asignar sin lugar', fn: 'v42', input: { caso: 'asignarSinEspacio' },
    expect: { baseVuelveAtras: true, avisoClaro: true, baseConLugar: true }, modo: 'subset',
    nota: 'Plantilla base 2026 con el cupo simulado lleno (?jpSandbox=1): no se asigna, el plan, la ficha y lo guardado quedan idénticos y el aviso dice qué ocupa más (sin emojis, con «Ver qué ocupa la memoria»); con lugar se asigna y queda guardado en el acto' },
  { id: 'v69.mem.02', area: 'Builder · asignar sin lugar', fn: 'v42', input: { caso: 'asignarSinEspacio' },
    expect: { bancoVuelveAtras: true, bancoConLugar: true }, modo: 'subset',
    nota: 'Banco de Rutinas › Asignar: mismo blindaje (también vuelve el contador de usos de la plantilla) y con lugar asigna como siempre' },
  { id: 'v69.mem.03', area: 'Builder · memoria local', fn: 'v42', input: { caso: 'asignarSinEspacio' },
    expect: { memoriaNutricion: true, rescateLiviano: true }, modo: 'subset',
    nota: 'Las claves de la app de Nutrición del mismo sitio (coachjp-…) se muestran aparte y protegidas (nunca se liberan desde acá); la copia de rescate de respaldo en localStorage no duplica los planes si el sitio quedaría cerca del tope' },
  { id: 'v69.pdf.01', area: 'Builder · PDF resumido', fn: 'v42', input: { caso: 'fichaV69' },
    expect: { sinYouTube: true, encabezadoSeRepite: true, encabezadosEnteros: true, planIntacto: true }, modo: 'subset',
    nota: 'Sin links ni direcciones de YouTube; EJERCICIO · SERIES / RONDAS · REPS · RIR / CARGA · DESCANSO se repiten enteros arriba de cada página (bordes separados, margen superior 14 mm) y no se enciman' },
  { id: 'v69.pdf.02', area: 'Builder · PDF resumido', fn: 'v42', input: { caso: 'fichaV69' },
    expect: { descansoEnDosRenglones: true, descansoMedido: true, tituloSinPalabraSuelta: true, tituloMedido: true, calorClaro: true }, modo: 'subset',
    nota: '«1 min 15 s» y debajo «al cerrar la ronda», cada parte en un renglón; títulos largos de bloque balanceados (sin una palabra sola abajo); la entrada en calor dice «seguido, sin pausa» y sus filas se leen más livianas' }
]);

/* ============================================================
   CASOS · v44: la suite corre en GitHub antes de publicar (tools/test-runner.mjs + job «suite» de pages.yml) y la hoja de registro gana
   referencias de carga (discos por lado y aproximación en ejercicios con barra; «Última vez» cuando hay registro previo), «✓ y descansar»
   (registra y arranca el descanso del ejercicio en un toque) y el paso al ejercicio siguiente al completar uno.
   La parte asíncrona de la hoja corre en una pasada propia antes de los casos (prepararHoja44) y deshace todo lo registrado.
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v44.ci.01', area: 'CI · suite antes de publicar', fn: 'v42', input: { caso: 'ciSuite' },
    expect: { jobSuite: true, publicarEspera: true, scriptFallaSiHayRojo: true }, modo: 'subset',
    nota: 'GitHub corre index.html = src/, el chequeo de la app del alumno y TODA esta suite en Chromium headless (tools/test-runner.mjs, 1440 × 900); el deploy de Pages espera al job «suite» pero solo lo frenan los chequeos de integridad (job «checks»: index.html = src/ y app del alumno); la suite en rojo avisa sin dejar /gea/ y /nutrition/ fuera de línea (desde 2d7d403)' },
  { id: 'v44.hoja.01', area: 'Registro · referencias de carga', fn: 'v42', input: { caso: 'hojaV44' },
    expect: { discosPuros: true, aproximacionPura: true, referenciasEnLaHoja: true, mancuernasSinDiscos: true }, modo: 'subset',
    nota: 'Con barra (20 kg, en KG): «Discos por lado» (100 kg → 2×20; 62,5 → 20 + 1,25) y, en la serie 1, «Aproximación» 50 % × 8 · 70 % × 5 · 85 % × 2 (100 kg → 50×8 · 70×5 · 85×2; no se registran). Con mancuernas no aparecen. Todo es de solo lectura' },
  { id: 'v44.hoja.02', area: 'Registro · ✓ y descansar', fn: 'v42', input: { caso: 'hojaV44' },
    expect: { botonDescansar: true, registraYDescansa: true }, modo: 'subset',
    nota: '«✓ y descansar 1:30» registra la serie con el mismo «✓ Registrar» de siempre y arranca el descanso del ejercicio (el mismo INICIAR DESCANSO de la tarjeta, con su nombre). En un biset solo aparece al registrar la ronda entera (las estaciones van sin pausa)' },
  { id: 'v44.hoja.03', area: 'Registro · pasar al siguiente', fn: 'v42', input: { caso: 'hojaV44' },
    expect: { pasaAlSiguiente: true }, modo: 'subset',
    nota: 'Al completar la última serie de un ejercicio, la vista baja sola al próximo ejercicio con series pendientes y lo marca con un pulso breve (sin animación si el teléfono pide movimiento reducido). Solo desplazamiento: nada se guarda' }
]);

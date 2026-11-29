/* ============================================================
   CASOS · v54: escalera sin «S1…» (no se confunde con las semanas), más sobria y con el paso actual marcado; biset en escalera «ronda por ronda».
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v54.esc.01', area: 'App del alumno · escalera', fn: 'v42', input: { caso: 'escaleraRondas' },
    expect: { numeracionSinSemanas: true, escalonActualMarcado: true, sinEmojis: true }, modo: 'subset',
    nota: 'Los escalones se numeran #1, #2… (las semanas siguen siendo S1–S4); el que sigue según las series ya registradas va marcado y los hechos quedan tenues' },
  { id: 'v54.bis.01', area: 'App del alumno · biset en escalera', fn: 'v42', input: { caso: 'escaleraRondas' },
    expect: { parejaEnEscaleraEsBiset: true, cuadroRondaPorRonda: true, soloConLaMismaEscaleraYSinPausa: true, bisetPorTituloConservaLaEscalera: true, registroConRepsDeCadaRonda: true, rondaActualMarcada: true }, modo: 'subset',
    nota: 'Dos o tres ejercicios con la MISMA escalera y sin pausa propia salvo el último se hacen ronda por ronda: biset con el cuadro «RONDA POR RONDA · A1 → A2 · pausa 90 s» (una columna por ronda, una fila por estación), la dosis de cada estación «20→12» y el registro con las reps de cada ronda; la ronda que sigue va marcada. Escaleras distintas o con pausa propia siguen sueltas; un biset por título conserva la escalera' }
]);

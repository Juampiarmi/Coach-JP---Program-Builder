/* ============================================================
   CASOS · v54 → v55: la escalera va en un solo renglón centrado («20 - 18 - 16 - 14 - 12 REPS»), sin «S1…» (no se confunde con las semanas), sin
   casillas ni grillas, con el número que sigue marcado; dos ejercicios con la misma escalera se enlazan como biset.
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v54.esc.01', area: 'App del alumno · escalera', fn: 'v42', input: { caso: 'escaleraRondas' },
    expect: { numeracionSinSemanas: true, unSoloRenglon: true, escalonActualMarcado: true, sinEmojis: true }, modo: 'subset',
    nota: 'La pirámide 4x12-10-8-8 se lee «12 - 10 - 8 - 8 REPS» en un solo renglón, sin «S1…» ni «#1…» (las semanas siguen siendo S1–S4); el número que sigue según las series registradas va marcado y los hechos quedan tenues' },
  { id: 'v54.bis.01', area: 'App del alumno · biset en escalera', fn: 'v42', input: { caso: 'escaleraRondas' },
    expect: { parejaEnEscaleraEsBiset: true, renglonEnCadaEstacion: true, soloConLaMismaEscaleraYSinPausa: true, bisetPorTituloConservaLaEscalera: true, registroConRepsDeCadaRonda: true, rondaActualMarcada: true }, modo: 'subset',
    nota: 'Dos o tres ejercicios con la MISMA escalera y sin pausa propia salvo el último van como biset enlazado (marco, «sin pausa · pasá al A2», un solo descanso). Cada estación muestra el mismo renglón «20 - 18 - 16 - 14 - 12 REPS» (sin «20 → 12» ni cuadro aparte) y marca la ronda que sigue; el registro trae las reps de cada ronda. Escaleras distintas o con pausa propia siguen sueltas; un biset por título conserva la escalera' }
]);

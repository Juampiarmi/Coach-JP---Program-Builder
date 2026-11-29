/* ============================================================
   CASOS · v53: tira de escalera centrada y bisets enlazados en la app del alumno; vista rápida del bloque o del día en el Builder (sin exportar).
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v53.esc.01', area: 'App del alumno · escalera centrada', fn: 'v42', input: { caso: 'escaleraBiset' },
    expect: { piramideEnTira: true, tiraCentrada: true, escaleraEnTira: true }, modo: 'subset',
    nota: 'La pirámide (4x12-10-8-8) y la escalera (3x15-12-10) se ven como una tira centrada: encabezado simétrico «ESCALERA · N SERIES», un escalón por serie con sus reps y una barra proporcional, y la unidad abajo (con el RIR en la escalera). El descanso y el RIR de la pirámide siguen en sus filas' },
  { id: 'v53.bis.01', area: 'App del alumno · bisets enlazados', fn: 'v42', input: { caso: 'escaleraBiset' },
    expect: { biserieEnlazada: true, letrasConGuion: true, pausaCeroEnlaza: true, seriesRectasSiguenSueltas: true }, modo: 'subset',
    nota: 'Se enlazan como biset (marco y guía compartidos, un solo descanso al cierre): título «Biserie», letras con guion («C1 - …», conserva la letra C y saca el prefijo del nombre) y una pausa explícita en 0 entre ejercicios («3x10 | Rest 0s»). Dos ejercicios sin nada de eso siguen siendo series rectas' },
  { id: 'v53.vr.01', area: 'Builder · vista rápida del bloque o del día', fn: 'v42', input: { caso: 'builderV53' },
    expect: { botonEnCadaBloque: true, abreElBloqueEnSuDia: true, noGuardaProgreso: true, bloqueYDia: true, cierraConEsc: true, enPlanYCtrlK: true, planIntacto: true }, modo: 'subset',
    nota: '«Ver en la app» en la cabecera de cada bloque abre la app del alumno en la semana y el día que se editan, mostrando solo ese bloque; BLOQUE / DÍA cambia a todo el día; Esc cierra. Dentro de la vista la app no guarda progreso y el plan queda idéntico. También en «Plan» → «Ver el día en la app del alumno» y en Ctrl+K' }
]);

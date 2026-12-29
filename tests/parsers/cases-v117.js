/* ============================================================
   CASOS · v117 (borrador integral): parser «Pegar sesión completa» + Builder + vista del alumno
   Sesión FICTICIA de Snatch, sentadilla, metcon y accesorios, en texto plano (=== DÍA N ===, @, +, [COACHING TIPS], ESCALADO:) y en columnas «|»,
   leída en CrossFit y en Sports. Solo lee: no guarda nada ni toca planes, cargas, tipsDic ni memoria.
   ============================================================ */
(function(){
  window.JP_V117_TEXTOS = {"plano":"=== DÍA 1: Snatch, sentadilla y metcon ===\n[NOMBRE DEL DÍA] Snatch, sentadilla y metcon\n[FOCO DEL COACH] Velocidad bajo la barra y posiciones firmes.\n[WARM-UP]\n2 rondas:\n400m Row\n10 PVC Pass Through\n10 Air Squats\n[SKILL / STRENGTH] Snatch\nA. Build up sets:\nHang Power Snatch + Overhead Squat 5x(1+1) @ 60-70%\nB. Back Squat 5x3 @ 80%\nRest 2:00\n[OBJETIVO FISIOLÓGICO] Potencia y recepción estable.\n[COACHING TIPS] Pies firmes antes de tirar. Subí el peso solo si la recepción queda quieta.\n[FMOM] 12 min\nMin 1: 12 Cal Bike (any)\nMin 2: 10 Toes to Bar\nMin 3: 8 Burpees\n[WOD / METCON] For Time\n21-15-9\nThrusters @ 43/29 kg\nPull-ups\nESCALADO: Thrusters con 30/20 kg y ring rows.\n[COACHING TIPS] Partí el primer 21 en 12 + 9.\n[ACCESSORY / COOLDOWN]\n3 rondas:\n12 DB Row @ 22kg\n15 GHD Sit-ups\n[2º TURNO · ENDURANCE]\n30 min Z2 Run","pipes":"--- DÍA 1 ---\n[NOMBRE DEL DÍA- Snatch, sentadilla y metcon]\n[FOCO DEL COACH- Velocidad bajo la barra y posiciones firmes.]\nBLOQUE 1 [WARM-UP]: Entrada en calor\n- Row | 2 | 400 m | sin pausa\n- PVC Pass Through | 2 | 10 | sin pausa\nBLOQUE 2 [SKILL / STRENGTH]: Snatch\n- Hang Power Snatch + Overhead Squat | 5 | 1+1 | 90 s | @ 60-70%\n- Back Squat | 5 | 3 | 120 s | @ 80%\n[OBJETIVO FISIOLÓGICO] Potencia y recepción estable.\nBLOQUE 3 [EMOM]: EMOM 12\n- Cal Bike (any) | 12 | 12 cal | resto del minuto\n- Toes to Bar | 12 | 10 | resto del minuto\nBLOQUE 4 [WOD / METCON]: For Time 21-15-9\n- Thrusters | 21-15-9 | @ 43/29 kg\n- Pull-ups | 21-15-9\n[COACHING TIPS & ESTRATEGIA] Partí el primer 21 en 12 + 9.\nBLOQUE 5 [CORE]: Zona media\n- Plancha frontal | 3 | 40 s | 20 s\n- Hollow hold | 3 | 30 s | 60 s"};
  function c(id, expect, nota){ return { id: id, area: 'Importador + alumno · integral (v117)', fn: 'v109', input: { caso: 'integral117' }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v117.int.01', {
      avisoTipeo: true, titulosCF: 'WARM-UP|Snatch|EMOM 12 min|For Time 21-15-9|ACCESSORY / COOLDOWN|ENDURANCE', fasesCF: 'warmup|strength|metcon|metcon|accessory|endurance', emomCF: 'emom',
      fuerzaCF: 'Hang Power Snatch + Overhead Squat 5x(1+1) @ 60-70%|Back Squat 5x3 @ 80%|Rest 2:00', buildUp: true, sinPrefijos: true, anyNota: true,
      forTime: 'For Time 21-15-9|Thrusters @ 43/29 kg|Pull-ups', cierreCF: true,
      modalidadesSB: 'calentamiento|fuerza|metcon|metcon|accesorio|metcon', complejoSB: true,
      fuerzaPipesCF: '5x(1+1) Hang Power Snatch + Overhead Squat @ 60-70%|5x3 Back Squat @ 80%|Rest 120s', emomPipesCF: '12x12 Cal Bike|12x10 Toes to Bar',
      sinDobleArroba: true, sinRest0: true, previaCF: 'WARM-UP|SKILL / STRENGTH|WOD / METCON|WOD / METCON|ACCESSORY / COOLDOWN', coreSB: 'core', esquemaPipes: true
    }, 'v117: [FMOM] se lee como EMOM (con aviso); A./B., Ronda N, Build up sets y (any) nunca quedan como filas; el complejo 5x(1+1) es UNA fila (en Sports 5x1 con el complejo en los tips); 21-15-9 va al título; ACCESSORY es Carga · Accesorio y el 2º turno WOD / Cardio; ESCALADO y objetivo quedan en su campo; sin «@ @», sin «Rest 0s» sueltos y la vista previa de CrossFit dice la fase, no «BLOQUE N»'),
    c('v117.int.02', {
      marcas: true, etiquetaDia: true, tituloFoco: true, hintVersion: true, tablaComplejo: '5|1+1|60-70%', tablaSentadilla: '5|3|80%', tablaEmom: 'MIN 1,MIN 2', tablaRondas: '3,3|DB Row @ 22 kg', estacionesCircuito: '01,02', noGuarda: true
    }, 'v117 · alumno: sin [NOMBRE DEL DÍA] / [FOCO DEL COACH] en pantalla, la pestaña y el foco usan el título del día, «suma 1 bloque complementario» (antes «Seión … uma»), la Tabla lleva series, reps y carga del CrossFit a sus columnas, el EMOM numera MIN 1 / MIN 2, «3 Rounds» va a SETS y unas rondas sin biset se numeran 01 / 02 (A1 / A2 solo en un biset de verdad)')
  ]);
})();

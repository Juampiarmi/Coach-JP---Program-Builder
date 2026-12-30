/* ============================================================
   CASOS · v120: trabajos en partes, «Sigue» del descanso, rondas sin número suelto, accesorios con micro-etiquetas y pastillas vidriadas
   Bloques FICTICIOS importados con el lector del Builder (mismas reglas que un plan real); nada se guarda ni toca planes, cargas, tipsDic ni memoria.
   Las reglas son estructurales: partes correlativas por título base + sufijo, cantidades sueltas, marca de importado canónico (weekItems con false).
   ============================================================ */
(function(){
  window.JP_V120_TEXTOS = {
    dia: '=== DÍA 1: Prueba ===\n[SKILL / STRENGTH] Empuje y tracción · parte 1\n5 min AMRAP:\n6 Strict press @ 70 kg\n6 Strict pull ups\nRest 3:00\n\n' +
      '[SKILL / STRENGTH] Empuje y tracción · parte 2\n5 min AMRAP:\n4 Push press @ 70 kg\n2 Rope climbs\n\n' +
      '[WOD / METCON] Zona media\n2 min work / 2 min rest x 3 rounds:\nRonda 1: 20 Box jump overs + Max reps T2B\nRonda 2: 20 Box jump overs + Max reps V-ups\nRonda 3: 20 Box jump overs + Max reps GHD sit ups\n\n' +
      '[ACCESSORY / COOLDOWN] Accesorios de torso\nSuperset 4 rounds:\n10-12 Remo prono con mancuernas @ heavy load\n10-15 Y raises\nRest 2:00',
    series: '=== DÍA 1: Pierna ===\n[FUERZA] Sentadilla\n4x8 Sentadilla trasera @ 70%\n3x10 Prensa a 45 grados'
  };
  function c(id, expect, nota){ return { id: id, area: 'Alumno · partes, «Sigue» y pastillas (v120)', fn: 'v109', input: { caso: 'partes120' }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v120.pp.01', {
      de: 'Push and pull|Parte 1 ; Engine|Parte A ; Snatch|Parte 2 ; Fuerza|Parte 1 ; Push and pull|Parte 3 ; - ; - ; - ; -',
      unaSeccion: true, dosPartes: 'Parte 1,Parte 2', numeros: '1,2,3', contador: 3, placas: '1|Parte 1,1|Parte 2,2|,3|', descansoEntrePartes: '3:00', iniciarPorParte: 0, formatoParte: true
    }, 'v120 · partes: «· parte 1» / «· parte 2» correlativos (o «Part A», «(pt. 2)») son un solo trabajo: una sección con dos subsecciones, sin INICIAR por parte; numeración, contador del día y placas cuentan 3 bloques; «Bloque parte» o «Partes del cuerpo» no son partes'),
    c('v120.pp.02', {
      sigueParte1: 'Parte 2 · 5 min AMRAP · Push press · 4 reps', sigueParte2: 'Zona media', sigueUltimo: 'Cierre del día: FINALIZAR DÍA Y ENVIAR REPORTE',
      restSigue: 'Parte 2 · 5 min AMRAP · Push press · 4 reps', restFinSalta: true, sinOrigenNoSalta: false
    }, 'v120 · descanso: desde la parte 1 «Sigue» es la parte 2; desde la parte 2, el bloque que sigue en el día (nunca el último); al terminar o saltar el descanso la Tabla va ahí; sin origen en un bloque (tarjeta de registro, Bodybuilding) no cambia nada'),
    c('v120.pp.03', {
      rondas: 'Ronda 1,Ronda 2,Ronda 3', rondasSinReps: true, rondasSinGuion: true, rondasTexto: '20 Box jump overs + Max reps T2B', pastillaVidrio: true
    }, 'v120 · «Ronda N: 20 Box jump overs + Max reps T2B»: el dígito dentro de «T2B» no es una cantidad; el 20 queda en el texto (sin columna suelta a la derecha ni «–») y la ronda va en una pastilla vidriada'),
    c('v120.pp.04', {
      accMx: true, accSinFranja: true, cargaPesada: 'Remo prono con mancuernas|heavy load', cargaSinCorte: true, tipo: 'Superset', accSinGuion: true, crossfitIgual: true
    }, 'v120 · accesorios importados (Superset): micro-etiquetas sin franja ni «–», «heavy load» como carga en un renglón, el tipo en una pastilla; igual en Sports (importado canónico) y en CrossFit'),
    c('v120.pp.05', {
      bbIgual: true, bbSinGrupo: true, bbSinPastillas: true, noGuarda: true
    }, 'v120 · Bodybuilding: un bloque por series sigue con su franja de columnas, sin agrupar ni pastillas nuevas; no se guarda nada'),
    c('v120.pp.06', {
      unPie: 1, pieUnaLinea: true, cola: '300/180,300/0', resumen: '5 min ON · 3 min REST · 5 min ON', sepCompacto: true, coreCajasTx: 'Intervalos 2 min / 2 min | 3 rondas | 12 min', timerCola: 'intervalos|300/180,300/0|Parte 1 de 2', aMano: 'null',
      coreSinIniciarArriba: true, coreCajas: true, coreReloj: 'intervalos|120/120|3', sepCaja: true, tipoCaja: true, bbSinPie: true, noGuarda: true
    }, 'v120 · cierre: un solo INICIAR al pie del trabajo en partes lanza la cola encadenada (5 ON / 3 REST / 5 ON, el último sin descanso) en el timer; tocar un campo a mano la descarta; el Core sin INICIAR arriba, tiempos en cajas y su reloj con 3 rondas (una fila por ronda, no 3 × 3); DESCANSO y SUPERSET en caja táctica; Bodybuilding sin pie')
  ]);
})();

/* ============================================================
   CASOS · v118 (borrador canónico): formato CrossFit / híbrido «=== DÍA N ===» + [WARM-UP] / [SKILL / STRENGTH] / [WOD / METCON] / [ACCESSORY / COOLDOWN] / [COACHING TIPS]
   Sesión FICTICIA de 3 días (D1–D3), leída en CrossFit y en Sports. Las reglas son estructurales (esquema, rondas, cadenas «+», complejos, vocabulario de fases);
   estos textos son solo regresión. Solo lee: no guarda nada ni toca planes, cargas, tipsDic ni memoria.
   ============================================================ */
(function(){
  window.JP_V118_TEXTOS = {"canonico":"=== DÍA 1: Snatch, back squats y speed intervals ===\n[WARM-UP] Warm up\n2 rounds:\nRow 250m + 10 PVC pass throughs + 10 Air squats\n\n[SKILL / STRENGTH] Snatch\nEvery 90s x 5 sets:\n2 Snatch Balance + 1 Overhead Squat @ 60%\n[COACHING TIPS]\nRecepción quieta antes de subir el peso.\n\n[SKILL / STRENGTH] Back squats\n5x3 Back squat @ 80%\nRest 2:00\n\n[WOD / METCON] Speed intervals\nEvery 4:00 x 4 sets:\n500m Row\n12 Wall balls @ 9/6 kg\n[COACHING TIPS]\nRitmo sostenible: las 4 series parejas.\n\n=== DÍA 2: Upper strength, core y gymnastics ===\n[WARM-UP] Warm up\n3 rounds:\nSki erg 100m + 10 Plank down ups + 20 Band pull aparts\n\n[SKILL / STRENGTH] Upper strength\nAMRAP 10 min:\n5 Barbell strict press + 10 Australian pull ups @ 70%\nRest 3:00\nAMRAP 10 min:\n4 Barbell push press + 8 Banded pull ups @ 70%\n[COACHING TIPS]\nCodos firmes en la recepción del push press.\n\n[WOD / METCON] Core conditioning\n2 min work / 2 min rest x 5 rounds\nRonda 1: 20 Hollow rocks + 10 V-ups\nRonda 2: 30s L-sit hold + 15 GHD sit-ups\nRonda 3: 20 Russian twists + 10 Toes to bar\nRonda 4: 10s HS hold + 12 Knees to elbows\nRonda 5: 40 Flutter kicks + 20 Sit-ups\n[COACHING TIPS]\nCostillas abajo en cada repetición.\n\n[WOD / METCON] Gymnastic endurance (opcional)\n10-1 reps:\nStrict pull ups\nPush ups\n\n[ACCESSORY / COOLDOWN] Upper accessory\nSuperset 3 rounds:\n12 Dual DB prone bent-over-rows @ heavy load\n15 Banded pull apart\n[COACHING TIPS]\nPausa de 1 segundo arriba en cada remo.\n\n=== DÍA 3: Cleans y engine ===\n[SKILL / STRENGTH] Cleans\n15 min:\n1 Power clean + 1 Hang squat clean @ 80% max hoy\n[COACHING TIPS]\nTerminá con levantamientos técnicamente sólidos.\nESCALADO: hang power clean solo si el squat clean no sale prolijo.\n\n[WOD / METCON] Engine\n3 rounds:\n400m Run\n15 Kettlebell swings @ 24/16 kg\n10 Burpees\n"};
  function c(id, expect, nota){ return { id: id, area: 'Importador + alumno · canónico CF / híbrido (v118)', fn: 'v109', input: { caso: 'canonico118' }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v118.can.01', {
      dias: 3, bloques: '4,5,2', canonico: 'true,true,true', bbNoCanonico: true,
      modalidadesSB: 'calentamiento|fuerza|fuerza|metcon / calentamiento|fuerza|core|metcon|accesorio / fuerza|metcon',
      sinCoachingEnFilas: true, tipsAlBloque: true, rondasConPrefijo: true, cadenaEntera: true
    }, 'v118: el día canónico se reconoce por el vocabulario de fases (no por un texto puntual); [SKILL / STRENGTH] = fuerza, [WOD / METCON] = metcon (core si es core); «Ronda N:» queda con su cantidad; [COACHING TIPS] va a los tips del bloque'),
    c('v118.can.02', {
      coreFmt: 'onoff|5|120|120|20', coreFilas: 'Ronda 1,Ronda 2,Ronda 3,Ronda 4,Ronda 5', coreSinEsquemaEnFila: true,
      escalera: 'escalera|10-1', escaleraMin: true, warmUnaFila: 'complejo', amrapSinTablaFuerza: true,
      snatch: '2 Snatch Balance + 1 Overhead Squat|60%', cleans: '1 Power clean + 1 Hang squat clean|80% max hoy', every90: true
    }, 'v118 · lector: «2 min work / 2 min rest x 5 rounds» es la consigna (5 rondas, 20 min, no fila 01); «10-1 reps:» es escalera; la cadena del warm-up y los complejos 2+1 / 1+1 quedan enteros'),
    c('v118.can.03', {
      sinProgramar: '|', heredaNull: 'A|B', fijarRespeta: true, escribirYVaciar: 'X|false', soloS1: true, franja: true,
      alumnoOculta: 1, alumnoItems: 0, alumnoSinBloque: true, bbHereda: 'A|B'
    }, 'v118 · semanas: un bloque canónico importado en Sports queda solo en S1 (weekItems[k] === false = sin programar); ni el Builder, ni Separar semanas, ni la vista del alumno lo replican en S2–S4. Bodybuilding (null) sigue heredando S1'),
    c('v118.can.04', {
      videos: '/,/,/,/,/', videosReales: 'Hollow rocks|V-ups ; HS hold|Knees to elbows ; Ski erg|Plank down ups|Band pull aparts',
      tablaCore: 'Ronda 1,Ronda 2,Ronda 3,Ronda 4,Ronda 5|', tablaSnatch: 'Snatch Balance + Overhead Squat|2+1|60%', tablaCleans: '1+1|80% max hoy', guion: 'bent-over-rows', textoIgual: true, noGuarda: true
    }, 'v118 · Builder y alumno: «work», «rest», «reps», «rounds» nunca piden video; «10s HS hold» busca «HS hold»; la Tabla muestra Ronda N sin SETS del bloque, los complejos como 2+1 / 1+1 con su carga; los nombres con guion no se parten')
  ]);
})();

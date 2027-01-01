/* ============================================================
   CASOS · v121: sin selector Estándar / Extendida en días CrossFit o híbridos, Warm up compacto con salto limpio, fuerza sin «01» suelto
   ni PAUSA repetida, accesorios encadenados en un solo bloque y barra del día sin filtraciones
   Bloques FICTICIOS importados con el lector del Builder (mismas reglas que un plan real); nada se guarda ni toca planes, cargas, tipsDic ni memoria.
   Reglas estructurales: marca de importado canónico (weekItems con false), sufijo «· superset N» del formateador, cantidad con unidad,
   descanso del bloque contra el intervalo del encabezado. Ningún nombre de ejercicio decide nada.
   ============================================================ */
(function(){
  window.JP_V121_TEXTOS = {
    dia: '=== DÍA 1: Prueba ===\n[WARM-UP] Warm up\n2 rondas aumentando la intensidad:\nRow 350m\n30s Superman hold\n10 DB Overhead Squat (por brazo)\n12 Cal Echo bike\n' +
      '8 Single arm dumbbell overhead walking lunge with pause (por pierna)\nRest 60s\n\n' +
      '[SKILL / STRENGTH] Snatch · parte 1\nEvery 90s x 5 sets:\n2 Snatch Balance + 1 Overhead Squat @ 60%\nRest 1:30\n\n' +
      '[SKILL / STRENGTH] Snatch · parte 2\nEvery 90s x 6 sets:\n1 Power snatch + 2 Overhead squat @ RPE 7\nRest 1:30\n\n' +
      '[SKILL / STRENGTH] Back squat\nEvery 2:00 x 6 sets:\n3 Back squat @ 75-90%\nRest 2:00\n[COACHING TIPS]\nEmpezá en 75% y construí hasta un triple pesado.\n\n' +
      '[ACCESSORY / COOLDOWN] Lower accessory\nSuperset 3-4 rounds:\n8 Dual DB deadlift @ 30 kg\n[COACHING TIPS]\nDel peso muerto pasá directo al farmer carry, sin pausa.\n\n' +
      '[ACCESSORY / COOLDOWN] Lower accessory · superset 2\n30m Farmer carry\nRest 60-90s\n\n' +
      '[ACCESSORY / COOLDOWN] Upper accessory · superset 1\nSuperset 3 rounds:\n10 Remo con mancuerna\nRest 60s\n\n' +
      '[ACCESSORY / COOLDOWN] Upper accessory · superset 2\n12 Face pull\nRest 60s',
    series: '=== DÍA 1: Pierna ===\n[FUERZA] Sentadilla\n4x8 Sentadilla trasera @ 70%\n3x10 Prensa a 45 grados'
  };
  function c(id, expect, nota){ return { id: id, area: 'Alumno · cierre CrossFit / híbrido (v121)', fn: 'v109', input: { caso: 'cierre121' }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    { id: 'v121.ci.07', area: 'Alumno · cierre CrossFit / híbrido (v121)', fn: 'v109', input: { caso: 'd3v121b' }, modo: 'subset', expect: {
      escrito: '1110', fuerza: '1110', musculacion: false, olimpico: true, versionMusc: false, sinVersion: true, bbVersion: false, deadlift: '|5|Deadlifts|70-75%', importador: 'fuerza,hipertrofia,hipertrofia', tag: 'FUERZA,FUERZA,FUERZA,HIPERTROFIA', limpio: '1110', sinCod: true, bbCod: '01',
      categorias: 'FUERZA,FUERZA,FUERZA', sinCodVisible: true, bajada: '3|1+1|Power clean + Hang squat clean', nombreAncho: true, cargaPareja: true, barraFondo: true, noGuarda: true
    }, nota: 'v121b · un día pegado antes de v118 (semanas programadas) pero escrito en notación CrossFit («15 min:», «3 sets:», «11 min:» en su propio renglón) se lee como uno canónico: sin «01» con un solo ejercicio, cada bloque con su categoría, «hipertrofia» por defecto pasa a FUERZA cuando la carga es un % del máximo o los renglones van a 5 reps o menos, y «3 sets:» de un bloque de fuerza son series (REPS 1+1), no rondas de un WOD; «5 Deadlifts @ 70-75%» va a REPS 5 · CARGA 70-75% (sin SETS: «11 min:» no dice series). El día no muestra Estándar / Extendida (un warm up solo no alcanza). El importador sin dosis NxM y con «@ 80%» da fuerza. Un bloque de Bodybuilding («Curl con barra · 3x12») queda igual: HIPERTROFIA, «01» y encabezado de columnas; y un plan de musculación (Hipertrofia, Fuerza Pura o Recomposición, metadata del plan) no cambia aunque traiga un finisher escrito así' },
    c('v121.ci.01', {
      canonicoSinVersion: true, canonicoSelector: false, cfSinOpcionales: true, cfConOpcional: false, bbConVersion: false, menuOculto: true, claseLimpia: true
    }, 'v121 · (a) sin Estándar / Extendida: un día importado canónico (semanas sin programar en false) o un día CrossFit sin bloques complementarios no muestra la fila 60 / 90 ni su leyenda; un día de Bodybuilding (o CrossFit con complementarios) sigue igual'),
    c('v121.ci.02', {
      sets: '2,2,2,2,2', reps: '350 m,30 s,10,12 cal,8', nombres: 'Row|Superman hold|DB Overhead Squat|Echo bike|Single arm dumbbell overhead walking lunge with pause', porLado: '3,5',
      cabecera: 'Aumentando la intensidad', pausaFinal: '1:00', pausaReloj: true, unaFila: true, mismoEje: true, sinHueco: true, sinCorte: true, crossfitIgual: true
    }, 'v121 · (b) Warm up compacto: «2 rondas aumentando la intensidad:» va a SETS y su aclaración a la cabecera; «Row 350m» lleva 350 m; «(por brazo)» se lee Por lado; un nombre corto queda en una fila con sus métricas y uno largo baja de renglón dentro de su columna: las métricas quedan a la derecha, en el mismo eje que el resto y sin hueco; la pausa final lleva su reloj; igual en CrossFit'),
    c('v121.ci.03', {
      unBloque: true, cods: '01,02', setsCadena: '3-4,3-4', sinPastillaSuperset2: true, sinBloqueSuelto: true, contador: 5, placas: '1|,2|Parte 1,2|Parte 2,3|,4|Superset 1,4|Superset 2,5|Superset 1,5|Superset 2',
      conPausaSigueEnPartes: 'Superset 1,Superset 2', crossfitUnBloque: true, tipCadena: true, rotuloIgual: true, codAncho: true
    }, 'v121 · (c) accesorios encadenados: «Lower accessory» + «Lower accessory · superset 2» sin descanso entre ellos (o con la nota «sin pausa») son un solo bloque con 01 y 02, las rondas para los dos y el contador del día sin el bloque suelto; un superset con descanso entre partes sigue en Superset 1 / Superset 2; el foquito del 01 sigue tras la fusión, 01 y 02 con el mismo rótulo de columnas y el mismo ancho'),
    c('v121.ci.04', {
      snatchSinCod: true, snatchSinPausa: true, snatchSets: '5,6', squatCat: 'Fuerza', squatSinCod: true, squatSinPausa: true, squatCarga: '75-90%', cfSinDescansoRepetido: true, cfSetsSnatch: '5,6', squatModal: 'Tips de coaching · 01', chipsIzq: true, sbCada: 'Cada 1:30,Cada 1:30', cfCada: 'Cada 1:30,Cada 1:30'
    }, 'v121 · fuerza: con un solo ejercicio en la parte o el bloque no hay «01»; la PAUSA igual al intervalo («Cada 1:30», «Every 2:00») no se repite; Back squat lleva su categoría; en CrossFit tampoco se repite «Descanso 1:30» ni la nota «Rest 1:30»; el modal de tips conserva «· 01»; la caja del intervalo va al eje izquierdo del bloque y se lee «Cada 1:30» en Sports y en CrossFit'),
    c('v121.ci.05', {
      bbIgual: true, bbConCod: true, bbSinCadena: true, barraFondo: true, barraSoloMx: true, barraOpaca: true, pieFranja: true, miniaturaVidrio: true, noGuarda: true
    }, 'v121 · Bodybuilding igual (franja de columnas, su numeración, sin fusión); la barra del día tapa la franja de arriba solo en días con Tabla CrossFit / híbrida; con la barra a la vista es opaca y una franja del fondo la acompaña hasta el borde (también debajo de los accesos rápidos); miniaturas en marco de vidrio oscuro; no se guarda nada'),
    { id: 'v121.ci.06', area: 'Alumno · cierre CrossFit / híbrido (v121)', fn: 'v109', input: { caso: 'tipsCF121' }, modo: 'subset',
      expect: { tipA: 'Nota|Trabajá la velocidad con cargas livianas.', abreTip: true, sinTipB: true, sinNotasRest: true, chips: 'Cada 1:30|Cada 2:00', bbSinTips: true },
      nota: 'v121 · CrossFit: las pautas del desplegable del tablero (nota técnica) van al foquito del único ejercicio, como en Sports; un renglón que solo repite el descanso del intervalo («Rest 2:00», «Rest 1:30») no aparece como tip, renglón ni nota; el intervalo se lee «Cada 1:30» / «Cada 2:00»' },
    { id: 'v122.tm.01', area: 'Alumno · foquito y video (v122)', fn: 'v109', input: { caso: 'tipsMedia122' }, modo: 'subset', expect: {
      tipFuera: true, slot: true, tipRenglon: true, bajada: 'sets+reps+carga · una fila · 1 · 3|1+1|70% del máximo de hoy · 1:30', partes: 2, tipsParte: '1,1', sinHuerfano: true, wuReps: '2 min,10,10,5+5,5', wuComplejo: 'Hip hinge + Hang muscle clean',
      wuCols: 'sets+reps,sets+reps,sets+reps,sets+reps,sets+reps', setsAlineados: true, pausaFila: 1, multi: '1|1|1|0|3', estacion: ' | EJECUCIÓN=Pelota al pecho y tirá con las piernas. | ', abreMulti: true, videoAdentro: true, bbIgual: true, noGuarda: true
    }, nota: 'v122 · (a) el foquito de un ejercicio es un control propio junto al nombre, fuera de la caja del video; (b) Warm up en 2 partes: la pauta de cada parte va al foquito de su sub-cabecera (nunca suelto debajo de un ejercicio), el complejo «5 Hip hinge + 5 Hang muscle clean» lleva REPS 5+5 como las demás filas, las columnas quedan alineadas y el descanso de la ronda va a su renglón «Pausa» con reloj; (c) un bloque de varios ejercicios muestra la nota del bloque una vez, en el foquito de la cabecera, y la caja del video no toca el filete entre filas. v123 · los videos salen del renglón a la pestaña «Videos» del pie del bloque (plegada, miniaturas oscuras que abren el mismo reproductor); el foquito va pegado al nombre solo si el ejercicio tiene tip (el «A2 · EJECUCIÓN» del bloque va al 2.º ejercicio); series de bajada con la pausa al pie y SETS · REPS · CARGA en una fila. Bodybuilding igual.' }
  ]);
})();

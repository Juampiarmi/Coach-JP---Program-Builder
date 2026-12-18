/* ============================================================
   CASOS · v83: un solo constructor para todos los formatos, tablero del alumno por formato y Modo Claro
   ============================================================ */
window.JP_V83 = {
  acumular: ['Acumular 3 minutos totales en cada ejercicio en la menor cantidad de cortes posible', 'DB farmer hold (2 mancuernas de 12 - 15 kg): acumular 3 minutos', 'Plancha frontal: acumular 60 reps', '', 'Cada vez que cortes: 10 crunches'],
  escalera: ['Completar 10 reps de cada uno, luego 20 y cerrar con 30', 'Australian pull up (anillas): 10 - 20 - 30 reps', 'Curl martillo (2 mancuernas de 5 - 7,5 kg): 10 - 20 - 30 reps'],
  emom: ['EMOM 16', 'Min 1: 3 hang squat cleans', 'Min 2: 2 hang squat cleans', 'Min 3: 1 hang squat clean', 'Min 4: descanso y aumento carga', '', 'Ronda 1: 65%', 'Ronda 2: 70%', 'Ronda 3: 75%', 'Ronda 4: 80%', '', 'Notas: ajustá la carga según sea necesario'],
  objetivo: ['5 sets:', '7 HSPU @ max deficit', '20 m farmer carry @ super heavy', 'Rest 1:1', 'Target round time: sub 2 minutes', '', 'MODIFYING', 'Usá paralelas o discos'],
  metcon: ['For Time:', '21-15-9', 'T2B', 'Burpees to plate (10 kg)', 'Time cap: 6:00', '', '-Rest 4:00-', '', 'For Time:', '75 Double Unders', '45 T2B', 'Time cap: 6:00'],
  amrap: ['AMRAP 12 min:', '10 Wall balls', '8 Burpees', '200 m run'],
  onoff: ['Assault bike 40s on : 20s off x 6 minutos'],
  fallo: ['2 sets', 'Curl supino con 2 mancuernas de 5 - 7,5 kg: máximas reps hasta fallo técnico', 'Descanso: 90 a 120 segundos'],
  clasicos: [['Press de banca', '4x8 | RIR 2', 'Rest 120s'], ['A1. Remo', '3 Series: 10-12 reps por lado | RIR 2', 'A2. Vuelos laterales', '3 Series: 12-15 reps | Descanso 90 s'], ['Laterales', '20-18-16-14-12 reps'], ['Sentadilla', '1x3 (Aclimatación) + 1x6 (Top Set) + 2x8 (Back-off) | RIR 1']],
  sesion: 'DÍA 1\n\nA:\nCLEANS\nEMOM 16\nMin 1: 3 hang squat cleans\nMin 2: 2 hang squat cleans\nMin 3: 1 hang squat clean\nMin 4: descanso\nRonda 1: 65%\nRonda 2: 70%\n\nB:\nMET-CON\nFor Time:\n21-15-9\nT2B\nBurpees to plate\nTime cap: 6:00\n-Rest 4:00-\nFor Time:\n75 Double Unders\n45 T2B\nTime cap: 6:00'
};
(function(){
  var A = 'Todos los formatos en un constructor (v83)', B = 'App del alumno · tablero por formato (v83)', C = 'App del alumno · Modo Claro y Oscuro (v83)', b = { caso: 'formatosV83' }, t = { caso: 'tableroV83' }, m = { caso: 'modoV83' };
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    { id: 'v83.lec.01', area: A, fn: 'v42', input: b, expect: { formatos: true, nadaSePierde: true, clasicosIguales: true }, modo: 'subset',
      nota: 'Acumulado, escalera, EMOM con carga por ronda, tiempo objetivo, For Time encadenados con descanso, AMRAP, trabajo / pausa y fallo se leen con su formato y sin perder renglones; series × reps en uno o dos renglones, bisets, escaleras de un ejercicio y tramos siguen con el lector de siempre' },
    { id: 'v83.bld.01', area: A, fn: 'v42', input: b, expect: { sinOpcionCrossFit: true, importa: true, cfViejoIntacto: true }, modo: 'subset',
      nota: 'El constructor ya no pide elegir «CrossFit & Hyrox»; una sesión pegada con EMOM y For Time entra en el flujo único; un plan viejo de CrossFit carga, se dibuja, guarda y compila sin cambiar' },
    { id: 'v83.bld.02', area: A, fn: 'v42', input: b, expect: { planillaLibre: true, soloElTramo: true, soloEsaSemana: true, tactil: true, entrega: true }, modo: 'subset',
      nota: 'La planilla muestra el formato con celdas editables: cambia solo el tramo tocado y solo esa semana; 44 px, sin emojis; el formato simple y el PDF salen completos' },
    { id: 'v83.alu.01', area: B, fn: 'v42', input: t, expect: { cadaFormato: true, relojes: true, notas: true, sinSeriesPorReps: true }, modo: 'subset',
      nota: 'Cada parte con su cabecera (formato, tope, descanso, objetivo, carga por ronda), su reloj configurado, penalizaciones y notas; nunca «3 series × …» inventado' },
    { id: 'v83.alu.02', area: B, fn: 'v42', input: t, expect: { clavesPropias: true, acumulado: true, resultado: true, mismasEntradas: true, tonelajeIgual: true }, modo: 'subset',
      nota: 'Registro con el almacenamiento de siempre: rondas y cortes en índices 42+, resultado del WOD en las notas __cont_; con o sin renglones en blanco las claves son las mismas; los segundos no suman tonelaje' },
    { id: 'v83.alu.03', area: B, fn: 'v42', input: t, expect: { registroViejoSeVe: true, tactil: true, sinEmojis: true }, modo: 'subset',
      nota: 'Un bloque que el alumno ya venía registrando se ve con el tablero nuevo y, debajo, «Lo que ya anotaste» con sus cargas, que no se tocan (v84); controles de 44 px o más' },
    { id: 'v83.modo.01', area: C, fn: 'v42', input: m, expect: { arrancaOscuro: true, unaSolaClave: true, contrasteClaro: true, contrasteOscuro: true, metricasIguales: true, enElMenu: true }, modo: 'subset',
      nota: 'Se elige en el menú o en Ajustes; guarda solo coachjp_alumno_tema; todo texto del bloque llega a 4,5:1 en los dos modos y las tres métricas de arriba no cambian de color' }
  ]);
})();

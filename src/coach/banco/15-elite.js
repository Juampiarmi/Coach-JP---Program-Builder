/* =========================================================
   PLANTILLAS BASE COACH JP · catálogo de Bodybuilding para el editor estructurado (21-estructura.js)
   Hasta v97 este archivo traía las sesiones propias del nivel avanzado (E_*). Desde v98 las plantillas de Bodybuilding usan las mismas sesiones en los dos niveles
   (12-dias-masculino.js y 13-dias-femenino.js) y el salto de nivel está en la dosis de cada bloque.
   Acá queda PB.ELITE: catálogo (tipo de estación L libre · M máquina · P polea, grupo muscular, carga axial), familias de swaps, rangos de volumen semanal y
   movimientos que no se ofrecen por defecto a las alumnas.
   ========================================================= */
(function(){
  'use strict';
  var PB = window.__jpPB; if(!PB) return;

  /* ---------- catálogo: nombre en la biblioteca -> { t: L libre · M máquina guiada · P polea, g: grupo muscular, ax: 1 = patrón axial pesado, h: rol de un bloque nuevo (H compuesto · A aislamiento) } ---------- */
  var CAT = {};
  function c(g, t, lista, ax, h){ lista.forEach(function(n){ CAT[n] = { t: t, g: g, ax: ax ? 1 : 0, h: h || 'A' }; }); }
  /* pecho */
  c('Pecho', 'L', ['Press de banca plano con barra', 'Press plano con mancuernas', 'Press inclinado con mancuernas', 'Press de banca inclinado con barra', 'Aperturas en banco inclinado', 'Fondos en paralelas'], 0, 'H');
  c('Pecho', 'M', ['Press de pecho convergente en máquina', 'Pec Deck / Contractor de pecho'], 0, 'H');
  c('Pecho', 'P', ['Cruce de cables en polea baja', 'Cruce de cables en polea alta', 'Press de pecho inclinado en polea']);
  /* hombros */
  c('Hombro anterior', 'L', ['Press de hombros sentado', 'Press militar sentado', 'Press Arnold sentado', 'Press de hombros agarre neutro con mancuernas'], 0, 'H');
  c('Hombro anterior', 'M', ['Press de hombros en máquina'], 0, 'H');
  c('Hombro lateral', 'L', ['Elevaciones laterales con mancuernas', 'Elevaciones laterales inclinado en banco']);
  c('Hombro lateral', 'P', ['Elevaciones laterales en polea baja', 'Elevación lateral inclinada polea baja', 'Elevaciones laterales cruzadas en polea']);
  c('Hombro posterior', 'L', ['Pájaro / Elevaciones posteriores inclinado']);
  c('Hombro posterior', 'M', ['Contractor de pecho / Pec Deck inverso']);
  c('Hombro posterior', 'P', ['Cruce de cables deltoides posterior', 'Face Pull con cuerda']);
  /* espalda */
  c('Espalda', 'L', ['Remo Pecho Apoyado en banco inclinado', 'Remo unilateral a una mano', 'Remo apoyado en banco inclinado', 'Dominadas lastradas', 'Pull-over con mancuerna', 'Encogimientos de hombros con mancuernas', 'Encogimientos sentados con mancuernas'], 0, 'H');
  c('Espalda', 'L', ['Remo con barra inclinado', 'Remo Pendlay'], 1, 'H');
  c('Espalda', 'M', ['Remo en máquina con barra T', 'Remo horizontal en máquina', 'Dominadas asistidas en máquina'], 0, 'H');
  c('Espalda', 'P', ['Jalón al pecho con agarre ancho', 'Jalón al pecho con agarre estrecho', 'Jalón al pecho agarre supinado', 'Remo en polea baja agarre en V', 'Remo sentado con agarre estrecho', 'Pull-over en polea alta brazos extendidos', 'Encogimientos en polea baja'], 0, 'H');
  /* brazos */
  c('Tríceps', 'L', ['Extensión tríceps tras nuca a 2 manos', 'Press francés en banco plano', 'Press francés con mancuernas plano', 'Patada de tríceps con mancuerna', 'Fondos de tríceps con peso', 'Flexiones diamante']);
  c('Tríceps', 'P', ['Extensión tríceps tras nuca con cuerda', 'Extensión tríceps polea alta barra recta', 'Extensión tríceps polea alta con cuerda']);
  c('Bíceps', 'L', ['Curl de bíceps en banco inclinado con mancuernas', 'Curl Araña con mancuernas', 'Curl martillo', 'Curl de bíceps con barra Z', 'Curl predicador / Banco Scott barra Z', 'Curl de bíceps con mancuernas']);
  c('Bíceps', 'P', ['Curl de bíceps tras la espalda', 'Curl de bíceps polea baja barra corta', 'Curl martillo con cuerda polea baja']);
  /* piernas */
  c('Cuádriceps', 'M', ['Hack squat', 'Prensa 45°', 'Sentadilla en multipower', 'Prensa horizontal', 'Extensión de cuádriceps', 'Extensión de cuádriceps a una pierna'], 0, 'H');
  c('Cuádriceps', 'L', ['Sentadilla con barra'], 1, 'H');
  c('Cuádriceps', 'L', ['Bulgarian split squat', 'Zancadas caminando', 'Step up al cajón', 'Zancada lateral', 'Split squat estático', 'Sentadilla sissy'], 0, 'H');
  c('Isquios', 'L', ['Peso muerto rumano', 'Peso muerto rumano con déficit'], 1, 'H');
  c('Isquios', 'L', ['Peso muerto rumano con mancuernas', 'Curl nórdico'], 0, 'H');
  c('Isquios', 'M', ['Curl femoral sentado', 'Curl femoral acostado', 'Curl femoral a una pierna acostado']);
  c('Glúteo', 'L', ['Hip thrust con barra', 'Hip thrust a una pierna', 'Puente de glúteo a una pierna', 'Puente de glúteo con banda', 'Patada de glúteo con banda', 'Sentadilla búlgara con torso inclinado', 'Hiperextensiones en banco a 45°', 'Abducción caminando con banda'], 0, 'H');
  c('Glúteo', 'M', ['Hip thrust en máquina', 'Patada de glúteo en máquina', 'Abducción sentado en máquina', 'Abducción de cadera en máquina']);
  c('Glúteo', 'P', ['Patada de glúteo en polea cruzada', 'Pull-through con cuerda en polea', 'Extensión de cadera en polea de pie']);
  c('Gemelos', 'M', ['Elevación de gemelos de pie', 'Elevación de talones sentado', 'Elevación de talones en prensa']);
  c('Gemelos', 'L', ['Elevación de talones a una pierna']);
  /* core */
  c('Core', 'L', ['Rueda abdominal', 'Elevación de piernas colgado', 'Elevación de piernas en banco', 'Crunch abdominal', 'Plancha lateral', 'Plancha frontal', 'Dead bug', 'Hollow body']);
  c('Core', 'P', ['Crunch en polea alta', 'Pallof press', 'Woodchopper en polea']);

  /* ampliación v8 de la biblioteca */
  c('Glúteo', 'L', ['Hip thrust con mancuerna', 'Puente de glúteo con barra', 'Patada de glúteo en cuadrupedia con mancuerna', 'Abducción de cadera acostada con banda', 'Puente de rana', 'Zancada con paso largo para glúteo'], 0, 'H');
  c('Glúteo', 'M', ['Hip thrust en multipower', 'Hiperextensión inversa'], 0, 'H');
  c('Glúteo', 'P', ['Abducción de cadera en polea baja']);
  c('Isquios', 'M', ['Peso muerto rumano en multipower'], 0, 'H');
  c('Isquios', 'P', ['Curl femoral de pie en polea']);
  c('Isquios', 'L', ['Curl femoral con pelota suiza']);
  c('Cuádriceps', 'M', ['Sentadilla péndulo', 'Sentadilla con cinturón'], 0, 'H');
  c('Cuádriceps', 'L', ['Sentadilla frontal con mancuernas'], 0, 'H');
  c('Gemelos', 'M', ['Elevación de talones en multipower', 'Elevación de talones en burro']);
  c('Gemelos', 'L', ['Elevación de talones sentado con mancuerna', 'Elevación de puntas de pie para tibial']);
  c('Core', 'L', ['Crunch inverso', 'Rueda abdominal de rodillas', 'Plancha con elevación de pierna', 'Hollow rock', 'Plancha lateral con elevación de cadera']);
  c('Core', 'L', ['Copenhagen plank']);      /* v103: método C4 */
  c('Core', 'M', ['Crunch en máquina']);
  c('Core', 'P', ['Pallof press de rodillas', 'Leñador en polea baja a alta']);
  c('Core', 'L', ['Transporte de maleta', 'Elevación de rodillas en paralelas', 'Plancha con toque de hombro']);      /* v97: core medible de Bodybuilding */
  c('Bíceps', 'M', ['Curl de bíceps en máquina']);
  c('Bíceps', 'L', ['Curl martillo en banco inclinado']);
  c('Tríceps', 'M', ['Extensión de tríceps en máquina']);
  c('Tríceps', 'P', ['Extensión de tríceps acostado con soga en polea baja']);
  c('Hombro lateral', 'M', ['Elevaciones laterales en máquina']);
  c('Hombro anterior', 'M', ['Press de hombros en multipower'], 0, 'H');
  c('Hombro anterior', 'L', ['Press de hombros a una mano con mancuerna'], 0, 'H');
  c('Hombro posterior', 'L', ['Pájaro con pecho apoyado en banco inclinado']);
  c('Espalda', 'L', ['Remo Seal con mancuernas'], 0, 'H');
  c('Espalda', 'P', ['Jalón al pecho agarre neutro', 'Remo en polea baja con apoyo de pecho'], 0, 'H');
  c('Espalda', 'M', ['Pullover en máquina']);
  c('Pecho', 'M', ['Press de pecho inclinado en máquina', 'Press de pecho declinado en máquina', 'Press inclinado en multipower'], 0, 'H');
  c('Pecho', 'L', ['Flexiones con pausa']);
  /* v103: ejercicios del rediseño de Bodybuilding */
  c('Isquios', 'L', ['Peso muerto convencional', 'Peso muerto con trap bar'], 1, 'H');
  c('Glúteo', 'L', ['Peso muerto Sumo'], 1, 'H');
  c('Isquios', 'L', ['Peso muerto rumano a una pierna'], 0, 'H');
  c('Espalda', 'L', ['Remo en barra T'], 1, 'H');
  c('Espalda', 'L', ['Dominadas con carga'], 0, 'H');
  c('Espalda', 'P', ['Jalón a una mano en polea alta'], 0, 'H');
  c('Hombro posterior', 'P', ['Face Pull sentado']);
  c('Hombro lateral', 'L', ['Elevación lateral a una mano apoyado']);
  c('Tríceps', 'L', ['Press francés neutro inclinado']);
  /* v103 (opción B aprobada): la zancada inversa de paso largo y la sentadilla sumo con mancuerna se cuentan como glúteo en el panel de volumen (solo el conteo: planes, claves y cargas no cambian) */
  c('Glúteo', 'L', ['Zancada inversa', 'Zancada inversa con déficit', 'Sentadilla sumo con mancuerna'], 0, 'H');
  c('Glúteo', 'M', ['Aducción en máquina']);

  /* ---------- familias de swaps: cualquier miembro puede reemplazar a otro de su familia ---------- */
  var FAM = [
    /* v8: familias de los ejercicios nuevos (se suman a las de abajo: las alternativas de un ejercicio son la unión de todas sus familias) */
    ['Hip thrust con barra', 'Hip thrust con mancuerna', 'Hip thrust en multipower', 'Puente de glúteo con barra', 'Puente de rana'],
    ['Patada de glúteo en polea cruzada', 'Patada de glúteo en cuadrupedia con mancuerna'],
    ['Abducción caminando con banda', 'Abducción de cadera en polea baja', 'Abducción de cadera acostada con banda'],
    ['Peso muerto rumano', 'Peso muerto rumano en multipower', 'Hiperextensión inversa'],
    ['Curl femoral acostado', 'Curl femoral de pie en polea', 'Curl femoral con pelota suiza'],
    ['Hack squat', 'Sentadilla péndulo', 'Sentadilla con cinturón'],
    ['Bulgarian split squat', 'Zancada inversa con déficit', 'Zancada con paso largo para glúteo'],
    ['Elevación de gemelos de pie', 'Elevación de talones en multipower', 'Elevación de talones en burro', 'Elevación de talones sentado con mancuerna'],
    ['Crunch abdominal', 'Crunch inverso', 'Crunch en máquina'],
    ['Rueda abdominal', 'Rueda abdominal de rodillas'],
    ['Pallof press', 'Pallof press de rodillas', 'Woodchopper en polea', 'Leñador en polea baja a alta'],
    ['Plancha lateral', 'Plancha lateral con elevación de cadera', 'Plancha con elevación de pierna', 'Hollow rock'],
    ['Curl de bíceps con barra Z', 'Curl de bíceps en máquina'],
    ['Curl martillo', 'Curl martillo en banco inclinado'],
    ['Extensión tríceps tras nuca a 2 manos', 'Extensión de tríceps en máquina', 'Extensión de tríceps acostado con soga en polea baja'],
    ['Elevaciones laterales en polea baja', 'Elevaciones laterales en máquina'],
    ['Press de hombros sentado', 'Press de hombros en multipower', 'Press de hombros a una mano con mancuerna'],
    ['Pájaro / Elevaciones posteriores inclinado', 'Pájaro con pecho apoyado en banco inclinado'],
    ['Remo Pecho Apoyado en banco inclinado', 'Remo Seal con mancuernas', 'Remo en polea baja con apoyo de pecho'],
    ['Jalón al pecho con agarre ancho', 'Jalón al pecho agarre neutro'],
    ['Pull-over en polea alta brazos extendidos', 'Pullover en máquina'],
    ['Press inclinado con mancuernas', 'Press de pecho inclinado en máquina', 'Press inclinado en multipower'],
    ['Press de banca plano con barra', 'Press de pecho declinado en máquina'],
    ['Flexiones diamante', 'Flexiones con pausa'],
    ['Press de banca plano con barra', 'Press plano con mancuernas', 'Press de pecho convergente en máquina'],
    ['Press inclinado con mancuernas', 'Press de banca inclinado con barra', 'Press de pecho inclinado en polea', 'Press de pecho convergente en máquina'],
    ['Cruce de cables en polea baja', 'Cruce de cables en polea alta', 'Aperturas en banco inclinado', 'Pec Deck / Contractor de pecho'],
    ['Press de hombros sentado', 'Press de hombros en máquina', 'Press militar sentado', 'Press Arnold sentado', 'Press de hombros agarre neutro con mancuernas'],
    ['Elevaciones laterales en polea baja', 'Elevaciones laterales con mancuernas', 'Elevaciones laterales inclinado en banco', 'Elevación lateral inclinada polea baja', 'Elevaciones laterales cruzadas en polea'],
    ['Pájaro / Elevaciones posteriores inclinado', 'Contractor de pecho / Pec Deck inverso', 'Cruce de cables deltoides posterior', 'Face Pull con cuerda'],
    ['Remo Pecho Apoyado en banco inclinado', 'Remo en máquina con barra T', 'Remo horizontal en máquina', 'Remo unilateral a una mano', 'Remo Pendlay'],
    ['Jalón al pecho con agarre ancho', 'Jalón al pecho con agarre estrecho', 'Jalón al pecho agarre supinado', 'Dominadas lastradas', 'Dominadas asistidas en máquina'],
    /* v103 */
    ['Dominadas con carga', 'Jalón al pecho agarre neutro', 'Jalón a una mano en polea alta', 'Dominadas asistidas en máquina'],
    ['Peso muerto convencional', 'Peso muerto con trap bar', 'Peso muerto Sumo', 'Peso muerto rumano'],
    ['Peso muerto rumano a una pierna', 'Peso muerto rumano con mancuernas', 'Hiperextensiones en banco a 45°'],
    ['Face Pull sentado', 'Face Pull con cuerda', 'Cruce de cables deltoides posterior', 'Pájaro con pecho apoyado en banco inclinado'],
    ['Elevación lateral a una mano apoyado', 'Elevaciones laterales con mancuernas', 'Elevación lateral inclinada polea baja'],
    ['Press francés neutro inclinado', 'Extensión tríceps tras nuca a 2 manos', 'Press francés con mancuernas plano'],
    ['Sentadilla sumo con mancuerna', 'Aducción en máquina'],
    ['Remo en barra T', 'Remo en máquina con barra T', 'Remo Pecho Apoyado en banco inclinado'],
    ['Remo en polea baja agarre en V', 'Remo sentado con agarre estrecho', 'Remo unilateral a una mano', 'Remo horizontal en máquina'],
    ['Pull-over en polea alta brazos extendidos', 'Pull-over con mancuerna'],
    ['Encogimientos de hombros con mancuernas', 'Encogimientos sentados con mancuernas', 'Encogimientos en polea baja'],
    ['Extensión tríceps tras nuca a 2 manos', 'Extensión tríceps tras nuca con cuerda', 'Press francés en banco plano', 'Extensión tríceps polea alta barra recta', 'Patada de tríceps con mancuerna', 'Fondos de tríceps con peso', 'Flexiones diamante'],
    ['Curl de bíceps en banco inclinado con mancuernas', 'Curl Araña con mancuernas', 'Curl de bíceps tras la espalda', 'Curl predicador / Banco Scott barra Z', 'Curl de bíceps con barra Z', 'Curl martillo', 'Curl de bíceps polea baja barra corta'],
    ['Hack squat', 'Prensa 45°', 'Sentadilla en multipower', 'Prensa horizontal', 'Sentadilla con barra'],
    ['Bulgarian split squat', 'Sentadilla búlgara con torso inclinado', 'Zancadas caminando', 'Step up al cajón', 'Zancada inversa', 'Split squat estático'],
    ['Extensión de cuádriceps', 'Extensión de cuádriceps a una pierna', 'Sentadilla sissy'],
    ['Peso muerto rumano', 'Peso muerto rumano con mancuernas', 'Peso muerto rumano con déficit', 'Hiperextensiones en banco a 45°', 'Curl nórdico', 'Pull-through con cuerda en polea'],
    ['Curl femoral sentado', 'Curl femoral acostado', 'Curl femoral a una pierna acostado', 'Curl nórdico'],
    ['Hip thrust con barra', 'Hip thrust en máquina', 'Hip thrust a una pierna', 'Puente de glúteo a una pierna'],
    ['Patada de glúteo en polea cruzada', 'Patada de glúteo en máquina', 'Pull-through con cuerda en polea', 'Extensión de cadera en polea de pie', 'Patada de glúteo con banda'],
    ['Abducción caminando con banda', 'Abducción sentado en máquina', 'Abducción de cadera en máquina', 'Puente de glúteo con banda'],
    ['Elevación de gemelos de pie', 'Elevación de talones sentado', 'Elevación de talones en prensa', 'Elevación de talones a una pierna'],
    ['Elevación de piernas en banco', 'Elevación de piernas colgado', 'Crunch en polea alta', 'Crunch abdominal'],
    ['Rueda abdominal', 'Pallof press', 'Plancha lateral', 'Plancha frontal', 'Dead bug', 'Hollow body', 'Woodchopper en polea']
  ];

  /* rangos orientativos de series efectivas por semana y grupo muscular (avanzado / élite) */
  /* v103 (rediseño aprobado, diciembre de 2026): sesiones de 58-66 min en avanzado y hasta 60 en intermedio, sin series de relleno; los rangos siguen al volumen real
     del diseño (zancada inversa y sentadilla sumo cuentan como glúteo). Hombre: espalda 10, lateral 9, bíceps y tríceps 4 de piso. Mujer: sin gemelo, core hasta 18 (3 días), glúteo hasta 38 (el box intermedio cuenta su zancada como glúteo). */
  var RANGOS = {
    M: { 'Pecho': [10, 16], 'Espalda': [10, 22], 'Hombro lateral': [9, 20], 'Hombro posterior': [6, 14], 'Hombro anterior': [0, 8], 'Bíceps': [4, 14], 'Tríceps': [4, 14], 'Cuádriceps': [10, 20], 'Isquios': [8, 14], 'Glúteo': [0, 9], 'Gemelos': [6, 14], 'Core': [6, 15] },
    F: { 'Pecho': [3, 9], 'Espalda': [7, 16], 'Hombro lateral': [6, 14], 'Hombro posterior': [4, 12], 'Hombro anterior': [0, 8], 'Bíceps': [3, 12], 'Tríceps': [3, 12], 'Cuádriceps': [8, 16], 'Isquios': [7, 17], 'Glúteo': [18, 38], 'Gemelos': [0, 12], 'Core': [6, 18] }
  };
  /* movimientos que no se ofrecen a la base de alumnas como opción por defecto: se siguen pudiendo elegir a mano */
  /* planes de 3 días: con una sola exposición semanal por grupo y 3 sesiones largas, el piso de los grupos secundarios baja un poco para que cada sesión siga siendo recuperable */
  var RANGOS3 = {
    M: { 'Pecho': [7, 16], 'Espalda': [7, 22], 'Hombro lateral': [6, 20], 'Hombro posterior': [4, 14], 'Bíceps': [3, 14], 'Tríceps': [3, 14], 'Isquios': [6, 14], 'Gemelos': [3, 14], 'Cuádriceps': [9, 20] },      /* v103: Push / Pierna / Pull con rumano */
    F: { 'Espalda': [6, 16], 'Hombro lateral': [4, 14], 'Bíceps': [4, 12], 'Tríceps': [4, 12], 'Glúteo': [16, 38], 'Gemelos': [0, 12] }      /* v102: dos días de pierna y uno de torso, sin tren superior en los días de pierna */
  };
  /* v103: el curl femoral sentado sale de la lista (es el curl que estira el femoral y el rediseño de mujer lo usa); las dominadas con carga se suman */
  var NO_FEM = ['Dominadas lastradas', 'Dominadas con carga', 'Rueda abdominal', 'Elevación de piernas colgado'];

  /* tempo propio de las variantes de hip thrust (pausa de 2 segundos arriba): se conserva al cambiar de variante */
  var TP = { 'Hip thrust con barra': '2012', 'Hip thrust en máquina': '2012', 'Hip thrust a una pierna': '2012' };

  PB.ELITE = { CAT: CAT, FAM: FAM, RANGOS: RANGOS, RANGOS3: RANGOS3, NO_FEM: NO_FEM, TP: TP, VER: 1 };

  /* v98: las sesiones de Bodybuilding (intermedio y avanzado) viven en 12-dias-masculino.js y 13-dias-femenino.js, con la dosis de cada nivel en el mismo bloque.
     Este archivo queda como catálogo del editor estructurado (tipo de estación, grupo muscular, carga axial), familias de swaps y rangos de volumen. */
})();

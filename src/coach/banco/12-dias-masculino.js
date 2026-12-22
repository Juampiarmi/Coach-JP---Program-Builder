/* =========================================================
   PLANTILLAS BASE COACH JP · Bodybuilding HOMBRE (v103) · 3, 4 y 5 días · intermedio y avanzado
   Formato editable (ver PB.sesion en 10-motor-textos.js): cada bloque dice ejercicio, series, reps, RIR, descanso y nota; «avanzado» dice solo lo que cambia en ese nivel.
   La dosis escrita es la del intermedio; el avanzado suma una serie en los básicos y en los cierres, baja el RIR (básicos 1, aislamientos 0-1), agrega drop-sets en la
   última serie y usa las variantes de más carga o palanca (peso muerto convencional, dominadas con carga, press militar con barra, fondos con peso, zancada con déficit).
   v103 · rediseño aprobado por el coach (Fases 2 y 3, diciembre de 2026):
     · mucho hombro en varios ángulos (press militar o Arnold, lateral con mancuernas, en máquina e inclinada en polea, posterior apoyado, en cruce y de pie);
     · mucho pecho: inclinado con barra (el pesado), plano con barra, fondos con peso o press declinado en máquina y cruces en polea alta;
     · sentadilla y variantes (sentadilla con barra, hack, búlgara, zancada inversa) y peso muerto y variantes (convencional o trap bar, rumano con barra, rumano a una pierna);
     · unilateral con carga en cada día de pierna y en el tirón; gemelo con carga y de dos piernas (sentado con mancuerna en el banco de la búlgara y en prensa);
     · un básico pesado por día en series rectas y una sola carga axial pesada por día; ningún biset junta pierna con tren superior; el deltoide puede cerrar el día de
       pierna en un bloque propio; bisets en una sola estación (nunca máquina + polea ni máquina + banco);
     · core con un método distinto por día (PB.plantillaBB «core»): HC1 anti-rotación pesada, HC2 anti-extensión + flexión con carga, HC3 densidad (EMOM);
     · versión estándar del avanzado entre 58 y 66 minutos y del intermedio hasta 60.
   ========================================================= */
(function(){
  'use strict';
  var PB = window.__jpPB; if(!PB || !PB.sesion) return;
  var S = PB.sesion;

  /* ---------- Push pesado (3 y 5 días, día 1) ---------- */
  S('M_PUSH', { corto: 'PUSH', nombre: 'Push', titulo: 'Push · Pecho Alto, Hombros y Tríceps', calentamiento: 'push', chips: ['Empuje', 'Pecho alto + hombro'],
    foco: 'Pecho alto pesado y hombro anterior con carga real: el press inclinado con barra abre el día y es lo que más cambia la imagen del pecho. Después, el press de hombros en series rectas, el pecho bajo junto a las laterales y el cruce en polea alta junto al tríceps en estiramiento.',
    bloques: [
      { tipo: 'principal', ej: 'Press de banca inclinado con barra', series: 3, reps: '6-8', rir: 2, descanso: 180, tempo: ['3110'], avanzado: { series: 4, rir: 1 },
        nota: 'Banco a 30°, escápulas fijas y la barra baja hasta debajo de la clavícula sin rebote. Es tu marcador de fuerza de empuje: anotá los kilos.' },
      { tipo: 'compuesto', ej: 'Press de hombros sentado', recto: true, series: 3, reps: '8-10', rir: 2, descanso: 120, tempo: ['3010'],
        avanzado: { ej: 'Press militar sentado', reps: '6-8', rir: 1, descanso: 150 },
        nota: [['Con mancuernas, sentado con el respaldo casi vertical: bajá hasta la altura de las orejas y empujá sin arquear la espalda.', 'Con barra, sentado con el respaldo casi vertical: bajá hasta el mentón y empujá sin arquear la espalda. El deltoide anterior con carga real.']] },
      { tipo: 'biset', ej: ['Press de pecho declinado en máquina', 'Elevaciones laterales con mancuernas'], series: 3, reps: ['8-10', '12-15'], rir: [2, 1], descanso: 90, tempo: ['3010', '2011'],
        avanzado: { ej: ['Fondos de tríceps con peso', 'Elevaciones laterales con mancuernas'], rir: [1, '0-1'] },
        nota: [['Press declinado en la máquina para el pecho bajo y, al lado, las laterales de pie hasta la altura del hombro.', 'Fondos en paralelas con lastre y el torso inclinado adelante para cargar el pecho bajo; al lado, las laterales de pie hasta la altura del hombro.']] },
      /* v104: en 3 días el tríceps del intermedio va en 3 rondas (es su único bloque de tríceps); en 5 días sigue en 2 porque el cruce suma al pecho, que ya está en el techo */
      { tipo: 'biset', ej: ['Cruce de cables en polea alta', 'Extensión tríceps tras nuca a 2 manos'], solo: ['m3'], series: 3, reps: ['12-15', '10-12'], rir: 1, descanso: 45, tempo: ['2011', '3010'],
        avanzado: { rir: ['0-1', 1] }, nota: 'Cruce desde arriba hasta juntar las manos con 1 segundo apretando, y extensión con una mancuerna sentado al lado de la torre, el codo arriba de la cabeza.' },
      { tipo: 'biset', ej: ['Cruce de cables en polea alta', 'Extensión tríceps tras nuca a 2 manos'], solo: ['m5'], series: 2, reps: ['12-15', '10-12'], rir: 1, descanso: 45, tempo: ['2011', '3010'],
        avanzado: { series: 3, rir: ['0-1', 1] }, nota: 'Cruce desde arriba hasta juntar las manos con 1 segundo apretando, y extensión con una mancuerna sentado al lado de la torre, el codo arriba de la cabeza.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'remo' }
    ] });

  /* ---------- Pull (5 días, día 2): dorsal ancho y deltoide posterior ---------- */
  S('M_PULL', { corto: 'PULL', nombre: 'Pull', titulo: 'Pull · Dorsal Ancho, Deltoide Posterior y Bíceps', calentamiento: 'pull', chips: ['Tracción', 'Dorsal + posterior'],
    foco: 'El ancho de espalda con el tirón vertical pesado y el jalón a una mano, el grosor con el remo en T, el deltoide posterior y el dorsal y el bíceps en estiramiento. Tirá con los codos y apretá las escápulas en cada repetición.',
    bloques: [
      { tipo: 'principal', ej: 'Jalón al pecho agarre neutro', series: 3, reps: '8-10', rir: 2, descanso: 120, tempo: ['3011'],
        avanzado: { ej: 'Dominadas con carga', reps: '6-8', rir: 1, descanso: 180 },
        nota: [['Pecho hacia la barra y escápulas abajo antes de tirar; los codos bajan a las costillas. Cuando hagas 10 dominadas limpias, este bloque pasa a dominadas con carga.', 'Con un disco o una mancuerna colgando del cinturón: subí hasta pasar el mentón y bajá en 3 segundos hasta estirar los brazos. Anotá los kilos del lastre.']] },
      { tipo: 'compuesto', ej: 'Remo en barra T', recto: true, series: 3, reps: '8-10', rir: 2, descanso: 150, tempo: ['2011'], avanzado: { rir: 1 },
        nota: 'Pecho alto, espalda neutra y la barra hacia el abdomen; aguantá 1 segundo arriba con las escápulas juntas. El grosor de la espalda media.' },
      { tipo: 'biset', ej: ['Jalón a una mano en polea alta', 'Pájaro con pecho apoyado en banco inclinado'], series: 3, reps: ['10-12', '12-15'], rir: [2, 1], descanso: 75, tempo: ['3011', '2011'],
        avanzado: { rir: [1, '0-1'] }, nota: 'Jalón a un brazo con el codo hacia la cadera y el dorsal estirado arriba (la cifra es por lado); al lado de la torre, el pájaro boca abajo en el banco inclinado.' },
      { tipo: 'biset', ej: ['Pull-over en polea alta brazos extendidos', 'Curl de bíceps en banco inclinado con mancuernas'], series: 2, reps: ['12-15', '8-10'], rir: 1, descanso: 60, tempo: ['2011', '3010'],
        avanzado: { series: 3, rir: ['0-1', 1] }, nota: 'Pull-over con los brazos casi rectos hasta los muslos y, en el banco inclinado al lado, el curl con los brazos detrás del torso: dorsal y bíceps en estiramiento.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'bici' }
    ] });

  /* ---------- Pierna A: sentadilla (4 días día 2, 5 días día 3) ---------- */
  S('M_LA', { corto: 'PIERNA A', nombre: 'Pierna A', titulo: 'Pierna A · Sentadilla, Hack y Búlgara', calentamiento: 'legs', chips: ['Pierna A', 'Sentadilla + hack'],
    foco: 'Cuádriceps completo: la sentadilla con barra es el básico y la única carga sobre la espalda del día, el hack suma profundidad sin cargar la columna, la búlgara trabaja una pierna a la vez junto al gemelo sentado y la extensión cierra el recto femoral.',
    bloques: [
      { tipo: 'principal', ej: 'Sentadilla con barra', series: 3, reps: '5-7', rir: 2, descanso: 180, tempo: ['3110'], avanzado: { series: 4, rir: 1 },
        nota: 'Barra en los trapecios, abdomen firme y bajada de 3 segundos hasta romper el paralelo sin rebote. Anotá los kilos.' },
      { tipo: 'compuesto', ej: 'Hack squat', recto: true, series: 3, reps: '8-10', rir: 2, descanso: 120, tempo: ['3110'], avanzado: { rir: 1 },
        nota: 'Espalda apoyada, pies a media altura y una flexión profunda: el cuádriceps sin cargar la espalda baja.' },
      { tipo: 'biset', ej: ['Bulgarian split squat', 'Elevación de talones sentado con mancuerna'], series: 3, reps: ['8-10', '12-15'], rir: [2, 1], descanso: 90, tempo: ['3110', '2112'],
        avanzado: { rir: [1, '0-1'] }, nota: 'Búlgara con mancuernas y el pie de atrás en el banco, la pierna débil primero (la cifra es por lado); el gemelo, sentado en el mismo banco con la mancuerna sobre la rodilla y 1 segundo estirado abajo.' },
      { tipo: 'aislamiento', ej: 'Extensión de cuádriceps', recto: true, series: 2, reps: '12-15', rir: 1, descanso: 60, tempo: ['2011'], avanzado: { series: 3, rir: '0-1', tecnica: 'drop' },
        nota: 'Extensión con 1 segundo apretando arriba: el corte sobre la rodilla.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'biciZ2' }
    ] });

  /* ---------- Torso de hombro 3D, pecho plano y brazos (5 días, día 4) ---------- */
  S('M_HB', { corto: 'TORSO', nombre: 'Hombros, Pecho y Brazos', titulo: 'Torso · Hombro 3D, Pecho Plano y Brazos', calentamiento: 'push', chips: ['Torso', 'Hombro 3D + brazos'],
    foco: 'El press de banca plano con barra para la densidad del pecho y el deltoide en sus tres cabezas con variantes que no se repiten del Push: el press Arnold, la lateral en máquina y el cruce para el posterior. Cierran los brazos con carga.',
    bloques: [
      { tipo: 'principal', ej: 'Press de banca plano con barra', series: 3, reps: '6-8', rir: 2, descanso: 180, tempo: ['3110'], avanzado: { rir: 1 },
        nota: 'Barra al pecho sin rebote y con las escápulas fijas en el banco. Anotá los kilos.' },
      { tipo: 'biset', ej: ['Press Arnold sentado', 'Elevaciones laterales en máquina'], series: 3, reps: ['8-10', '12-15'], rir: [2, 1], descanso: 90, tempo: ['3010', '2011'],
        avanzado: { rir: [1, '0-1'], tecnica: 'drop' }, nota: 'Press Arnold con la rotación completa y, al lado del banco, la lateral en máquina con tensión constante arriba.' },
      { tipo: 'biset', ej: ['Cruce de cables deltoides posterior', 'Press francés con mancuernas plano'], series: 3, reps: ['15', '8-10'], rir: 1, descanso: 75, tempo: ['2011', '3010'],
        avanzado: { rir: ['0-1', 1] }, nota: 'Cruce a la altura de los hombros abriendo hacia atrás y, en el banco al lado de la torre, el press francés con mancuernas hasta los costados de la cabeza.' },
      { tipo: 'aislamiento', ej: 'Curl de bíceps con barra Z', recto: true, series: 2, reps: '8-10', rir: 1, descanso: 60, tempo: ['3010'], avanzado: { series: 3 },
        nota: 'Codos quietos al costado y la bajada en 3 segundos, sin balanceo.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'remo' }
    ] });

  /* ---------- Pierna B: peso muerto (4 días día 4, 5 días día 5); el deltoide cierra en un bloque propio ---------- */
  S('M_LB', { corto: 'PIERNA B', nombre: 'Pierna B', titulo: 'Pierna B · Peso Muerto, Zancada y Femoral', calentamiento: 'legs', chips: ['Pierna B', 'Peso muerto + femoral'],
    foco: 'La cadena posterior completa con el peso muerto (la única carga sobre la espalda del día), la zancada inversa a una pierna junto al gemelo en prensa y el femoral desde la rodilla y desde la cadera. El deltoide cierra el día en un bloque propio, nunca mezclado con la pierna.',
    bloques: [
      { tipo: 'principal', ej: 'Peso muerto con trap bar', series: 3, reps: '5-7', rir: 2, descanso: 180, tempo: ['2110'],
        avanzado: { ej: 'Peso muerto convencional', reps: '4-6', rir: 1, descanso: 210 },
        nota: [['Dentro de la barra hexagonal, cadera atrás y pecho alto: empujá el piso y terminá con el glúteo apretado, sin echar el torso atrás.', 'Barra sobre el medio del pie, espalda neutra y la barra pegada a las piernas: empujá el piso y terminá con el glúteo apretado. Anotá los kilos.']] },
      { tipo: 'biset', ej: ['Zancada inversa', 'Elevación de talones en prensa'], series: 3, reps: ['8-10', '10-12'], rir: [2, 1], descanso: 90, tempo: ['3110', '2112'],
        avanzado: { ej: ['Zancada inversa con déficit', 'Elevación de talones en prensa'], rir: [1, '0-1'] },
        nota: [['Zancada inversa con mancuernas y la pierna débil primero (la cifra es por lado); al lado, el gemelo en la prensa con 1 segundo estirado abajo.', 'Zancada inversa con el pie de adelante sobre un disco y mancuernas, la pierna débil primero (la cifra es por lado); al lado, el gemelo en la prensa con 1 segundo estirado abajo.']] },
      { tipo: 'biset', ej: ['Curl femoral sentado', 'Peso muerto rumano a una pierna'], series: 2, reps: ['10-12', '8-10'], rir: [1, 2], descanso: 90, tempo: ['3011', '3110'],
        avanzado: { series: 3, rir: ['0-1', 1] },
        nota: [['Curl con la bajada de 3 segundos y, al lado de la máquina, el rumano a una pierna con una mancuerna en la mano contraria. La cifra del rumano es por lado.', 'Curl con la bajada de 3 segundos (en la última ronda, drop-set) y, al lado de la máquina, el rumano a una pierna con una mancuerna en la mano contraria. La cifra del rumano es por lado.']] },
      { tipo: 'biset', ej: ['Elevación lateral inclinada polea baja', 'Pájaro / Elevaciones posteriores inclinado'], series: 2, reps: ['12-15', '12-15'], rir: 1, descanso: 45, tempo: ['2011', '2011'],
        avanzado: { series: 3, rir: '0-1' }, nota: 'El bloque de hombro, aparte de la pierna: la lateral en polea baja inclinado hacia el lado contrario (la cifra es por lado) y, al lado de la torre, el pájaro de pie con mancuernas livianas.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'biciZ2' }
    ] });

  /* ---------- Torso A y Torso B (4 días) ---------- */
  S('M_TA', { corto: 'TORSO A', nombre: 'Torso A', titulo: 'Torso A · Pecho Alto y Espalda', calentamiento: 'upper', chips: ['Torso A', 'Pecho alto + dorsal'],
    foco: 'El press inclinado con barra pesado para el pecho alto y el tirón vertical para el ancho de espalda, en series rectas; después, el remo apoyado junto a las laterales y el cruce en polea alta junto al tríceps en estiramiento.',
    bloques: [
      { tipo: 'principal', ej: 'Press de banca inclinado con barra', series: 3, reps: '6-8', rir: 2, descanso: 180, tempo: ['3110'], avanzado: { series: 4, rir: 1 },
        nota: 'Banco a 30°, escápulas fijas y la barra baja hasta debajo de la clavícula sin rebote. Anotá los kilos.' },
      { tipo: 'compuesto', ej: 'Jalón al pecho agarre neutro', recto: true, series: 3, reps: '8-10', rir: 2, descanso: 120, tempo: ['3011'],
        avanzado: { ej: 'Dominadas con carga', reps: '6-8', rir: 1, descanso: 150 },
        nota: [['Pecho hacia la barra y escápulas abajo antes de tirar; los codos bajan a las costillas.', 'Con un disco o una mancuerna colgando del cinturón: subí hasta pasar el mentón y bajá en 3 segundos. Anotá los kilos del lastre.']] },
      { tipo: 'biset', ej: ['Remo Pecho Apoyado en banco inclinado', 'Elevaciones laterales con mancuernas'], series: 3, reps: ['10-12', '12-15'], rir: [2, 1], descanso: 75, tempo: ['2011', '2011'],
        avanzado: { rir: [1, '0-1'] }, nota: 'Remo boca abajo en el banco inclinado con los codos a la cadera y, al lado del banco, las laterales de pie.' },
      { tipo: 'biset', ej: ['Cruce de cables en polea alta', 'Press francés neutro inclinado'], series: 3, reps: ['12-15', '10-12'], rir: 1, descanso: 60, tempo: ['2011', '3010'],
        avanzado: { rir: ['0-1', 1] }, nota: 'Cruce desde arriba con 1 segundo apretando y, en el banco inclinado al lado de la torre, el press francés con mancuernas y agarre neutro.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'remo' }
    ] });

  S('M_TB', { corto: 'TORSO B', nombre: 'Torso B', titulo: 'Torso B · Pecho Plano, Hombro 3D y Brazos', calentamiento: 'upper', chips: ['Torso B', 'Pecho plano + hombro 3D'],
    foco: 'El press de banca plano con barra, el deltoide en sus tres cabezas (Arnold, lateral en máquina y pájaro), el segundo estímulo de dorsal de la semana con el jalón a una mano y los brazos con carga.',
    bloques: [
      { tipo: 'principal', ej: 'Press de banca plano con barra', series: 3, reps: '6-8', rir: 2, descanso: 180, tempo: ['3110'], avanzado: { rir: 1 },
        nota: 'Barra al pecho sin rebote y con las escápulas fijas en el banco. Anotá los kilos.' },
      { tipo: 'biset', ej: ['Press Arnold sentado', 'Elevaciones laterales en máquina'], series: 3, reps: ['8-10', '12-15'], rir: [2, 1], descanso: 90, tempo: ['3010', '2011'],
        avanzado: { rir: [1, '0-1'], tecnica: 'drop' }, nota: 'Press Arnold con la rotación completa y, al lado del banco, la lateral en máquina con tensión constante arriba.' },
      { tipo: 'biset', ej: ['Jalón a una mano en polea alta', 'Curl de bíceps en banco inclinado con mancuernas'], series: 3, reps: ['10-12', '8-10'], rir: [2, 1], descanso: 75, tempo: ['3011', '3010'],
        avanzado: { series: 4, rir: 1 }, nota: 'Jalón a un brazo con el codo hacia la cadera (la cifra es por lado) y, en el banco inclinado al lado de la torre, el curl con los brazos detrás del torso: dorsal y bíceps estirados.' },
      { tipo: 'biset', ej: ['Press de pecho declinado en máquina', 'Pájaro / Elevaciones posteriores inclinado'], series: 2, reps: ['8-10', '12-15'], rir: [2, 1], descanso: 75, tempo: ['3010', '2011'],
        avanzado: { ej: ['Fondos de tríceps con peso', 'Pájaro / Elevaciones posteriores inclinado'], series: 3, rir: [1, '0-1'] },
        nota: [['Press declinado en la máquina para el pecho bajo y, al lado, el pájaro de pie con mancuernas livianas para el deltoide posterior.', 'Fondos con lastre y el torso inclinado adelante para el pecho bajo y el tríceps; al lado, el pájaro de pie con mancuernas livianas.']] },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'bici' }
    ] });

  /* ---------- 3 días: Push / Pierna / Pull con rumano ---------- */
  S('M_LEG3', { corto: 'PIERNA', nombre: 'Pierna', titulo: 'Pierna · Sentadilla, Hack y Femoral', calentamiento: 'legs', chips: ['Pierna', 'Sentadilla + hack'],
    foco: 'La sentadilla con barra es el básico y la única carga sobre la espalda del día; después, el hack para el cuádriceps profundo, la búlgara junto al gemelo sentado y el curl femoral sentado. La bisagra pesada de la semana va en el día de tirón.',
    bloques: [
      { tipo: 'principal', ej: 'Sentadilla con barra', series: 3, reps: '5-7', rir: 2, descanso: 180, tempo: ['3110'], avanzado: { series: 4, rir: 1 },
        nota: 'Barra en los trapecios, abdomen firme y bajada de 3 segundos hasta romper el paralelo sin rebote. Anotá los kilos.' },
      { tipo: 'compuesto', ej: 'Hack squat', recto: true, series: 3, reps: '8-10', rir: 2, descanso: 120, tempo: ['3110'], avanzado: { rir: 1 },
        nota: 'Espalda apoyada, pies a media altura y una flexión profunda.' },
      { tipo: 'biset', ej: ['Bulgarian split squat', 'Elevación de talones sentado con mancuerna'], series: 3, reps: ['8-10', '12-15'], rir: [2, 1], descanso: 90, tempo: ['3110', '2112'],
        avanzado: { rir: [1, '0-1'] }, nota: 'Búlgara con mancuernas y el pie de atrás en el banco, la pierna débil primero (la cifra es por lado); el gemelo, sentado en el mismo banco con la mancuerna sobre la rodilla.' },
      { tipo: 'aislamiento', ej: 'Curl femoral sentado', recto: true, series: 2, reps: '10-12', rir: 1, descanso: 60, tempo: ['3011'], avanzado: { series: 3, rir: '0-1', tecnica: 'drop' },
        nota: 'Bajada de 3 segundos hasta estirar el femoral; la cadera pegada al asiento.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'biciZ2' }
    ] });

  S('M_PULLR', { corto: 'PULL', nombre: 'Pull y Bisagra', titulo: 'Pull · Peso Muerto Rumano, Dorsal y Hombro', calentamiento: 'pull', chips: ['Tracción', 'Rumano + dorsal'],
    foco: 'Con tres días, el peso muerto rumano con barra abre el día de tirón: es la bisagra pesada de la semana y la única carga sobre la espalda del día. Después, el tirón vertical, el remo apoyado junto al pájaro (sin cargar la espalda baja) y la lateral en polea junto al curl en estiramiento.',
    bloques: [
      { tipo: 'principal', ej: 'Peso muerto rumano', series: 3, reps: '8-10', rir: 2, descanso: 180, tempo: ['3110'], avanzado: { reps: '6-8', rir: 1 },
        nota: 'Con barra y straps para que el agarre no limite: cadera atrás, la barra pegada a las piernas y bajada de 3 segundos sin perder la espalda neutra.' },
      { tipo: 'compuesto', ej: 'Jalón al pecho agarre neutro', recto: true, series: 3, reps: '8-10', rir: 2, descanso: 120, tempo: ['3011'],
        avanzado: { ej: 'Dominadas con carga', reps: '6-8', rir: 1, descanso: 150 },
        nota: [['Pecho hacia la barra y escápulas abajo antes de tirar; los codos bajan a las costillas.', 'Con un disco o una mancuerna colgando del cinturón: subí hasta pasar el mentón y bajá en 3 segundos. Anotá los kilos del lastre.']] },
      { tipo: 'biset', ej: ['Remo Pecho Apoyado en banco inclinado', 'Pájaro con pecho apoyado en banco inclinado'], series: 4, reps: ['10-12', '12-15'], rir: [2, 1], descanso: 75, tempo: ['2011', '2011'],
        avanzado: { rir: [1, '0-1'] }, nota: 'El mismo banco a 30°, boca abajo: remo con los codos a la cadera y pájaro con los brazos abiertos. La espalda media sin cargar la lumbar después del rumano; con tres días, 4 rondas para que la espalda llegue a su volumen semanal.' },
      { tipo: 'biset', ej: ['Elevación lateral inclinada polea baja', 'Curl de bíceps en banco inclinado con mancuernas'], series: 2, reps: ['12-15', '10-12'], rir: 1, descanso: 60, tempo: ['2011', '3010'],
        avanzado: { series: 3, rir: '0-1' }, nota: 'La lateral en polea baja inclinado hacia el lado contrario (la cifra es por lado) y, en el banco inclinado al lado de la torre, el curl con los brazos detrás del torso.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'bici' }
    ] });

  /* ---------- matriz masculina: sesiones y método de core de cada día (los mismos días en intermedio y avanzado) ---------- */
  PB.plantillaBB({ genero: 'm', dias: ['M_PUSH', 'M_LEG3', 'M_PULLR'], core: ['HC1', null, 'HC2'], estructura: 'Push / Pierna / Pull con Peso Muerto Rumano',
    resumen: 'Tres días: Push (pecho alto pesado, hombro y tríceps), Pierna (sentadilla, hack, búlgara y femoral) y Pull con el peso muerto rumano como bisagra pesada (dorsal, deltoide posterior y lateral, bíceps). Una sola carga axial pesada por día y core en 2 días con métodos distintos.' });
  PB.plantillaBB({ genero: 'm', dias: ['M_TA', 'M_LA', 'M_TB', 'M_LB'], core: ['HC2', null, 'HC3', null], estructura: 'Torso A / Pierna A / Torso B / Pierna B',
    resumen: 'Torso y pierna dos veces por semana: Torso A de pecho alto y espalda, Pierna A de sentadilla, Torso B de pecho plano, hombro 3D y brazos, y Pierna B de peso muerto con el deltoide al final en un bloque propio. Core en 2 días con métodos distintos.' });
  PB.plantillaBB({ genero: 'm', dias: ['M_PUSH', 'M_PULL', 'M_LA', 'M_HB', 'M_LB'], core: ['HC1', 'HC3', null, 'HC2', null], estructura: 'Push / Pull / Pierna A / Torso de Hombro y Brazos / Pierna B',
    resumen: 'Push pesado, Pull, una pierna de sentadilla, un torso de hombro 3D, pecho plano y brazos y una pierna de peso muerto: el deltoide aparece en cinco días de la semana, el pecho en dos y las dos piernas reparten la carga axial. Core en 3 días con métodos distintos, uno de densidad (EMOM).' });
})();

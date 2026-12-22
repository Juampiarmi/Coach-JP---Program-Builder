/* =========================================================
   PLANTILLAS BASE COACH JP · Bodybuilding MUJER (v103) · 3, 4 y 5 días · intermedio y avanzado
   Formato editable (ver PB.sesion en 10-motor-textos.js). La dosis escrita es la del intermedio; «avanzado» dice solo lo que cambia (una serie más en los
   básicos, RIR 1 en los básicos y 0-1 en los aislamientos, drop-set en la última serie y las variantes de más palanca: sumo y zancada con déficit).
   v103 · rediseño aprobado por el coach (Fases 1 y 3, diciembre de 2026):
     · todo bloque de trabajo con carga real (barra, mancuernas, polea o máquina): sin bandas, sin peso corporal y sin gemelo en la mujer;
     · glúteo en los dos extremos del rango (hip thrust con barra y en máquina, patada en polea / rumano, sumo, zancada y rumano a una pierna) y glúteo medio con la abducción;
     · un unilateral con carga distinto en cada día de pierna (zancada inversa, búlgara, rumano a una pierna);
     · tren superior estético y postural: dorsal ancho, deltoide lateral en tres ángulos, posterior en tres variantes y brazos en estiramiento;
     · ningún biset junta glúteo o pierna con tren superior: el hombro de Glúteo, Femoral y Hombro va en un bloque propio al final;
     · core con un método distinto por día (PB.plantillaBB «core»): C1 anti-rotación, C2 anti-extensión + flexión con carga, C3 densidad (EMOM), C4 flexión con carga + aductor;
     · versión estándar del avanzado entre 58 y 66 minutos y del intermedio hasta 60.
   ========================================================= */
(function(){
  'use strict';
  var PB = window.__jpPB; if(!PB || !PB.sesion) return;
  var S = PB.sesion;

  /* ---------- Glúteo pesado (4 y 5 días, día 1) ---------- */
  S('F_GLA', { corto: 'GLÚTEO A', nombre: 'Glúteo Pesado', titulo: 'Glúteo Pesado · Hip Thrust y Peso Muerto Rumano', calentamiento: 'glute', chips: ['Glúteo', 'Hip thrust + rumano'],
    foco: 'Día de carga del glúteo: el hip thrust con barra lo trabaja acortado y con el peso más alto de la semana, y el peso muerto rumano con barra lo lleva estirado junto al isquio. Después, la zancada inversa con mancuernas para el estiramiento a una pierna y la abducción en máquina para el glúteo medio. Anotá los kilos de los dos básicos: tienen que subir a lo largo del mes.',
    bloques: [
      { tipo: 'principal', ej: 'Hip thrust con barra', series: 3, reps: '6-8', rir: 2, descanso: 150, tempo: ['2012'], avanzado: { series: 4, rir: 1 },
        nota: 'Espalda alta apoyada en el banco, mentón al pecho, pies bajo las rodillas y pausa de 2 segundos arriba con las costillas abajo. Sin rebote: la pausa es la que hace crecer el glúteo.' },
      { tipo: 'compuesto', ej: 'Peso muerto rumano', recto: true, series: 3, reps: '8-10', rir: 2, descanso: 150, tempo: ['3110'], avanzado: { rir: 1 },
        nota: 'Con barra: cadera atrás, rodillas apenas flexionadas y la barra pegada a las piernas. Bajá en 3 segundos hasta sentir el glúteo y el isquio estirados. Es la única carga sobre la espalda del día.' },
      { tipo: 'compuesto', ej: 'Zancada inversa', recto: true, series: 3, reps: '8-10', rir: 2, descanso: 90, tempo: ['3110'], avanzado: { ej: 'Zancada inversa con déficit', rir: 1 },
        nota: [['Mancuernas a los costados y un paso largo atrás: bajá en 3 segundos con el torso apenas inclinado. La pierna débil primero; la cifra es por lado.', 'Con el pie de adelante sobre un disco de 5 cm y mancuernas a los costados: el déficit estira más el glúteo. Bajá en 3 segundos y la pierna débil primero; la cifra es por lado.']] },
      { tipo: 'aislamiento', ej: 'Abducción de cadera en máquina', recto: true, series: 2, reps: '12-15', rir: 1, descanso: 60, tempo: ['2011'], avanzado: { series: 3, rir: '0-1', tecnica: 'drop' },
        nota: 'Torso inclinado hacia adelante para cargar el glúteo superior. Pausa de 1 segundo afuera y vuelta lenta; si llegás a 15 con facilidad, subí la placa.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'cinta' }
    ] });

  /* ---------- Torso A (5 días, día 2): espalda y hombro ---------- */
  S('F_TA', { corto: 'TORSO A', nombre: 'Torso A', titulo: 'Torso A · Espalda y Hombros', calentamiento: 'upper', chips: ['Torso', 'Dorsal + hombro'],
    foco: 'Dorsal ancho y deltoides para la forma en «V» que hace ver la cintura más chica, y postura con el deltoide posterior. El jalón con agarre neutro es el ancla; después, el press de hombros junto a las laterales, el remo junto al pájaro en el mismo banco y los brazos en estiramiento.',
    bloques: [
      { tipo: 'principal', ej: 'Jalón al pecho agarre neutro', series: 3, reps: '8-10', rir: 2, descanso: 120, tempo: ['3011'], avanzado: { series: 4, rir: 1 },
        nota: 'Pecho hacia la barra y escápulas abajo antes de tirar; los codos bajan a las costillas. Es el ejercicio principal del día: cargalo en serio.' },
      { tipo: 'biset', ej: ['Press de hombros sentado', 'Elevaciones laterales con mancuernas'], series: 3, reps: ['8-10', '12-15'], rir: [2, 1], descanso: 90, tempo: ['3010', '2011'],
        avanzado: { rir: [1, '0-1'] }, nota: 'Press sentada con el respaldo casi vertical y, al lado del banco, las laterales de pie hasta la altura del hombro: el deltoide entero y después el lateral solo.' },
      { tipo: 'biset', ej: ['Remo Pecho Apoyado en banco inclinado', 'Pájaro con pecho apoyado en banco inclinado'], series: 3, reps: ['10-12', '12-15'], rir: [2, 1], descanso: 75, tempo: ['2011', '2011'],
        avanzado: { rir: [1, '0-1'] }, nota: 'El mismo banco a 30° para los dos, boca abajo con el pecho apoyado: remo con los codos a la cadera y pájaro con los brazos abiertos y mancuernas livianas.' },
      { tipo: 'biset', ej: ['Curl de bíceps en banco inclinado con mancuernas', 'Press francés neutro inclinado'], series: 2, reps: ['10-12', '10-12'], rir: 1, descanso: 60, tempo: ['3010', '3010'],
        avanzado: { series: 3, rir: ['0-1', 1] }, nota: 'Los dos en el mismo banco inclinado: curl con los brazos colgando detrás del torso y press francés con agarre neutro, el codo apuntando al techo. Brazos firmes, trabajados en estiramiento.' },
      { tipo: 'aislamiento', ej: 'Pull-over en polea alta brazos extendidos', recto: true, series: 2, reps: '12-15', rir: 1, descanso: 60, tempo: ['2011'], avanzado: { series: 3, rir: '0-1' },
        nota: 'Brazos casi rectos y la cadera atrás: bajá la cuerda hasta los muslos con el dorsal y volvé hasta sentirlo estirado arriba.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'remo' }
    ] });

  /* ---------- Cuádriceps y aductor (4 y 5 días, día 3) ---------- */
  S('F_QUAD', { corto: 'PIERNA', nombre: 'Cuádriceps y Aductor', titulo: 'Cuádriceps y Aductor · Sentadilla, Hack y Búlgara', calentamiento: 'legs', chips: ['Pierna', 'Sentadilla + hack'],
    foco: 'Cuádriceps lleno con rango completo y la línea interna del muslo: la sentadilla con barra es el básico (la única carga sobre la espalda del día), el hack suma profundidad con el torso apoyado y la búlgara trabaja una pierna a la vez. Cierra la extensión de cuádriceps junto a la sentadilla sumo con mancuerna, para el aductor.',
    bloques: [
      { tipo: 'principal', ej: 'Sentadilla con barra', series: 3, reps: '6-8', rir: 2, descanso: 180, tempo: ['3110'], avanzado: { series: 4, rir: 1 },
        nota: 'Barra apoyada en los trapecios, abdomen firme y bajada de 3 segundos hasta romper el paralelo sin perder la espalda neutra. Descanso completo entre series.' },
      { tipo: 'compuesto', ej: 'Hack squat', recto: true, series: 3, reps: '8-10', rir: 2, descanso: 120, tempo: ['3110'], avanzado: { rir: 1 },
        nota: 'Espalda apoyada, pies a media altura y una flexión profunda: el cuádriceps sin cargar la espalda baja.' },
      { tipo: 'compuesto', ej: 'Bulgarian split squat', recto: true, series: 3, reps: '8-10', rir: 2, descanso: 90, tempo: ['3110'], avanzado: { rir: 1 },
        nota: 'Con mancuernas, el pie de atrás en el banco y el torso vertical para cargar el cuádriceps. La pierna débil primero; la cifra es por lado.' },
      { tipo: 'biset', ej: ['Extensión de cuádriceps', 'Sentadilla sumo con mancuerna'], series: 2, reps: ['12-15', '12-15'], rir: 1, descanso: 60, tempo: ['2011', '3110'],
        avanzado: { series: 3, rir: ['0-1', 1] },
        nota: [['Extensión con 1 segundo apretando arriba y, al lado de la máquina, la sentadilla sumo con una mancuerna colgando: pies abiertos y rodillas hacia afuera.', 'Extensión con 1 segundo apretando arriba (en la última ronda, drop-set: bajá la placa y seguí hasta 6-8 más) y, al lado de la máquina, la sentadilla sumo con una mancuerna: pies abiertos y rodillas hacia afuera.']] },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'biciZ2' }
    ] });

  /* ---------- Torso B (5 días, día 4): pecho alto, hombro 3D y brazos ---------- */
  S('F_TB', { corto: 'TORSO B', nombre: 'Torso B', titulo: 'Torso B · Pecho Alto, Hombros y Brazos', calentamiento: 'upper', chips: ['Torso', 'Pecho alto + hombro 3D'],
    foco: 'Pecho alto firme con el press inclinado, el deltoide lateral y el posterior en ángulos distintos de los del Torso A y los brazos en estiramiento. El face pull cuida la postura del hombro.',
    bloques: [
      { tipo: 'principal', ej: 'Press inclinado con mancuernas', series: 3, reps: '8-10', rir: 2, descanso: 120, tempo: ['3010'], avanzado: { rir: 1 },
        nota: 'Banco a 30°, escápulas juntas y bajada de 3 segundos hasta sentir el pecho estirado. Es el pecho alto de la semana.' },
      { tipo: 'biset', ej: ['Remo unilateral a una mano', 'Elevación lateral inclinada polea baja'], series: 3, reps: ['10-12', '12-15'], rir: [2, 1], descanso: 75, tempo: ['2011', '2011'],
        avanzado: { rir: [1, '0-1'] }, nota: 'Remo con una mano y una rodilla apoyadas en el banco, el codo hacia la cadera; al lado de la torre, la lateral en polea baja inclinada hacia el lado contrario: el deltoide cargado desde abajo. Las cifras son por lado.' },
      { tipo: 'biset', ej: ['Cruce de cables deltoides posterior', 'Extensión tríceps tras nuca a 2 manos'], series: 2, reps: ['12-15', '10-12'], rir: 1, descanso: 60, tempo: ['2011', '3010'],
        avanzado: { series: 3, rir: ['0-1', 1] }, nota: 'Cruce de cables a la altura de los hombros, abriendo hacia atrás; después, sentada al lado de la torre, la extensión con una mancuerna y el codo arriba de la cabeza.' },
      { tipo: 'biset', ej: ['Face Pull con cuerda', 'Curl martillo en banco inclinado'], series: 2, reps: ['15', '10-12'], rir: 1, descanso: 60, tempo: ['2012', '3010'],
        avanzado: { series: 3, rir: [1, '0-1'] }, nota: 'Face pull con los codos altos y 2 segundos atrás, y martillo en el banco inclinado al lado de la polea. El face pull nunca va al fallo.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'remo' }
    ] });

  /* ---------- Glúteo y femoral (5 días, día 5) ---------- */
  S('F_GLC', { corto: 'GLÚTEO B', nombre: 'Glúteo y Femoral', titulo: 'Glúteo y Femoral · Bisagra, Femoral e Hip Thrust', calentamiento: 'glute', chips: ['Glúteo', 'Bisagra + femoral'],
    foco: 'Segunda bisagra pesada de la semana, con otro patrón que el día 1, y el femoral completo para la separación entre glúteo e isquio: el curl femoral lo estira desde la rodilla y el rumano a una pierna desde la cadera. Después, el hip thrust en máquina con pausa y la patada en polea para terminar con el glúteo agotado.',
    bloques: [
      { tipo: 'principal', ej: 'Peso muerto con trap bar', series: 3, reps: '6-8', rir: 2, descanso: 180, tempo: ['2110'], avanzado: { ej: 'Peso muerto Sumo', rir: 1 },
        nota: [['Dentro de la barra hexagonal, cadera atrás y pecho alto: empujá el piso y terminá apretando el glúteo, sin echar el torso atrás.', 'Pies bien abiertos, punteras afuera y la barra pegada: empujá el piso con las rodillas hacia afuera y terminá apretando el glúteo. Glúteo y aductor con carga real.']] },
      { tipo: 'biset', ej: ['Curl femoral sentado', 'Peso muerto rumano a una pierna'], series: 3, reps: ['10-12', '8-10'], rir: [1, 2], descanso: 90, tempo: ['3011', '3110'],
        avanzado: { rir: ['0-1', 1] },
        nota: [['Curl con la bajada de 3 segundos y, al lado de la máquina, el rumano a una pierna con una mancuerna en la mano contraria (podés apoyar la otra mano en la máquina). La cifra del rumano es por lado.', 'Curl con la bajada de 3 segundos (en la última ronda, drop-set) y, al lado de la máquina, el rumano a una pierna con una mancuerna en la mano contraria. La cifra del rumano es por lado.']] },
      { tipo: 'compuesto', ej: 'Hip thrust en máquina', recto: true, series: 3, reps: '10-12', rir: 1, descanso: 90, tempo: ['2012'], avanzado: { rir: '0-1' },
        nota: 'Segundo hip thrust de la semana, en otro rango: 10 a 12 con 2 segundos arriba. Sin máquina, en el multipower.' },
      { tipo: 'aislamiento', ej: 'Patada de glúteo en polea cruzada', recto: true, series: 2, reps: '12-15', rir: 1, descanso: 45, tempo: ['2011'], avanzado: { series: 3, rir: '0-1', tecnica: 'drop' },
        nota: 'La patada cruza el cuerpo y aprieta 1 segundo arriba; la pierna débil primero. La cifra es por lado y el descanso corto va entre piernas.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'cinta' }
    ] });

  /* ---------- Glúteo, femoral y hombro (4 días, día 4): el hombro va en un bloque propio al final ---------- */
  S('F_GLB', { corto: 'GLÚTEO B', nombre: 'Glúteo, Femoral y Hombro', titulo: 'Glúteo, Femoral y Hombro · Bisagra, Hip Thrust y Deltoides', calentamiento: 'glute', chips: ['Glúteo', 'Bisagra + hombro'],
    foco: 'Segunda bisagra pesada de la semana y el femoral completo, el hip thrust en máquina con pausa y, recién al final y en un bloque propio, la segunda dosis de hombro de la semana: el face pull junto a la lateral a una mano.',
    bloques: [
      { tipo: 'principal', ej: 'Peso muerto con trap bar', series: 3, reps: '6-8', rir: 2, descanso: 180, tempo: ['2110'], avanzado: { ej: 'Peso muerto Sumo', rir: 1 },
        nota: [['Dentro de la barra hexagonal, cadera atrás y pecho alto: empujá el piso y terminá apretando el glúteo, sin echar el torso atrás.', 'Pies bien abiertos, punteras afuera y la barra pegada: empujá el piso con las rodillas hacia afuera y terminá apretando el glúteo. Glúteo y aductor con carga real.']] },
      { tipo: 'biset', ej: ['Curl femoral sentado', 'Peso muerto rumano a una pierna'], series: 2, reps: ['10-12', '8-10'], rir: [1, 2], descanso: 90, tempo: ['3011', '3110'],
        avanzado: { series: 3, rir: ['0-1', 1] },
        nota: [['Curl con la bajada de 3 segundos y, al lado de la máquina, el rumano a una pierna con una mancuerna en la mano contraria (podés apoyar la otra mano en la máquina). La cifra del rumano es por lado.', 'Curl con la bajada de 3 segundos (en la última ronda, drop-set) y, al lado de la máquina, el rumano a una pierna con una mancuerna en la mano contraria. La cifra del rumano es por lado.']] },
      { tipo: 'compuesto', ej: 'Hip thrust en máquina', recto: true, series: 3, reps: '10-12', rir: 1, descanso: 90, tempo: ['2012'], avanzado: { rir: '0-1' },
        nota: 'Segundo hip thrust de la semana, en otro rango: 10 a 12 con 2 segundos arriba. Sin máquina, en el multipower.' },
      { tipo: 'biset', ej: ['Face Pull con cuerda', 'Elevación lateral a una mano apoyado'], series: 2, reps: ['15', '12-15'], rir: 1, descanso: 60, tempo: ['2012', '2011'],
        avanzado: { series: 3, rir: [1, '0-1'] }, nota: 'El bloque de hombro, aparte del glúteo: face pull con los codos altos y, al lado de la torre, la lateral a una mano agarrada de un soporte. La cifra de la lateral es por lado.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'cinta' }
    ] });

  /* ---------- Torso (3 y 4 días): el tren superior entero en un día ---------- */
  S('F_TORSO', { corto: 'TORSO', nombre: 'Torso', titulo: 'Torso · Espalda, Pecho Alto, Hombros y Brazos', calentamiento: 'upper', chips: ['Torso', 'Espalda + hombro + brazos'],
    foco: 'Con un solo día de torso entran el ancho de espalda, el pecho alto, el deltoide lateral y el posterior, y los brazos en estiramiento, sin bloques de relleno. El jalón es el ancla; el press inclinado y el remo comparten el mismo banco.',
    bloques: [
      { tipo: 'principal', ej: 'Jalón al pecho agarre neutro', solo: ['f4'], series: 3, reps: '8-10', rir: 2, descanso: 120, tempo: ['3011'], avanzado: { series: 4, rir: 1 },
        nota: 'Pecho hacia la barra y escápulas abajo antes de tirar; los codos bajan a las costillas. Es el ejercicio principal del día: cargalo en serio.' },
      { tipo: 'principal', ej: 'Jalón al pecho agarre neutro', solo: ['f3'], series: 3, reps: '8-10', rir: 2, descanso: 120, tempo: ['3011'], avanzado: { rir: 1 },
        nota: 'Pecho hacia la barra y escápulas abajo antes de tirar; los codos bajan a las costillas. Es el ejercicio principal del día: cargalo en serio.' },
      { tipo: 'biset', ej: ['Press inclinado con mancuernas', 'Remo Pecho Apoyado en banco inclinado'], series: 3, reps: ['8-10', '10-12'], rir: 2, descanso: 120, tempo: ['3010', '2011'],
        avanzado: { rir: 1 }, nota: 'Empuje y tirón en el mismo banco a 30°: press boca arriba y, dando vuelta el cuerpo, remo con el pecho apoyado. Son los dos básicos del día: descanso largo.' },
      { tipo: 'biset', ej: ['Elevaciones laterales con mancuernas', 'Pájaro con pecho apoyado en banco inclinado'], solo: ['f4'], series: 3, reps: ['12-15', '12-15'], rir: 1, descanso: 60, tempo: ['2011', '2011'],
        avanzado: { rir: '0-1' }, nota: 'Laterales de pie al lado del banco y pájaro boca abajo en el mismo banco: el hombro redondo sale del deltoide lateral y del posterior, no del press.' },
      { tipo: 'biset', ej: ['Elevaciones laterales con mancuernas', 'Pájaro con pecho apoyado en banco inclinado'], solo: ['f3'], series: 4, reps: ['12-15', '12-15'], rir: 1, descanso: 45, tempo: ['2011', '2011'],
        avanzado: { rir: '0-1', descanso: 60 }, nota: 'Laterales de pie al lado del banco y pájaro boca abajo en el mismo banco: con un solo día de torso, 4 rondas para que el deltoide lateral llegue a su volumen semanal.' },
      { tipo: 'biset', ej: ['Curl de bíceps en banco inclinado con mancuernas', 'Press francés neutro inclinado'], solo: ['f4'], series: 3, reps: ['10-12', '10-12'], rir: 1, descanso: 60, tempo: ['3010', '3010'],
        avanzado: { rir: ['0-1', 1] }, nota: 'Los dos en el mismo banco inclinado: curl con los brazos colgando detrás del torso y press francés con agarre neutro. Brazos firmes, trabajados en estiramiento.' },
      { tipo: 'biset', ej: ['Curl de bíceps en banco inclinado con mancuernas', 'Press francés neutro inclinado'], solo: ['f3'], series: 3, reps: ['10-12', '10-12'], rir: 1, descanso: 60, tempo: ['3010', '3010'],
        avanzado: { series: 4, rir: ['0-1', 1] }, nota: 'Los dos en el mismo banco inclinado: curl con los brazos colgando detrás del torso y press francés con agarre neutro. Brazos firmes, trabajados en estiramiento.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'remo' }
    ] });

  /* ---------- 3 días: Glúteo y Cuádriceps / Torso / Glúteo y Femoral ---------- */
  S('F_PA', { corto: 'PIERNA A', nombre: 'Glúteo y Cuádriceps', titulo: 'Glúteo y Cuádriceps · Hip Thrust, Hack y Búlgara', calentamiento: 'legs', chips: ['Pierna A', 'Hip thrust + hack'],
    foco: 'El hip thrust con barra abre el día con la carga más alta de la semana; después, el hack squat para el cuádriceps profundo sin cargar la espalda, la búlgara a una pierna y el cierre de cuádriceps y aductor. Con 3 días, la única carga pesada sobre la espalda de la semana es el rumano del día 3.',
    bloques: [
      { tipo: 'principal', ej: 'Hip thrust con barra', series: 3, reps: '6-8', rir: 2, descanso: 150, tempo: ['2012'], avanzado: { series: 4, rir: 1 },
        nota: 'Espalda alta apoyada, mentón al pecho, pies bajo las rodillas y pausa de 2 segundos arriba. Anotá los kilos y no regales la pausa.' },
      { tipo: 'compuesto', ej: 'Hack squat', recto: true, series: 3, reps: '8-10', rir: 2, descanso: 150, tempo: ['3110'], avanzado: { series: 4, rir: 1 },
        nota: 'Espalda apoyada, pies a media altura y bajada de 3 segundos hasta una flexión profunda.' },
      { tipo: 'compuesto', ej: 'Bulgarian split squat', recto: true, series: 3, reps: '8-10', rir: 2, descanso: 90, tempo: ['3110'], avanzado: { rir: 1 },
        nota: 'Con mancuernas, el pie de atrás en el banco y el torso vertical. La pierna débil primero; la cifra es por lado.' },
      { tipo: 'biset', ej: ['Extensión de cuádriceps', 'Sentadilla sumo con mancuerna'], series: 2, reps: ['12-15', '12-15'], rir: 1, descanso: 60, tempo: ['2011', '3110'],
        avanzado: { series: 3, rir: ['0-1', 1] },
        nota: [['Extensión con 1 segundo apretando arriba y, al lado de la máquina, la sentadilla sumo con una mancuerna colgando: pies abiertos y rodillas hacia afuera.', 'Extensión con 1 segundo apretando arriba (en la última ronda, drop-set) y, al lado de la máquina, la sentadilla sumo con una mancuerna: pies abiertos y rodillas hacia afuera.']] },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'cinta' }
    ] });

  S('F_PB', { corto: 'PIERNA B', nombre: 'Glúteo y Femoral', titulo: 'Glúteo y Femoral · Rumano, Femoral e Hip Thrust', calentamiento: 'glute', chips: ['Pierna B', 'Rumano + femoral'],
    foco: 'El peso muerto rumano con barra es la bisagra pesada de la semana: glúteo e isquio estirados con carga. Después, el curl femoral junto a la zancada inversa, el hip thrust en máquina con pausa y la abducción para el glúteo medio.',
    bloques: [
      { tipo: 'principal', ej: 'Peso muerto rumano', series: 3, reps: '8-10', rir: 2, descanso: 180, tempo: ['3110'], avanzado: { series: 4, reps: '6-8', rir: 1 },
        nota: 'Con barra: cadera atrás, rodillas apenas flexionadas y la barra pegada a las piernas. Bajá en 3 segundos y subí sin perder la espalda neutra.' },
      { tipo: 'biset', ej: ['Curl femoral sentado', 'Zancada inversa'], series: 3, reps: ['10-12', '8-10'], rir: [1, 2], descanso: 90, tempo: ['3011', '3110'],
        avanzado: { ej: ['Curl femoral sentado', 'Zancada inversa con déficit'], rir: ['0-1', 1] },
        nota: [['Curl con la bajada de 3 segundos y, al lado de la máquina, la zancada inversa con mancuernas. La cifra de la zancada es por lado.', 'Curl con la bajada de 3 segundos y, al lado de la máquina, la zancada inversa con el pie de adelante sobre un disco y mancuernas. La cifra de la zancada es por lado.']] },
      { tipo: 'compuesto', ej: 'Hip thrust en máquina', recto: true, series: 3, reps: '10-12', rir: 1, descanso: 90, tempo: ['2012'], avanzado: { rir: '0-1' },
        nota: 'Segundo hip thrust de la semana, en otro rango: 10 a 12 con 2 segundos arriba. Sin máquina, en el multipower.' },
      { tipo: 'aislamiento', ej: 'Abducción de cadera en máquina', recto: true, series: 2, reps: '12-15', rir: 1, descanso: 60, tempo: ['2011'], avanzado: { series: 3, rir: '0-1', tecnica: 'drop' },
        nota: 'Torso inclinado hacia adelante para cargar el glúteo superior. Pausa de 1 segundo afuera y vuelta lenta.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'biciZ2' }
    ] });

  /* ---------- matriz femenina: sesiones y método de core de cada día (los mismos días en intermedio y avanzado) ---------- */
  PB.plantillaBB({ genero: 'f', dias: ['F_PA', 'F_TORSO', 'F_PB'], core: [null, 'C2', 'C1'], estructura: 'Glúteo y Cuádriceps · Torso · Glúteo y Femoral',
    resumen: 'Tres días con prioridad en glúteo y pierna: glúteo y cuádriceps (hip thrust con barra, hack y búlgara), torso entero (espalda, pecho alto, hombros y brazos) y glúteo y femoral (rumano con barra, curl femoral, hip thrust en máquina y abducción). Core en 2 días con métodos distintos.' });
  PB.plantillaBB({ genero: 'f', dias: ['F_GLA', 'F_TORSO', 'F_QUAD', 'F_GLB'], core: ['C1', 'C2', null, 'C4'], estructura: 'Glúteo Pesado · Torso · Cuádriceps y Aductor · Glúteo, Femoral y Hombro',
    resumen: 'Glúteo en frecuencia 2 con variantes distintas (hip thrust con barra y rumano; bisagra con trap bar o sumo, femoral e hip thrust en máquina), un día de cuádriceps con sentadilla, hack y búlgara y un torso entero; el hombro vuelve al final del cuarto día en un bloque propio. Core en 3 días con métodos distintos.' });
  PB.plantillaBB({ genero: 'f', dias: ['F_GLA', 'F_TA', 'F_QUAD', 'F_TB', 'F_GLC'], core: ['C1', null, null, 'C3', 'C2'], estructura: 'Glúteo Pesado · Torso A · Cuádriceps y Aductor · Torso B · Glúteo y Femoral',
    resumen: 'Glúteo y pierna en frecuencia 3 con dos torsos: glúteo pesado, espalda y hombro, cuádriceps y aductor, pecho alto con hombro 3D y brazos, y glúteo y femoral con la segunda bisagra pesada. Core en 3 días con métodos distintos, uno de ellos de densidad (EMOM).' });
})();

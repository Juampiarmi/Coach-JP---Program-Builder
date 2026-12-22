/* =========================================================
   PLANTILLAS BASE COACH JP · Bodybuilding HOMBRE (v98) · 3, 4 y 5 días · intermedio y avanzado
   Formato editable (ver PB.sesion en 10-motor-textos.js): cada bloque dice ejercicio, series, reps, RIR, descanso y nota; «avanzado» dice solo lo que cambia en ese nivel.
   Las mismas sesiones sirven a los dos niveles: el avanzado suma series, baja el RIR de los aislamientos a 0-1 (los básicos se quedan en RIR 1) y agrega drop-sets y bloques propios.
   Criterios (los controla el caso v98 de tests/parsers):
     · un básico pesado por día en series rectas (barra o máquina) y una sola carga axial pesada por día;
     · bisets en UNA estación: una máquina, una polea o un banco con material portátil al lado (mancuernas de pie o peso corporal); nunca máquina + polea ni máquina + banco;
     · v102: ningún biset junta pierna con tren superior ni dos básicos cargados de pierna (prensa + rumano); el deltoide puede cerrar el día de pierna en un bloque propio;
     · el mismo ejercicio no se repite más de 2 veces por semana; core obligatorio en 2 días y cardio opcional en 2 como máximo (lo decide 20-armado.js).
   ========================================================= */
(function(){
  'use strict';
  var PB = window.__jpPB; if(!PB || !PB.sesion) return;
  var S = PB.sesion;

  S('M_PUSH', { corto: 'PUSH', nombre: 'Push', titulo: 'Push · Pecho, Hombros y Tríceps', calentamiento: 'push', chips: ['Empuje', 'Pecho + hombro + tríceps'],
    foco: 'Día de empuje con el press de banca como ancla: carga alta, técnica estricta y descanso completo. Después vienen el press inclinado con mancuernas junto a las elevaciones laterales, el press de hombros sentado junto a la extensión de tríceps sobre la cabeza y un cierre de cruce en polea baja junto al press francés con mancuernas. Cada biset se hace en un solo lugar: el banco con las mancuernas al lado o la polea con el banco al lado.',
    bloques: [
      { tipo: 'principal', ej: 'Press de banca plano con barra', series: 4, reps: '5-7', rir: 1, descanso: 180, avanzado: { series: 5 },
        nota: 'Barra al pecho una fracción de segundo, sin rebote y con las escápulas fijas en el banco. Es tu marcador de fuerza de empuje: anotá los kilos.' },
      { tipo: 'biset', ej: ['Press inclinado con mancuernas', 'Elevaciones laterales con mancuernas'], series: 3, reps: ['8-10', '12-15'], rir: 1, descanso: 90, tempo: ['3110', ''],
        avanzado: { series: 4, rir: [1, '0-1'] }, nota: 'Banco a 30° y las mancuernas de las laterales al lado del banco: bajá las mancuernas del press hasta sentir el pecho estirado.' },
      { tipo: 'biset', ej: ['Press de hombros sentado', 'Extensión tríceps tras nuca a 2 manos'], series: 3, reps: ['8-10', '10-12'], rir: 1, descanso: 90,
        avanzado: { series: [3, 4], rir: [1, '0-1'] }, nota: 'En el mismo banco con respaldo: press con la espalda apoyada y extensión con el codo arriba de la cabeza.' },
      { tipo: 'biset', ej: ['Cruce de cables en polea baja', 'Press francés con mancuernas plano'], series: 2, reps: ['12-15', '10-12'], rir: 1, descanso: 60, tempo: ['3011', '3011'],
        avanzado: { series: 3, rir: '0-1', tecnica: 'drop' }, nota: 'Cruce desde abajo con el pecho estirado al abrir; el press francés, acostado en un banco plano al lado de la polea, con las mancuernas bajando por detrás de la cabeza para estirar la cabeza larga del tríceps.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'remo' }
    ] });

  S('M_PULL', { corto: 'PULL', nombre: 'Pull', titulo: 'Pull · Espalda, Deltoide Posterior y Bíceps', calentamiento: 'pull', chips: ['Tracción', 'Dorsal + espalda alta + bíceps'],
    foco: 'Día de tracción con el remo en máquina con barra T como ancla: carga alta con el pecho apoyado, así la espalda baja no limita. Después vienen el remo con el pecho apoyado junto al curl en banco inclinado (el mismo banco), el jalón al pecho junto a las elevaciones laterales y el pull-over en polea alta junto al curl martillo. Tirá con los codos, no con las manos, y controlá la bajada de cada repetición.',
    bloques: [
      { tipo: 'principal', ej: 'Remo en máquina con barra T', series: 4, reps: '6-8', rir: 1, descanso: 150, avanzado: { series: 5 },
        nota: 'Pecho apoyado en el respaldo y los codos hacia la cadera. Es tu marcador de fuerza de tracción: anotá los kilos y subí cuando las 8 salgan limpias.' },
      { tipo: 'biset', ej: ['Remo Pecho Apoyado en banco inclinado', 'Curl de bíceps en banco inclinado con mancuernas'], series: 3, reps: ['10-12', '10-12'], rir: 1, descanso: 90, tempo: ['', '3011'],
        avanzado: { series: 4, rir: [1, '0-1'] }, nota: 'El mismo banco inclinado para los dos: remo boca abajo con el pecho apoyado y curl sentado con la espalda apoyada y el brazo detrás del torso (bíceps estirado).' },
      { tipo: 'biset', ej: ['Jalón al pecho con agarre ancho', 'Elevaciones laterales con mancuernas'], series: 3, reps: ['8-10', '12-15'], rir: 1, descanso: 90,
        avanzado: { series: 4, rir: [1, '0-1'] }, nota: 'Pecho hacia la barra y escápulas abajo antes de tirar; las laterales, de pie al lado de la máquina.' },
      { tipo: 'biset', ej: ['Pull-over en polea alta brazos extendidos', 'Curl martillo'], series: 3, reps: ['12-15', '10-12'], rir: 1, descanso: 60, tempo: ['3011', ''],
        avanzado: { rir: '0-1', tecnica: 'drop' }, nota: 'Pull-over de pie en la torre con los brazos casi rectos y el dorsal estirado arriba; el martillo, de pie al lado de la torre.' },
      { tipo: 'biset', soloAvanzado: true, ej: ['Face Pull con cuerda', 'Encogimientos de hombros con mancuernas'], series: 3, reps: ['15-20', '10-12'], rir: [1, '0-1'], descanso: 60,
        nota: 'Postura y trapecio: face pull con codos altos y encogimientos con pausa de 1 segundo arriba, con las mancuernas al lado de la torre.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'bici' }
    ] });

  S('M_LEG3', { corto: 'PIERNA', nombre: 'Pierna Completa', titulo: 'Pierna Completa · Cuádriceps, Femorales y Gemelos', calentamiento: 'legs', chips: ['Pierna', 'Sentadilla + cadena posterior'],
    foco: 'Día de pierna completa: la sentadilla con barra marca la carga de la semana y es la única carga axial pesada del día. Después vienen la prensa junto al gemelo sentado, el peso muerto rumano con mancuernas junto al curl femoral (el isquio estirado con carga y después en acortamiento) y un cierre de deltoide posterior en un bloque propio. Respetá la profundidad: la serie que no la alcanza no cuenta como efectiva.',
    bloques: [
      { tipo: 'principal', ej: 'Sentadilla con barra', series: 4, reps: '5-7', rir: 1, descanso: 180, avanzado: { series: 5 },
        nota: 'Profundidad pareja en todas las series y los talones clavados: si el talón se levanta, el rango se acortó.' },
      { tipo: 'biset', ej: ['Prensa 45°', 'Elevación de talones sentado con mancuerna'], series: [3, 4], reps: ['10-12', '12-15'], rir: 1, descanso: 90, tempo: ['3110', '2211'],
        avanzado: { series: [4, 5], rir: [1, '0-1'] }, nota: 'Prensa con los pies a media altura y bajada de 3 segundos; el gemelo, sentado en un banco al lado de la máquina con la mancuerna sobre la rodilla. En la ronda que sobra hacés solo el gemelo.' },
      { tipo: 'biset', ej: ['Peso muerto rumano con mancuernas', 'Curl femoral acostado'], series: 3, reps: ['8-10', '10-12'], rir: 1, descanso: 90, tempo: ['3011', '3110'],
        avanzado: { series: 4, rir: [1, '0-1'], tecnica: 'drop' }, nota: 'El mismo músculo en dos posiciones: el rumano con mancuernas, al lado de la máquina, estira el isquio con carga y el curl lo termina en acortamiento, con bajada de 3 segundos.' },
      { tipo: 'aislamiento', ej: 'Pájaro / Elevaciones posteriores inclinado', series: 4, reps: '15', rir: 1, descanso: 45, avanzado: { rir: '0-1' },
        nota: 'Cierre de deltoide posterior en un bloque propio, con las piernas ya terminadas: de pie con el torso inclinado y mancuernas livianas, 1 segundo arriba. Las laterales del split van en Push y Pull.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'biciZ2' }
    ] });

  S('M_TA', { corto: 'TORSO A', nombre: 'Torso A', titulo: 'Torso A · Fuerza de Empuje y Tracción', calentamiento: 'upper', chips: ['Torso', 'Fuerza'],
    foco: 'Sesión de fuerza de torso con doble ancla: el press de banca abre el día y el remo con el pecho apoyado va pesado junto al curl en banco inclinado (el mismo banco). Después, el jalón al pecho junto a las elevaciones laterales y el press de hombros sentado junto a la extensión de tríceps sobre la cabeza. Las series pesadas llevan descansos largos para sostener la carga de la primera a la última serie.',
    bloques: [
      { tipo: 'principal', ej: 'Press de banca plano con barra', series: 4, reps: '5-7', rir: 1, descanso: 180, avanzado: { series: 5 },
        nota: 'Barra al pecho una fracción de segundo, sin rebote y con las escápulas fijas en el banco. Anotá los kilos: es tu marcador de fuerza de empuje.' },
      { tipo: 'biset', ej: ['Remo Pecho Apoyado en banco inclinado', 'Curl de bíceps en banco inclinado con mancuernas'], series: 3, reps: ['6-8', '10-12'], rir: 1, descanso: 120, tempo: ['', '3011'],
        avanzado: { series: 4, rir: [1, '0-1'] }, nota: 'Pecho apoyado y torso fijo: la espalda baja descansa. El curl va sentado en el mismo banco, con el brazo detrás del torso para estirar el bíceps.' },
      { tipo: 'biset', ej: ['Jalón al pecho con agarre ancho', 'Elevaciones laterales con mancuernas'], series: 3, reps: ['8-10', '12-15'], rir: 1, descanso: 90,
        avanzado: { series: 4, rir: [1, '0-1'] }, nota: 'Pecho hacia la barra y escápulas abajo antes de tirar; las laterales, de pie al lado de la máquina.' },
      { tipo: 'biset', ej: ['Press de hombros sentado', 'Extensión tríceps tras nuca a 2 manos'], series: 3, reps: ['8-10', '10-12'], rir: 1, descanso: 90,
        avanzado: { series: [3, 4], rir: [1, '0-1'], tecnica: 'drop' }, nota: 'En el mismo banco con respaldo: press con la espalda apoyada y extensión con el codo arriba de la cabeza.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'remo' }
    ] });

  S('M_LA', { corto: 'PIERNA A', nombre: 'Pierna A', titulo: 'Pierna A · Sentadilla y Cuádriceps', calentamiento: 'legs', chips: ['Pierna', 'Sentadilla + cuádriceps'],
    foco: 'Sesión de pierna con la sentadilla con barra como único patrón axial pesado. Después vienen la prensa en series rectas, la sentadilla búlgara junto al gemelo sentado y un cierre de deltoides en un bloque propio: la elevación lateral en polea junto al pájaro. La sentadilla va con tempo controlado y sin rebote abajo.',
    bloques: [
      { tipo: 'principal', ej: 'Sentadilla con barra', series: 4, reps: '5-7', rir: 1, descanso: 180, avanzado: { series: 5 },
        nota: 'Único ejercicio axial pesado del día: profundidad pareja en todas las series y los talones clavados.' },
      { tipo: 'compuesto', ej: 'Prensa 45°', series: 3, reps: '10-12', rir: 1, descanso: 90, tempo: ['3110'], avanzado: { series: 4 },
        nota: 'Pies a media altura y bajada de 3 segundos hasta donde la pelvis no se despegue. Series rectas con el descanso completo: el isquio se carga pesado en Pierna B, acá no va el rumano.' },
      { tipo: 'biset', ej: ['Bulgarian split squat', 'Elevación de talones sentado con mancuerna'], series: 3, reps: ['8-10', '12-15'], rir: 1, descanso: 90, tempo: ['3110', '2211'],
        avanzado: { series: 4, rir: [1, '0-1'] }, nota: 'Búlgara con mancuernas y el pie de atrás en el banco, la pierna débil primero (la cifra es por lado); el gemelo, sentado en el mismo banco con la mancuerna sobre la rodilla.' },
      { tipo: 'biset', ej: ['Elevaciones laterales en polea baja', 'Pájaro / Elevaciones posteriores inclinado'], series: [3, 4], reps: ['12-15', '15'], rir: 1, descanso: 45,
        avanzado: { series: 4, rir: '0-1' }, nota: [['Cierre de deltoides en un bloque propio, con las piernas ya terminadas: lateral en polea de a un brazo (la cifra es por lado) y pájaro de pie con mancuernas livianas al lado de la torre. En la ronda que sobra hacés solo el pájaro.', 'Cierre de deltoides en un bloque propio, con las piernas ya terminadas: lateral en polea de a un brazo (la cifra es por lado) y pájaro de pie con mancuernas livianas al lado de la torre. El hombro 3D pide tres dosis por semana.']] },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'biciZ2' }
    ] });

  S('M_TB', { corto: 'TORSO B', nombre: 'Torso B', titulo: 'Torso B · Hipertrofia de Pecho, Espalda y Hombros', calentamiento: 'upper', chips: ['Torso', 'Hipertrofia'],
    foco: 'Sesión de volumen de torso: el press inclinado en multipower es el ancla (carga alta con la barra guiada). Después vienen el jalón con agarre estrecho junto al curl con mancuernas, el remo a una mano junto al pájaro y la elevación lateral en polea junto a la patada de tríceps. Acá se busca la sensación muscular: controlá la bajada y no regales rango.',
    bloques: [
      { tipo: 'principal', ej: 'Press inclinado en multipower', series: 4, reps: '6-8', rir: 1, descanso: 150, tempo: ['3110'], avanzado: { series: 5 },
        nota: 'Banco a 30°, la barra baja a la parte alta del pecho y sube en línea recta. Bajá en 3 segundos.' },
      { tipo: 'biset', ej: ['Jalón al pecho con agarre estrecho', 'Curl de bíceps con mancuernas'], series: 3, reps: ['10-12', '10-12'], rir: 1, descanso: 90,
        avanzado: { series: 4, rir: [1, '0-1'] }, nota: 'Jalón con los codos hacia las costillas y curl de pie con las mancuernas al lado de la máquina.' },
      { tipo: 'biset', ej: ['Remo unilateral a una mano', 'Pájaro / Elevaciones posteriores inclinado'], series: 3, reps: ['10-12', '15'], rir: 1, descanso: 75,
        avanzado: { series: 4, rir: [1, '0-1'] }, nota: 'Remo con la mano y la rodilla en el banco, y pájaro de pie con el torso inclinado al lado.' },
      { tipo: 'biset', ej: ['Elevaciones laterales en polea baja', 'Patada de tríceps con mancuerna'], series: 3, reps: ['12-15', '12-15'], rir: 1, descanso: 60,
        avanzado: { series: 4, rir: '0-1', tecnica: 'drop' }, nota: 'Lateral en polea de a un brazo (la cifra es por lado) y patada con el codo fijo, de pie al lado de la polea.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'cinta' }
    ] });

  S('M_LB', { corto: 'PIERNA B', nombre: 'Pierna B', titulo: 'Pierna B · Cadena Posterior y Volumen', calentamiento: 'legs', chips: ['Pierna', 'Rumano + hip thrust'],
    foco: 'Sesión de cadena posterior: el peso muerto rumano con barra abre el día con la única bisagra pesada de la semana. Después vienen el hip thrust con barra junto al gemelo sentado en el mismo banco, el hack squat en series rectas (segundo básico, sin pareja en esa máquina) y el curl femoral sentado junto al gemelo a una pierna. Es el complemento del día de sentadilla: volumen con menos fatiga lumbar.',
    bloques: [
      { tipo: 'principal', ej: 'Peso muerto rumano', series: 4, reps: '6-8', rir: 1, descanso: 150, tempo: ['3110'], avanzado: { series: 5 },
        nota: 'Cadera atrás, barra pegada a las piernas y pausa corta abajo en el estiramiento. Subí empujando el piso, sin hiperextender la espalda.' },
      { tipo: 'biset', ej: ['Hip thrust con barra', 'Elevación de talones sentado con mancuerna'], series: [3, 4], reps: ['8-10', '12-15'], rir: 1, descanso: 90, tempo: ['2012', '2211'],
        avanzado: { series: 4, rir: [1, '0-1'] }, nota: 'Pausa de 2 segundos arriba en el hip thrust; el gemelo sentado, con la mancuerna sobre la rodilla, en el mismo banco. En la ronda que sobra hacés solo el gemelo.' },
      { tipo: 'compuesto', ej: 'Hack squat', series: 3, reps: '10-12', rir: 1, descanso: 120, tempo: ['3110'], avanzado: { series: 4 },
        nota: 'Espalda apoyada y bajada de 3 segundos hasta una flexión profunda: volumen de cuádriceps sin carga en la columna.' },
      { tipo: 'biset', ej: ['Curl femoral sentado', 'Elevación de talones a una pierna'], series: 3, reps: ['10-12', '12-15'], rir: 1, descanso: 75, tempo: ['3110', '2211'],
        avanzado: { series: 4, rir: '0-1', tecnica: 'drop' }, nota: 'Curl con la cadera bien apoyada y bajada de 3 segundos; el gemelo a una pierna, sobre un disco al lado de la máquina, con pausa abajo.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'biciZ2' }
    ] });

  S('M_HB', { corto: 'HOMBROS Y BRAZOS', nombre: 'Hombros y Brazos', titulo: 'Hombros y Brazos · Estética', calentamiento: 'upper', chips: ['Torso', 'Hombros + brazos'],
    foco: 'Día de hombros y brazos con ejercicios que no se repiten en la semana: el press militar sentado es el ancla, con carga real. Después vienen el pec deck inverso junto a la patada de tríceps (deltoide posterior en máquina) y la elevación lateral en polea con el torso inclinado junto al curl con mancuernas, y un cierre de deltoide posterior en polea junto a los fondos de tríceps con peso. Cada biset ocupa una sola estación con las mancuernas al lado.',
    bloques: [
      { tipo: 'principal', ej: 'Press militar sentado', series: 3, reps: '6-8', rir: 1, descanso: 150, avanzado: { series: 4 },
        nota: 'Sentado con la espalda apoyada y la barra frente a la cara: subí en línea recta sin arquear la espalda baja.' },
      { tipo: 'biset', ej: ['Contractor de pecho / Pec Deck inverso', 'Patada de tríceps con mancuerna'], series: 3, reps: ['12-15', '12-15'], rir: 1, descanso: 60, tempo: ['2011', ''],
        avanzado: { series: 4, rir: '0-1' }, nota: 'Pec deck mirando al respaldo, brazos casi rectos y 1 segundo atrás; la patada de tríceps, de pie al lado de la máquina con el codo fijo.' },
      { tipo: 'biset', ej: ['Elevación lateral inclinada polea baja', 'Curl de bíceps con mancuernas'], series: 3, reps: ['12-15', '8-10'], rir: 1, descanso: 75, tempo: ['', '3011'],
        avanzado: { series: 4, rir: ['0-1', 1], tecnica: 'drop' }, nota: 'Lateral en polea de a un brazo con el torso inclinado hacia afuera (la cifra es por lado); el curl, de pie al lado de la torre con bajada de 3 segundos.' },
      { tipo: 'biset', ej: ['Cruce de cables deltoides posterior', 'Fondos de tríceps con peso'], series: [3, 2], reps: ['15', '8-10'], rir: 1, descanso: 75, tempo: ['', '3011'],
        avanzado: { rir: ['0-1', 1] }, nota: 'Cruce desde arriba con los brazos casi rectos y 1 segundo atrás; los fondos, en las paralelas o entre dos bancos al lado de la torre, con el torso erguido para cargar el tríceps. En la ronda que sobra hacés solo el cruce.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'remo' }
    ] });

  /* ---------- matriz masculina: qué sesiones lleva cada plantilla (las mismas en intermedio y avanzado) ---------- */
  PB.plantillaBB({ genero: 'm', dias: ['M_PUSH', 'M_PULL', 'M_LEG3'], estructura: 'Push / Pull / Pierna completa',
    resumen: 'Split de tres días: Push (pecho, hombros y tríceps), Pull (espalda, deltoide posterior y bíceps) y Pierna completa (cuádriceps, femorales y gemelos). Cada día abre con un básico pesado con barra en series rectas y sigue con bisets en una sola estación; una sola carga axial pesada por día.' });
  PB.plantillaBB({ genero: 'm', dias: ['M_TA', 'M_LA', 'M_TB', 'M_LB'], estructura: 'Torso / Pierna x2',
    resumen: 'Torso / Pierna dos veces por semana: Torso A de fuerza (press de banca), Pierna A de sentadilla, Torso B de hipertrofia (press inclinado en multipower) y Pierna B de cadena posterior (peso muerto rumano). Cada grupo en frecuencia 2 y una sola carga axial pesada por día.' });
  PB.plantillaBB({ genero: 'm', dias: ['M_PUSH', 'M_PULL', 'M_LA', 'M_HB', 'M_LB'], estructura: 'Push / Pull / Pierna A / Hombros y Brazos / Pierna B',
    resumen: 'Push, Pull, una pierna de sentadilla, un día de hombros y brazos y una pierna de cadena posterior: el hombro y los brazos llegan a frecuencia 2 y las dos piernas reparten la carga axial (sentadilla un día, rumano el otro).' });
})();

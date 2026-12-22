/* =========================================================
   PLANTILLAS BASE COACH JP · Bodybuilding MUJER (v98) · 3, 4 y 5 días · intermedio y avanzado
   Formato editable (ver PB.sesion en 10-motor-textos.js). Las mismas sesiones sirven a los dos niveles: el avanzado suma series, baja el RIR de los aislamientos a 0-1
   (los básicos se quedan en RIR 1) y agrega drop-sets y bloques propios.
   Criterios de la mujer (los controla el caso v98 de tests/parsers):
     · el glúteo es el grupo con más volumen y se carga con básicos y máquinas que progresan en kilos: hip thrust con barra, peso muerto rumano, hack, prensa,
       hip thrust en máquina, hiperextensiones con carga y abducción en máquina (al menos una vez por semana, en 12-15 reps con carga real);
     · cada variante de glúteo aparece una sola vez por semana (nada de repetir idéntico) y no hay bandas ni pelota suiza en los bloques de trabajo (solo en la entrada en calor);
     · v102: ningún biset junta glúteo o pierna con tren superior; en 3 y 4 días el tren superior va en Torso (y en el bloque de hombros de Glúteo y Hombros);
     · bisets en UNA estación (máquina, polea o banco con material portátil al lado), core obligatorio en 2 días y cardio opcional en 2 como máximo.
   ========================================================= */
(function(){
  'use strict';
  var PB = window.__jpPB; if(!PB || !PB.sesion) return;
  var S = PB.sesion;

  S('F_GLA', { corto: 'GLÚTEO A', nombre: 'Glúteo Pesado', titulo: 'Glúteo Pesado · Hip Thrust y Peso Muerto Rumano', calentamiento: 'glute', chips: ['Glúteo', 'Hip thrust pesado + rumano'],
    foco: 'Día de carga del glúteo: el hip thrust con barra es el ejercicio que marca tu progreso de la semana y el peso muerto rumano con barra lleva glúteo e isquios a su posición más estirada. Después, la sentadilla búlgara con el torso inclinado junto al gemelo a una pierna y la abducción en máquina con carga real, en series rectas. Anotá los kilos de los dos básicos: tienen que subir a lo largo del mes.',
    bloques: [
      { tipo: 'principal', ej: 'Hip thrust con barra', series: 4, reps: '6-8', rir: 1, descanso: 150, tempo: ['2012'], avanzado: { series: 5 },
        nota: 'Espalda alta apoyada en el banco, mentón al pecho, pies bajo las rodillas y pausa de 2 segundos arriba con las costillas abajo. Anotá los kilos y no regales la pausa.' },
      { tipo: 'compuesto', ej: 'Peso muerto rumano', series: 3, reps: '8-10', rir: 1, descanso: 120, tempo: ['3210'], avanzado: { series: 4 },
        nota: 'Con barra: cadera atrás, rodillas apenas flexionadas y la barra pegada a las piernas. Pausa de 2 segundos abajo y subí sin perder la espalda neutra.' },
      { tipo: 'biset', ej: ['Sentadilla búlgara con torso inclinado', 'Elevación de talones a una pierna'], series: 3, reps: ['8-10', '12-15'], rir: 1, descanso: 90, tempo: ['3110', '2211'],
        avanzado: { series: 4, rir: [1, '0-1'] }, nota: 'Búlgara con mancuernas, el torso inclinado unos 30° y la pierna débil primero; el gemelo a una pierna, sobre un disco al lado del banco.' },
      { tipo: 'aislamiento', ej: 'Abducción de cadera en máquina', series: 3, reps: '12-15', rir: 1, descanso: 60, avanzado: { series: 4, rir: '0-1', tecnica: 'drop' },
        nota: 'Abducción con carga real: si llegás a 15 con facilidad, subí la placa. Pausa de 1 segundo afuera y vuelta lenta, en series rectas.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'cinta' }
    ] });

  S('F_QUAD', { corto: 'PIERNA', nombre: 'Cuádriceps', titulo: 'Cuádriceps · Hack, Prensa e Isquios', calentamiento: 'legs', chips: ['Pierna', 'Hack + prensa + femoral'],
    foco: 'Día de rodilla dominante con máxima estabilidad: el hack squat es el ancla (torso apoyado, cero fatiga lumbar). Después vienen la prensa en series rectas, el curl femoral en máquina junto al gemelo a una pierna y la extensión de cuádriceps junto al hip thrust a una pierna (la tercera dosis de glúteo de la semana). Llegá con hidratos comidos: es una sesión exigente.',
    bloques: [
      { tipo: 'principal', ej: 'Hack squat', series: 4, reps: '6-8', rir: 1, descanso: 150, tempo: ['3110'], avanzado: { series: 5 },
        nota: 'Espalda apoyada, pies a media altura y bajada de 3 segundos hasta una flexión profunda. La máquina te deja cargar fuerte sin pagar con la espalda baja.' },
      { tipo: 'compuesto', ej: 'Prensa 45°', series: 3, reps: '10-12', rir: 1, descanso: 120, tempo: ['3110'], avanzado: { series: 4 },
        nota: 'Pies altos y bajá hasta donde la pelvis no se despegue del respaldo. Series rectas con el descanso completo: la prensa sale con la pierna entera, no cansada por un rumano.' },
      { tipo: 'biset', ej: ['Curl femoral acostado', 'Elevación de talones a una pierna'], series: [3, 4], reps: ['10-12', '12-15'], rir: 1, descanso: 75, tempo: ['3110', '2211'],
        avanzado: { series: [4, 5], rir: '0-1' }, nota: 'Curl con bajada de 3 segundos y gemelo a una pierna sobre un disco al lado de la máquina, con pausa abajo. En la ronda que sobra hacés solo el gemelo.' },
      { tipo: 'biset', ej: ['Extensión de cuádriceps', 'Hip thrust a una pierna'], series: 3, reps: ['12-15', '10-12'], rir: 1, descanso: 60, tempo: ['', '2012'],
        avanzado: { series: 4, rir: '0-1', tecnica: 'drop' }, nota: 'Extensión con 1 segundo apretando arriba; el hip thrust a una pierna, con la espalda en un banco al lado de la máquina y una mancuerna sobre la cadera. La cifra del hip thrust es por lado.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'biciZ2' }
    ] });

  S('F_TORSO', { corto: 'TORSO', nombre: 'Torso', titulo: 'Torso · Espalda, Hombros y Brazos', calentamiento: 'upper', chips: ['Torso', 'Espalda + hombro + brazos'],
    foco: 'Sesión de torso integral: el jalón al pecho es el ancla, con carga real. Después vienen el press inclinado junto al remo apoyado en el mismo banco, las elevaciones laterales junto al pájaro y un cierre de brazos en el banco: extensión de tríceps sobre la cabeza y curl inclinado, los dos en estiramiento. Priorizá la espalda y el hombro lateral: es lo que más cambia la postura y la silueta.',
    bloques: [
      { tipo: 'principal', ej: 'Jalón al pecho con agarre ancho', series: 4, reps: '8-10', rir: 1, descanso: 120, avanzado: { series: 5 },
        nota: 'Pecho hacia la barra y escápulas abajo antes de tirar; los codos van a las costillas. Es el ejercicio principal del día: cargalo en serio.' },
      { tipo: 'biset', ej: ['Press inclinado con mancuernas', 'Remo Pecho Apoyado en banco inclinado'], series: 3, reps: ['8-12', '10-12'], rir: 1, descanso: 90, tempo: ['3110', ''],
        avanzado: { series: 4 }, nota: 'Empuje y tracción en el mismo banco inclinado y con las mismas mancuernas o un par al lado: press boca arriba y, dando vuelta el cuerpo, remo con el pecho apoyado.' },
      { tipo: 'biset', ej: ['Elevaciones laterales con mancuernas', 'Pájaro / Elevaciones posteriores inclinado'], series: [4, 3], reps: ['12-15', '15'], rir: 1, descanso: 60,
        avanzado: { series: [5, 4], rir: '0-1' }, nota: 'Las dos de pie con mancuernas livianas: laterales hasta la altura del hombro y pájaro con el torso inclinado. El hombro redondo sale del deltoide lateral y del posterior, no del press. En la ronda que sobra hacés solo las laterales.' },
      { tipo: 'biset', ej: ['Extensión tríceps tras nuca a 2 manos', 'Curl de bíceps en banco inclinado con mancuernas'], series: 4, reps: ['10-12', '10-12'], rir: 1, descanso: 60, tempo: ['3011', '3011'],
        avanzado: { series: 5, rir: '0-1' }, nota: 'Los dos en el mismo banco con respaldo y una mancuerna: extensión sentada con el codo arriba de la cabeza y curl con el respaldo inclinado y el brazo detrás del torso. Brazos trabajados en estiramiento.' },
      { tipo: 'biset', soloAvanzado: true, ej: ['Remo en polea baja agarre en V', 'Curl martillo'], series: 3, reps: ['10-12', '10-12'], rir: [1, '0-1'], descanso: 75,
        nota: 'Remo con los codos a la cadera y martillo de pie con las mancuernas al lado del asiento.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'remo' }
    ] });

  S('F_GLB', { corto: 'GLÚTEO B', nombre: 'Glúteo y Hombros', titulo: 'Glúteo y Hombros · Volumen y Estética', calentamiento: 'glute', chips: ['Glúteo', 'Zancada + hombro'],
    foco: 'Segunda sesión de glúteo de la semana, con otras variantes que el día pesado: la zancada con paso largo abre el día con el glúteo en su posición más estirada y una pierna a la vez. Después, las hiperextensiones con carga y la patada en polea cruzada, en series rectas, y recién al final el bloque de hombro: la elevación lateral en polea junto a la extensión de tríceps sobre la cabeza. La abducción con carga ya está en el día pesado: acá el volumen va con tensión limpia y la conexión con el glúteo en cada repetición.',
    bloques: [
      { tipo: 'principal', ej: 'Zancada con paso largo para glúteo', series: 4, reps: '8-10', rir: 1, descanso: 120, tempo: ['3110'], avanzado: { series: 5 },
        nota: 'Mancuernas a los costados y un paso largo atrás: bajá en 3 segundos con el torso apenas inclinado hasta sentir el glúteo estirado y subí empujando con el talón de adelante. La pierna débil primero; la cifra es por lado.' },
      { tipo: 'compuesto', ej: 'Hiperextensiones en banco a 45°', series: 3, reps: '10-12', rir: 1, descanso: 75, tempo: ['3110'], avanzado: { series: 4 },
        nota: 'Con un disco abrazado al pecho y la espalda neutra: bajá hasta sentir el glúteo estirado y subí apretándolo, sin arquear la espalda baja arriba.' },
      { tipo: 'aislamiento', ej: 'Patada de glúteo en polea cruzada', series: 3, reps: '12-15', rir: 1, descanso: 45, tempo: ['3011'], avanzado: { series: 4, rir: '0-1' },
        nota: 'La patada cruza el cuerpo y aprieta 1 segundo arriba, la pierna débil primero; la cifra es por lado y el descanso corto va entre piernas.' },
      { tipo: 'biset', ej: ['Elevaciones laterales en polea baja', 'Extensión tríceps tras nuca a 2 manos'], series: 3, reps: ['12-15', '10-12'], rir: 1, descanso: 60, tempo: ['', '3011'],
        avanzado: { series: 4, rir: '0-1' }, nota: 'Lateral en polea de a un brazo (la cifra es por lado) y extensión con una mancuerna, de pie al lado de la torre y con el codo arriba de la cabeza: el hombro y el tríceps de la semana, en un bloque propio al final.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'cinta' }
    ] });

  S('F_PUSH', { corto: 'PUSH', nombre: 'Hombro y Pecho', titulo: 'Push · Hombro, Pecho y Tríceps', calentamiento: 'push', chips: ['Empuje', 'Hombro + pecho'],
    foco: 'Día de empuje con el hombro como prioridad: el press de hombros en máquina es el ancla. Después vienen el press inclinado con mancuernas junto a las elevaciones laterales, la elevación lateral en polea junto a la extensión de tríceps sobre la cabeza y un cierre de cruce en polea baja con patada de tríceps.',
    bloques: [
      { tipo: 'principal', ej: 'Press de hombros en máquina', series: 4, reps: '6-8', rir: 1, descanso: 120, avanzado: { series: 5 },
        nota: 'Glúteos y abdomen apretados, costillas abajo y la espalda apoyada en el respaldo. Si arqueás la espalda baja para ayudarte, bajá la carga.' },
      { tipo: 'biset', ej: ['Press inclinado con mancuernas', 'Elevaciones laterales con mancuernas'], series: 3, reps: ['8-12', '12-15'], rir: 1, descanso: 90, tempo: ['3110', ''],
        avanzado: { series: 4, rir: [1, '0-1'] }, nota: 'Banco a 30° para el pecho superior y laterales de pie al lado del banco.' },
      { tipo: 'biset', ej: ['Elevaciones laterales en polea baja', 'Extensión tríceps tras nuca a 2 manos'], series: 3, reps: ['12-15', '10-12'], rir: 1, descanso: 60,
        avanzado: { series: 4, rir: '0-1' }, nota: 'Lateral en polea de a un brazo (la cifra es por lado) y extensión con una mancuerna, de pie al lado de la torre.' },
      { tipo: 'biset', ej: ['Cruce de cables en polea baja', 'Patada de tríceps con mancuerna'], series: 2, reps: ['12-15', '12-15'], rir: 1, descanso: 60, tempo: ['3011', ''],
        avanzado: { series: 3, rir: '0-1', tecnica: 'drop' }, nota: 'Cruce desde abajo con el pecho estirado al abrir y patada con el codo fijo al lado de la polea.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'remo' }
    ] });

  S('F_PULL', { corto: 'PULL', nombre: 'Espalda y Bíceps', titulo: 'Pull · Espalda, Deltoide Posterior y Bíceps', calentamiento: 'pull', chips: ['Tracción', 'Dorsal + postura'],
    foco: 'Día de tracción: el jalón al pecho es el ancla, con carga real. Después vienen el remo con el pecho apoyado junto al curl en el mismo banco inclinado, el remo en polea baja junto al pájaro y el face pull junto al curl martillo. Tirá con los codos y apretá las escápulas medio segundo en cada repetición.',
    bloques: [
      { tipo: 'principal', ej: 'Jalón al pecho con agarre ancho', series: 4, reps: '8-10', rir: 1, descanso: 120, avanzado: { series: 5 },
        nota: 'Pecho hacia la barra y escápulas abajo antes de tirar. Cargalo en serio: es tu marcador de fuerza de tracción.' },
      { tipo: 'biset', ej: ['Remo Pecho Apoyado en banco inclinado', 'Curl de bíceps en banco inclinado con mancuernas'], series: 3, reps: ['10-12', '10-12'], rir: 1, descanso: 90,
        avanzado: { series: 4, rir: [1, '0-1'] }, nota: 'El mismo banco inclinado para los dos: remo boca abajo con el pecho apoyado y curl sentada con la espalda apoyada y el brazo detrás del torso.' },
      { tipo: 'biset', ej: ['Remo en polea baja agarre en V', 'Pájaro / Elevaciones posteriores inclinado'], series: 3, reps: ['10-12', '15'], rir: 1, descanso: 75,
        avanzado: { series: 4, rir: [1, '0-1'] }, nota: 'Remo con los codos a la cadera y pájaro de pie con mancuernas livianas al lado del asiento.' },
      { tipo: 'biset', ej: ['Face Pull con cuerda', 'Curl martillo'], series: 3, reps: ['15', '10-12'], rir: 1, descanso: 60,
        avanzado: { series: [3, 4], rir: [1, '0-1'], tecnica: 'drop' }, nota: 'Face pull con codos altos y escápulas juntas, y martillo de pie al lado de la torre. El face pull nunca va al fallo.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'bici' }
    ] });

  S('F_GLC', { corto: 'GLÚTEO B', nombre: 'Glúteo y Armonía', titulo: 'Glúteo y Armonía · Zancada, Banco y Polea', calentamiento: 'legs', chips: ['Glúteo', 'Zancada + polea'],
    foco: 'Segunda sesión de glúteo de la semana con variantes distintas del día pesado: la zancada con paso largo abre el día con el glúteo estirado y una pierna a la vez, el rumano con mancuernas y las hiperextensiones con carga van en series rectas y la patada de glúteo en polea cruzada junto al puente a una pierna con carga cierra el día. Volumen con carga que progresa, sin bandas ni tren superior.',
    bloques: [
      { tipo: 'principal', ej: 'Zancada con paso largo para glúteo', series: 4, reps: '8-10', rir: 1, descanso: 120, tempo: ['3110'], avanzado: { series: 5 },
        nota: 'Mancuernas a los costados y un paso largo atrás: bajá en 3 segundos con el torso apenas inclinado hasta sentir el glúteo estirado y subí empujando con el talón de adelante. La pierna débil primero; la cifra es por lado.' },
      { tipo: 'compuesto', ej: 'Peso muerto rumano con mancuernas', recto: true, series: 3, reps: '10-12', rir: 1, descanso: 90, tempo: ['3011'], avanzado: { series: 4 },
        nota: 'Mancuernas pegadas a los muslos, cadera atrás y bajada de 3 segundos hasta sentir el isquio y el glúteo estirados. Es la segunda bisagra de la semana, más liviana que el rumano con barra.' },
      { tipo: 'compuesto', ej: 'Hiperextensiones en banco a 45°', recto: true, series: 3, reps: '10-12', rir: 1, descanso: 75, tempo: ['3110'], avanzado: { series: 4 },
        nota: 'Con un disco abrazado al pecho y la espalda neutra: bajá hasta sentir el glúteo estirado y subí apretándolo, sin arquear la espalda baja arriba.' },
      { tipo: 'biset', ej: ['Patada de glúteo en polea cruzada', 'Puente de glúteo a una pierna'], series: [3, 2], reps: ['12-15', '10-12'], rir: 1, descanso: 60, tempo: ['3011', '2012'],
        avanzado: { series: [4, 3], rir: '0-1' }, nota: 'La patada cruza el cuerpo y aprieta 1 segundo arriba; el puente, en la colchoneta al lado de la torre con un disco sobre la cadera. Las cifras son por lado. En la ronda que sobra hacés solo la patada.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'cinta' }
    ] });

  /* ---------- split de 3 días: Pierna A / Torso / Pierna B ---------- */
  S('F_PA', { corto: 'PIERNA A', nombre: 'Pierna A', titulo: 'Pierna A · Glúteos y Cuádriceps', calentamiento: 'legs', chips: ['Pierna A', 'Hip thrust + hack'],
    foco: 'Pierna A con énfasis en glúteos y cuádriceps: el hip thrust con barra marca la carga del día y el hack squat suma cuádriceps con el torso apoyado. Después vienen la sentadilla búlgara con el torso inclinado junto al gemelo con la rodilla flexionada y la extensión de cuádriceps junto al hip thrust a una pierna. Anotá los kilos de los dos básicos: el tren superior de la semana va entero en Torso.',
    bloques: [
      { tipo: 'principal', ej: 'Hip thrust con barra', series: 4, reps: '6-8', rir: 1, descanso: 150, tempo: ['2012'], avanzado: { series: 5 },
        nota: 'Espalda alta apoyada, mentón al pecho, pies bajo las rodillas y pausa de 2 segundos arriba. Anotá los kilos y no regales la pausa.' },
      { tipo: 'compuesto', ej: 'Hack squat', series: 3, reps: '8-10', rir: 1, descanso: 120, tempo: ['3110'], avanzado: { series: 4 },
        nota: 'Espalda apoyada, pies a media altura y bajada de 3 segundos hasta una flexión profunda.' },
      { tipo: 'biset', ej: ['Sentadilla búlgara con torso inclinado', 'Elevación de talones sentado con mancuerna'], series: 3, reps: ['8-10', '12-15'], rir: 1, descanso: 90, tempo: ['3110', '2211'],
        avanzado: { series: 4, rir: [1, '0-1'] }, nota: 'Búlgara con mancuernas, el torso inclinado unos 30° y la pierna débil primero; el gemelo, sentada en el mismo banco con la mancuerna sobre la rodilla.' },
      { tipo: 'biset', ej: ['Extensión de cuádriceps', 'Hip thrust a una pierna'], series: 3, reps: ['12-15', '10-12'], rir: 1, descanso: 60, tempo: ['', '2012'],
        avanzado: { series: 4, rir: ['0-1', 1], tecnica: 'drop' }, nota: 'Extensión con 1 segundo apretando arriba; el hip thrust a una pierna, con la espalda en un banco al lado de la máquina y una mancuerna sobre la cadera. La cifra del hip thrust es por lado.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'cinta' }
    ] });

  S('F_PB', { corto: 'PIERNA B', nombre: 'Pierna B', titulo: 'Pierna B · Glúteos e Isquiotibiales', calentamiento: 'glute', chips: ['Pierna B', 'Rumano + hip thrust en máquina'],
    foco: 'Pierna B con énfasis en glúteos e isquiotibiales: el peso muerto rumano con barra abre el día con la cadena posterior en su máximo estiramiento y el hip thrust en máquina es la segunda variante de la semana, en 10-12 repeticiones. Después, las hiperextensiones con carga y la abducción en máquina con carga real, en series rectas, y el curl femoral en máquina junto al gemelo a una pierna. Cuidá la espalda neutra en cada repetición del rumano.',
    bloques: [
      { tipo: 'principal', ej: 'Peso muerto rumano', series: 4, reps: '6-8', rir: 1, descanso: 150, tempo: ['3210'], avanzado: { series: 5 },
        nota: 'Con barra: cadera atrás, rodillas apenas flexionadas y la barra pegada a las piernas. Pausa de 2 segundos abajo y subí sin perder la espalda neutra.' },
      { tipo: 'compuesto', ej: 'Hip thrust en máquina', series: 4, reps: '10-12', rir: 1, descanso: 90, tempo: ['2012'],
        nota: 'Segundo hip thrust de la semana, otra variante y otro rango: 10 a 12 repeticiones con pausa de 2 segundos arriba. Sin máquina, en el multipower.' },
      { tipo: 'compuesto', ej: 'Hiperextensiones en banco a 45°', series: 3, reps: '10-12', rir: 1, descanso: 75, tempo: ['3110'], avanzado: { series: 4 },
        nota: 'Con un disco abrazado al pecho y la espalda neutra: bajá hasta sentir el glúteo estirado y subí apretándolo, sin arquear la espalda baja arriba.' },
      { tipo: 'aislamiento', ej: 'Abducción de cadera en máquina', series: 3, reps: '12-15', rir: 1, descanso: 60, avanzado: { series: 4, rir: '0-1', tecnica: 'drop' },
        nota: 'Abducción con carga real: subí la placa cuando llegues a 15. Pausa de 1 segundo afuera y vuelta lenta, en series rectas.' },
      { tipo: 'biset', ej: ['Curl femoral acostado', 'Elevación de talones a una pierna'], series: [3, 2], reps: ['10-12', '12-15'], rir: 1, descanso: 60, tempo: ['3110', '2211'],
        avanzado: { series: [4, 3], rir: '0-1' }, nota: 'Curl con la cadera pegada al banco y bajada de 3 segundos; el gemelo a una pierna, sobre un disco al lado de la máquina, con pausa abajo. En la ronda que sobra hacés solo el curl.' },
      { tipo: 'core' },
      { tipo: 'cardio', cardio: 'biciZ2' }
    ] });

  /* ---------- matriz femenina: qué sesiones lleva cada plantilla (las mismas en intermedio y avanzado) ---------- */
  PB.plantillaBB({ genero: 'f', dias: ['F_PA', 'F_TORSO', 'F_PB'], estructura: 'Pierna A · Torso · Pierna B',
    resumen: 'Split de tres días con prioridad en el tren inferior: Pierna A (hip thrust con barra y hack squat), Torso (espalda, hombros y brazos) y Pierna B (peso muerto rumano, hip thrust en máquina e hiperextensiones). Glúteo dos veces por semana con variantes distintas y la sesión de torso en el medio para recuperar.' });
  PB.plantillaBB({ genero: 'f', dias: ['F_GLA', 'F_TORSO', 'F_QUAD', 'F_GLB'], estructura: 'Glúteo · Torso · Cuádriceps · Glúteo y Hombros',
    resumen: 'Glúteo en frecuencia 2 (un día pesado con hip thrust con barra y rumano, otro de volumen con zancada, hiperextensiones, polea y un bloque de hombros), torso integral y un día de cuádriceps con hack y prensa.' });
  PB.plantillaBB({ genero: 'f', dias: ['F_GLA', 'F_PUSH', 'F_QUAD', 'F_PULL', 'F_GLC'], estructura: 'Glúteo · Push · Cuádriceps · Pull · Glúteo y Armonía',
    resumen: 'Glúteo y pierna en frecuencia 3 con empuje y tracción dedicados: glúteo pesado, push con el hombro como prioridad, cuádriceps, pull y un segundo día de glúteo con zancada, rumano con mancuernas, hiperextensiones y polea.' });
})();

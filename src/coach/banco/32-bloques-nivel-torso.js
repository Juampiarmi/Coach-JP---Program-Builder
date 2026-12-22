/* ============================================================
   BANCO · BLOQUES POR NIVEL (v96, BORRADOR): básicos de torso · pecho, espalda y hombro
   ------------------------------------------------------------
   Mismo criterio que v95: hipertrofia seria, un rol biomecánico por bloque y una regla de sobrecarga escrita en «POR QUÉ ESTA CANTIDAD DE SERIES».
   · Mismo motor (30-bloques-nivel.js): L3 entero; L2 y L1 son diferencias; las variantes cambian ejercicios, nunca series.
   · Los básicos (press de banca, remo con barra, press militar) van con Top Set y back-off; dominadas y press inclinado, con doble progresión.
   · perfil 'neutro' sin participios con género en los textos; 'mujer' y 'varon' concuerdan. En Neutro y Mujer no se usan los nombres de la biblioteca que describen a la persona
     (press sentado, elevación apoyado, pájaro inclinado). «Press inclinado» y «Remo con barra inclinado» concuerdan con el press y el remo.
   · Ninguna estación junta dos máquinas o poleas. Todas con piso 1: al ondular, S2 y S3 nunca bajan de RIR 1.
   · Press militar con hombro lesionado: solo aviso (todo empuje vertical carga el hombro); con lumbar, press en máquina con respaldo.
   · Dosis: propuesta para revisar por el coach antes de publicar.
   ============================================================ */
(function(){
  'use strict';
  var N = window.JPBN; if(!N || typeof N.sumar !== 'function' || N.familia('PE-BP-01')) return;
  var SM = 'Sin máquinas', TS = 'El Top Set marca la carga del día y los back-off suman volumen: subí 2,5 kg cuando las {s} lleguen a {rmax} reps con RIR {rir}.';
  var UNI = { ej: 'Remo unilateral a una mano', lado: 1, hace: 'Una mano y una rodilla en el banco. Llevá la mancuerna a la cadera y sostené 1 segundo.', cuidado: 'Sin girar el tronco para subir más.' };
  var SEAL = { ej: 'Remo Seal con mancuernas', lado: 0, hace: 'Pecho en el banco alto y una mancuerna en cada mano. Llevá los codos atrás y sostené 1 segundo.', cuidado: 'El pecho no se despega del banco.' };
  var PAPOY = { ej: 'Remo Pecho Apoyado en banco inclinado', lado: 0, hace: 'Pecho en el banco inclinado y una mancuerna en cada mano. Llevá los codos atrás y sostené 1 segundo.', cuidado: 'El pecho no se despega del banco.' };
  var JNEU = { ej: 'Jalón al pecho agarre neutro', hace: 'Muslos trabados bajo el soporte. Llevá la barra al pecho con los codos hacia abajo y volvé en 3 segundos.', cuidado: 'Sin tirar el torso atrás para mover el peso.' };
  function o(a, b){ return Object.assign({}, a, b || {}); }

  N.sumar([
    /* ======================= PECHO ======================= */
    { id: 'PE-BP-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Pecho', modalidad: 'fuerza', rest: 0, formato: 'Fuerza', titulo: 'Fuerza · Press de banca',
      objetivo: 'El básico de empuje horizontal: carga máxima para pecho, deltoides anterior y tríceps.',
      aprox: 'Barra sola y después 8, 5 y 3 reps subiendo hasta cerca del Top Set, sin cansarte.',
      dosis: TS,
      slots: { A: { ej: 'Press de banca plano con barra', tramos: [{ s: 1, r: '5', et: 'Top Set', rir: [1, 1], rest: 180 }, { s: 3, r: '6-8', et: 'Back-off -10%', rir: [2, 2], rest: 150 }],
        hace: 'Escápulas juntas y abajo, pies firmes en el piso. Bajá la barra en 2 o 3 segundos hasta el pecho y empujá sin rebotar.', cuidado: 'Codos a unos 45° del cuerpo: abiertos a 90° cargan el hombro.' } },
      niveles: {
        2: { objetivo: 'Press de banca con carga fija y la misma técnica en todas las series.', aprox: 'Barra sola y una serie de 5 reps livianas.',
          dosis: 'Carga fija en las {s} series. Subí 2,5 kg cuando todas lleguen a {rmax} reps con RIR {rir}.', slots: { A: { tramos: [{ s: 4, r: '6-8', rir: [2, 2], rest: 150 }] } } },
        1: { titulo: 'Fuerza · Press plano con mancuernas', objetivo: 'Aprender el empuje horizontal con mancuernas antes de cargar la barra.', aprox: '',
          dosis: '{s} series con {rir} reps guardadas: primero el recorrido completo, después el peso.',
          slots: { A: { ej: 'Press plano con mancuernas', tramos: [{ s: 3, r: '8-10', t: '3010', rir: [3, 3], rest: 90 }], hace: 'Escápulas juntas en el banco. Bajá las mancuernas en 3 segundos hasta sentir el pecho estirado y subí sin chocarlas.', cuidado: 'Codos a unos 45° del cuerpo.' } } } },
      variantes: {
        hombro: { lb: 'Cuidado hombro', objetivo: 'Empuje horizontal pesado con agarre neutro: menos rotación del hombro.',
          slots: { A: { ej: 'Press cerrado con mancuernas neutro', hace: 'Palmas enfrentadas y mancuernas juntas. Bajá en 3 segundos hasta el pecho y empujá.', cuidado: 'Codos pegados al cuerpo: si el hombro molesta, acortá el recorrido.' } } },
        sinmaq: { lb: SM + ' · Mancuernas', equipo: 1, objetivo: 'El mismo empuje pesado con mancuernas: más recorrido, menos carga total.',
          slots: { A: { ej: 'Press plano con mancuernas', hace: 'Escápulas juntas en el banco. Bajá en 3 segundos hasta sentir el pecho estirado y subí sin chocar las mancuernas.', cuidado: 'Codos a unos 45° del cuerpo.' } } }
      } },

    { id: 'PE-INC-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Pecho', modalidad: 'hipertrofia', rest: 0, formato: 'Fuerza', titulo: 'Fuerza · Press inclinado',
      objetivo: 'Pecho superior con carga alta: el banco a 30° pone más trabajo en la porción clavicular.',
      aprox: '10 y 5 reps subiendo el peso, sin cansarte.',
      dosis: 'Doble progresión: cuando las {s} series lleguen a {rmax} reps con RIR {rir}, subí 2,5 kg.',
      slots: { A: { ej: 'Press de banca inclinado con barra', s: 4, r: '6-10', t: '3010', rir: [1, 2], pausa: 150,
        hace: 'Banco a 30°. Bajá la barra en 3 segundos hasta arriba del pecho y empujá en línea recta.', cuidado: 'Escápulas juntas todo el tiempo: si los hombros se adelantan, bajá el peso.',
        ultima: 'en la última serie, al llegar al tope, 10 segundos de pausa y 2 a 3 reps más.' } },
      niveles: {
        2: { titulo: 'Fuerza · Press inclinado en multipower', dosis: '{s} series con RIR {rir}. Subí 2,5 kg cuando todas lleguen a {rmax} reps.',
          slots: { A: { ej: 'Press inclinado en multipower', s: 3, r: '8-10', rir: [2, 2], ultima: '', hace: 'Banco a 30° bajo la barra guiada. Bajá en 3 segundos hasta arriba del pecho.', cuidado: 'Ubicá el banco para que la barra baje arriba del pecho, no hacia el cuello.' } } },
        1: { titulo: 'Fuerza · Press inclinado con mancuernas', objetivo: 'Aprender el press inclinado con mancuernas antes de la barra.', aprox: '', dosis: '{s} series con {rir} reps guardadas.',
          slots: { A: { ej: 'Press inclinado con mancuernas', s: 3, r: '8-12', rir: [3, 3], pausa: 90, ultima: '', hace: 'Banco a 30°. Bajá en 3 segundos hasta sentir el pecho estirado.', cuidado: 'Sin chocar las mancuernas arriba.' } } } },
      variantes: {
        hombro: { lb: 'Cuidado hombro', objetivo: 'Pecho superior con agarre neutro: el hombro trabaja en una posición más cómoda.',
          slots: { A: { ej: 'Press inclinado agarre neutro', hace: 'Banco a 30° y palmas enfrentadas. Bajá en 3 segundos y empujá sin chocar las mancuernas.', cuidado: 'Codos cerca del cuerpo: si el hombro molesta, acortá el recorrido.' } } },
        sinmaq: { lb: SM + ' · Mancuernas', equipo: 1, objetivo: 'Pecho superior con mancuernas pesadas y recorrido completo.',
          slots: { A: { ej: 'Press inclinado con mancuernas', hace: 'Banco a 30°. Bajá en 3 segundos hasta sentir el pecho estirado.', cuidado: 'Sin chocar las mancuernas arriba.' } } }
      } },

    { id: 'PE-LC-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Pecho', modalidad: 'hipertrofia', rest: 90, formato: 'Biset', titulo: 'Biset · Pecho largo y corto',
      objetivo: 'El pecho en sus dos extremos: estirado y cargado en el press, acortado y apretado en el cruce.',
      dosis: '{s} rondas. Subí las mancuernas cuando las {s} lleguen a {rmax} reps con RIR {rir}; el cruce sube cuando pase las 15.',
      slots: {
        A1: { ej: 'Press inclinado con mancuernas', s: 3, r: '8-10', t: '3010', rir: [1, 2], pausa: 30, hace: 'Banco a 30°. Bajá en 3 segundos hasta sentir el pecho estirado y subí sin chocar las mancuernas.', cuidado: 'Escápulas juntas: el hombro no se adelanta.' },
        A2: { ej: 'Cruce de cables en polea alta', s: 3, r: '12-15', t: '2011', rir: [1, 1], hace: 'Un paso adelante y el torso apenas inclinado. Cerrá los brazos hasta cruzar las manos y sostené 1 segundo.', cuidado: 'Codos levemente flexionados y fijos: no es un press.', ultima: '4 reps más con 3 segundos de bajada.' } },
      niveles: {
        2: { dosis: '{s} rondas con RIR {rir}. Subí la carga cuando las {s} lleguen a {rmax} reps.', slots: { A1: { rir: [2, 2] }, A2: { rir: [2, 2], ultima: '' } } },
        1: { objetivo: 'Aprender a cargar el pecho estirado y a cerrar sin usar los hombros.', dosis: '{s} rondas con {rir} reps guardadas.',
          slots: { A1: { ej: 'Press de pecho inclinado en máquina', r: '10-12', rir: [3, 3], hace: 'Espalda en el respaldo y manijas a la altura del pecho. Empujá y volvé en 3 segundos.', cuidado: 'Los hombros quedan atrás, contra el respaldo.' },
            A2: { ej: 'Aperturas en banco plano', r: '10-12', rir: [3, 3], ultima: '', hace: 'Mancuernas livianas y codos apenas flexionados. Abrí hasta sentir el pecho estirado y cerrá arriba.', cuidado: 'No bajes más allá de la línea del hombro.' } } } },
      variantes: {
        hombro: { lb: 'Cuidado hombro', objetivo: 'Pecho largo y corto con agarre neutro y sin estiramiento forzado.',
          slots: { A1: { ej: 'Press inclinado agarre neutro', hace: 'Banco a 30° y palmas enfrentadas. Bajá en 3 segundos y empujá.', cuidado: 'Codos cerca del cuerpo.' },
            A2: { ej: 'Pec Deck / Contractor de pecho', hace: 'Espalda en el respaldo y antebrazos en las almohadillas. Cerrá hasta juntar las manos y sostené 1 segundo.', cuidado: 'Abrí solo hasta la línea del hombro.' } } },
        sinmaq: { lb: SM + ' · Mancuernas', equipo: 1,
          slots: { A1: { ej: 'Press inclinado con mancuernas', hace: 'Banco a 30°. Bajá en 3 segundos hasta sentir el pecho estirado.', cuidado: 'Escápulas juntas: el hombro no se adelanta.' },
            A2: { ej: 'Aperturas en banco inclinado', hace: 'Banco a 30° y codos apenas flexionados. Abrí hasta sentir el pecho estirado y cerrá arriba sin chocar.', cuidado: 'No bajes más allá de la línea del hombro.' } } }
      } },

    { id: 'PE-FO-01', v: 1, piso: 1, fmt: 2, perfil: 'varon', grupo: 'Pecho', modalidad: 'hipertrofia', rest: 90, formato: 'Biset', titulo: 'Biset · Pecho inferior y tríceps',
      objetivo: 'Fondos con tu peso o con carga y press declinado guiado: pecho inferior y tríceps con carga alta.',
      dosis: '{s} rondas. Cuando los fondos pasen las {rmax} reps con RIR {rir}, sumá 5 kg con cinturón de lastre.',
      slots: {
        A1: { ej: 'Fondos en paralelas', s: 3, r: '6-10', t: '3010', rir: [1, 2], pausa: 45, hace: 'Torso inclinado adelante y codos un poco abiertos. Bajá en 3 segundos hasta que el hombro quede a la altura del codo.', cuidado: 'Si el hombro molesta abajo, cortá el recorrido antes.' },
        A2: { ej: 'Press de pecho declinado en máquina', s: 3, r: '10-12', t: '2011', rir: [1, 1], hace: 'Espalda en el respaldo. Empujá hacia abajo y adelante y volvé en 2 segundos.', cuidado: 'Los hombros quedan pegados al respaldo.', ultima: 'al llegar al tope, bajá 20 % el peso y 6 a 8 reps más.' } },
      niveles: {
        2: { dosis: '{s} rondas con RIR {rir}. Sumá lastre cuando las {s} lleguen a {rmax} reps.', slots: { A1: { rir: [2, 2] }, A2: { rir: [2, 2], ultima: '' } } },
        1: { objetivo: 'Pecho inferior con carga guiada antes de los fondos.', dosis: '{s} rondas con {rir} reps guardadas.',
          slots: { A1: { ej: 'Press de pecho en máquina', r: '10-12', rir: [3, 3], hace: 'Espalda en el respaldo y manijas a la altura del pecho. Empujá y volvé en 3 segundos.', cuidado: 'Los hombros no se despegan del respaldo.' },
            A2: { ej: 'Press declinado con mancuernas', r: '10-12', rir: [3, 3], ultima: '', hace: 'Banco declinado y pies trabados. Bajá en 3 segundos hasta el pecho.', cuidado: 'Mancuernas livianas al principio: el banco declinado pide control.' } } } },
      variantes: {
        hombro: { lb: 'Cuidado hombro', objetivo: 'Pecho inferior sin fondos: el hombro no llega a la extensión forzada.',
          slots: { A1: { ej: 'Press declinado con mancuernas', r: '8-10', hace: 'Banco declinado y pies trabados. Bajá en 3 segundos hasta el pecho y empujá.', cuidado: 'Codos a unos 45° del cuerpo.' },
            A2: { ej: 'Pec Deck / Contractor de pecho', hace: 'Espalda en el respaldo y antebrazos en las almohadillas. Cerrá hasta juntar las manos y sostené 1 segundo.', cuidado: 'Abrí solo hasta la línea del hombro.' } } }
      } },

    /* ======================= ESPALDA ======================= */
    { id: 'ES-RB-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Espalda', modalidad: 'fuerza', rest: 0, formato: 'Fuerza', titulo: 'Fuerza · Remo con barra',
      objetivo: 'El básico de tracción horizontal: carga alta para dorsal, romboides y espalda media.',
      aprox: '10 y 6 reps subiendo el peso, sin cansarte.',
      dosis: TS,
      slots: { A: { ej: 'Remo con barra inclinado', tramos: [{ s: 1, r: '6', et: 'Top Set', rir: [1, 1], rest: 150 }, { s: 3, r: '8-10', et: 'Back-off -10%', rir: [2, 2], rest: 120 }],
        hace: 'Torso a unos 45°, rodillas flexionadas y espalda neutra. Llevá la barra al ombligo y sostené 1 segundo.', cuidado: 'Si el torso sube para mover el peso, la carga es mucha: la espalda baja no hace el trabajo.' } },
      niveles: {
        2: { titulo: 'Fuerza · Remo en barra T', objetivo: 'Remo pesado con agarre cerrado y la misma técnica en todas las series.', aprox: 'Una serie de 8 reps livianas.',
          dosis: 'Carga fija en las {s} series. Subí 5 kg cuando todas lleguen a {rmax} reps con RIR {rir}.',
          slots: { A: { ej: 'Remo en barra T', tramos: [{ s: 4, r: '8-10', rir: [2, 2], rest: 120 }], hace: 'Pies firmes y torso inclinado. Llevá las manijas al abdomen con los codos pegados.', cuidado: 'Espalda neutra de principio a fin.' } } },
        1: { titulo: 'Fuerza · Remo a una mano', objetivo: 'Aprender a tirar con la espalda antes de cargar la barra.', aprox: '',
          dosis: '{s} series por lado con {rir} reps guardadas.', slots: { A: o(UNI, { tramos: [{ s: 3, r: '10-12', t: '2011', rir: [3, 3], rest: 60 }] }) } } },
      variantes: {
        lumbar: { lb: 'Cuidado lumbar', objetivo: 'Remo pesado con el pecho en el banco: la espalda baja queda afuera.', slots: { A: PAPOY } },
        sinmaq: { lb: SM + ' · Mancuernas', equipo: 1, objetivo: 'Remo pesado a una mano: más carga por lado sin barra.', slots: { A: UNI } }
      } },

    { id: 'ES-DO-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Espalda', modalidad: 'fuerza', rest: 0, formato: 'Fuerza', titulo: 'Fuerza · Dominadas',
      objetivo: 'El básico de tracción vertical: dorsal ancho con tu peso y lastre progresivo.',
      aprox: '2 series cortas sin lastre: 5 y 3 reps.',
      dosis: 'Doble progresión: cuando las {s} series lleguen a {rmax} reps con RIR {rir}, sumá 2,5 kg de lastre.',
      slots: { A: { ej: 'Dominadas con carga', s: 4, r: '5-8', t: '2011', rir: [1, 2], pausa: 150,
        hace: 'Agarre un poco más ancho que los hombros. Subí hasta pasar el mentón de la barra y bajá en 3 segundos hasta estirar los brazos.', cuidado: 'Sin balanceo ni patadas: si no sale limpia, sacá lastre.',
        ultima: 'en la última serie, sin lastre, reps hasta quedar a 1 del fallo.' } },
      niveles: {
        2: { titulo: 'Fuerza · Dominadas estrictas', objetivo: 'Dominadas con tu peso y recorrido completo.', aprox: '',
          dosis: '{s} series con RIR {rir}. Cuando todas lleguen a {rmax} reps, pasá a las dominadas con carga.', slots: { A: { ej: 'Dominadas estrictas prono', s: 3, r: '6-10', rir: [2, 2], pausa: 120, ultima: '' } } },
        1: { titulo: 'Fuerza · Dominadas asistidas', objetivo: 'Aprender la dominada con asistencia antes de subir con tu peso.', aprox: '',
          dosis: '{s} series con {rir} reps guardadas. Bajá la asistencia 5 kg cuando salgan las {rmax}.', slots: { A: { ej: 'Dominadas asistidas en máquina', s: 3, r: '8-10', rir: [3, 3], pausa: 90, ultima: '' } } } },
      variantes: {
        hombro: { lb: 'Cuidado hombro y codo', zonas: ['hombro', 'codo'], objetivo: 'Tracción vertical en polea con agarre neutro: el hombro y el codo eligen su recorrido.', slots: { A: JNEU } }
      } },

    { id: 'ES-JA-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Espalda', modalidad: 'hipertrofia', rest: 90, formato: 'Biset', titulo: 'Biset · Dorsal ancho',
      objetivo: 'Dorsal en tracción vertical pesada y en estiramiento con el pull-over: ancho de espalda con dos estímulos distintos.',
      dosis: '{s} rondas. Subí el jalón cuando las {s} lleguen a {rmax} reps con RIR {rir}.',
      slots: {
        A1: { ej: 'Jalón al pecho con agarre ancho', s: 3, r: '8-10', t: '3010', rir: [1, 2], pausa: 30, hace: 'Muslos trabados bajo el soporte. Llevá la barra a la parte alta del pecho con los codos hacia abajo y volvé en 3 segundos.', cuidado: 'El torso apenas atrás: no te tires para mover el peso.' },
        A2: { ej: 'Pull-over con mancuerna', s: 3, r: '10-12', t: '3011', rir: [1, 2], hace: 'Espalda alta cruzada en el banco y la mancuerna con las dos manos. Bajala detrás de la cabeza hasta sentir el dorsal estirado y volvé.', cuidado: 'Codos apenas flexionados y fijos; la cadera no sube.', ultima: '4 reps más con 3 segundos de bajada.' } },
      niveles: {
        2: { dosis: '{s} rondas con RIR {rir}. Subí la carga cuando las {s} lleguen a {rmax} reps.', slots: { A1: { rir: [2, 2] }, A2: { rir: [2, 2], ultima: '' } } },
        1: { objetivo: 'Aprender a tirar con el dorsal en vertical y en horizontal.', dosis: '{s} rondas con {rir} reps guardadas.',
          slots: { A1: o(JNEU, { r: '10-12', rir: [3, 3] }), A2: o(UNI, { r: '10-12', rir: [3, 3], t: '2011', ultima: '' }) } } },
      variantes: {
        hombro: { lb: 'Cuidado hombro', objetivo: 'Ancho de espalda con agarre neutro y sin estiramiento por encima de la cabeza.', slots: { A1: JNEU, A2: o(SEAL, { t: '2011' }) } }
      } },

    { id: 'ES-DE-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Espalda', modalidad: 'hipertrofia', rest: 90, formato: 'Biset', titulo: 'Biset · Espalda densa',
      objetivo: 'Espalda media gruesa: remo pesado con el pecho en el banco y remo en polea con el recorrido completo.',
      dosis: '{s} rondas. Subí las mancuernas cuando las {s} lleguen a {rmax} reps con RIR {rir}.',
      slots: {
        A1: o(PAPOY, { s: 4, r: '8-10', t: '2011', rir: [1, 2], pausa: 30 }),
        A2: { ej: 'Remo en polea baja agarre en V', s: 4, r: '10-12', t: '2011', rir: [1, 1], hace: 'Pies firmes y espalda neutra. Llevá la manija al abdomen y juntá los omóplatos 1 segundo.', cuidado: 'El torso no se balancea: el recorrido lo hacen los brazos y la escápula.', ultima: 'al llegar al tope, bajá 20 % el peso y 8 reps más.' } },
      niveles: {
        2: { dosis: '{s} rondas con RIR {rir}. Subí la carga cuando las {s} lleguen a {rmax} reps.', slots: { A1: { s: 3, rir: [2, 2] }, A2: { s: 3, rir: [2, 2], ultima: '' } } },
        1: { objetivo: 'Aprender a juntar los omóplatos con carga guiada.', dosis: '{s} rondas con {rir} reps guardadas.',
          slots: { A1: { ej: 'Remo horizontal en máquina', s: 3, r: '10-12', rir: [3, 3], hace: 'Pecho contra el soporte. Llevá las manijas atrás y juntá los omóplatos.', cuidado: 'El pecho no se despega del soporte.' },
            A2: o(UNI, { s: 3, r: '10-12', rir: [3, 3], ultima: '' }) } } },
      variantes: {
        sinmaq: { lb: SM + ' · Mancuernas', equipo: 1, objetivo: 'Espalda media con mancuernas: remo con el pecho en el banco y a una mano.', slots: { A1: SEAL, A2: UNI } }
      } },

    { id: 'ES-UNI-01', v: 1, piso: 1, fmt: 2, perfil: 'mujer', grupo: 'Espalda', modalidad: 'hipertrofia', rest: 75, formato: 'Biset', titulo: 'Biset · Dorsal a una mano',
      objetivo: 'Dorsal y espalda media un lado por vez: corrige diferencias entre lados y mejora la postura.',
      dosis: '{s} rondas. Subí la polea cuando las {s} lleguen a {rmax} reps por lado con RIR {rir}.',
      slots: {
        A1: { ej: 'Jalón unilateral agarre neutro', s: 3, r: '10-12', lado: 1, t: '2011', rir: [1, 2], pausa: 30, hace: 'Sentada y con el muslo trabado. Llevá el codo hacia la cadera y sostené 1 segundo abajo.', cuidado: 'El tronco no se inclina hacia el lado que tira.', ultima: '3 reps más con 3 segundos de bajada.' },
        A2: o(SEAL, { s: 3, r: '8-10', t: '2011', rir: [1, 2], hace: 'Acostada boca abajo en el banco alto, una mancuerna en cada mano. Llevá los codos atrás y sostené 1 segundo.' }) },
      niveles: {
        2: { dosis: '{s} rondas con RIR {rir}. Subí la carga cuando las {s} lleguen a {rmax} reps por lado.', slots: { A1: { rir: [2, 2], ultima: '' }, A2: { rir: [2, 2] } } },
        1: { objetivo: 'Aprender a tirar con un brazo por vez sin girar el tronco.', dosis: '{s} rondas con {rir} reps guardadas.',
          slots: { A1: { ej: 'Jalón a una mano en polea alta', rir: [3, 3], ultima: '', hace: 'De rodillas o sentada frente a la polea. Llevá el codo hacia la cadera.', cuidado: 'Sin girar el tronco.' },
            A2: o(UNI, { r: '10-12', t: '2011', rir: [3, 3] }) } } },
      variantes: {} },

    /* ======================= HOMBRO ======================= */
    { id: 'HO-PM-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Hombro/Tríceps', modalidad: 'fuerza', rest: 0, formato: 'Fuerza', titulo: 'Fuerza · Press militar',
      objetivo: 'El básico de empuje vertical: deltoides anterior y lateral con la carga más alta que admite el hombro.',
      aprox: 'Barra sola y una serie de 5 reps con el 70 % del Top Set.',
      dosis: TS,
      slots: { A: { ej: 'Press militar de pie', tramos: [{ s: 1, r: '5', et: 'Top Set', rir: [1, 1], rest: 180 }, { s: 3, r: '6-8', et: 'Back-off -10%', rir: [2, 2], rest: 120 }],
        hace: 'De pie, glúteos y abdomen firmes. Empujá la barra en línea recta y pasá la cabeza adelante cuando cruza la frente.', cuidado: 'Sin arquear la espalda baja: si el pecho se va atrás, bajá el peso.' } },
      niveles: {
        2: { titulo: 'Fuerza · Press de hombros en multipower', objetivo: 'Empuje vertical guiado con carga fija.', aprox: 'Una serie de 8 reps livianas.',
          dosis: 'Carga fija en las {s} series. Subí 2,5 kg cuando todas lleguen a {rmax} reps con RIR {rir}.',
          slots: { A: { ej: 'Press de hombros en multipower', tramos: [{ s: 4, r: '8-10', t: '2010', rir: [2, 2], rest: 120 }], hace: 'Banco casi vertical bajo la barra guiada. Bajá hasta la altura del mentón y empujá.', cuidado: 'Espalda contra el respaldo de principio a fin.' } } },
        1: { titulo: 'Fuerza · Press de hombros con mancuernas', objetivo: 'Aprender el empuje vertical con mancuernas antes de la barra.', aprox: '', dosis: '{s} series con {rir} reps guardadas.',
          slots: { A: { ej: 'Press de hombros agarre neutro con mancuernas', tramos: [{ s: 3, r: '10-12', t: '2010', rir: [3, 3], rest: 90 }], hace: 'Espalda contra el respaldo y palmas enfrentadas. Empujá hasta estirar los brazos sin chocar las mancuernas.', cuidado: 'Sin arquear la espalda baja.' } } } },
      variantes: {
        lumbar: { lb: 'Cuidado lumbar', objetivo: 'Empuje vertical con la espalda en el respaldo: sin carga sobre la columna de pie.',
          slots: { A: { ej: 'Press de hombros en máquina', hace: 'Espalda contra el respaldo y manijas a la altura de los hombros. Empujá y volvé en 2 segundos.', cuidado: 'La espalda baja no se despega del respaldo.' } } },
        sinmaq: { lb: SM + ' · Mancuernas', equipo: 1, objetivo: 'Empuje vertical pesado con mancuernas y agarre neutro.',
          slots: { A: { ej: 'Press de hombros agarre neutro con mancuernas', hace: 'Espalda contra el respaldo y palmas enfrentadas. Empujá hasta estirar los brazos.', cuidado: 'Sin arquear la espalda baja.' } } }
      } },

    { id: 'HO-LA-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Hombro/Tríceps', modalidad: 'hipertrofia', rest: 75, formato: 'Biset', titulo: 'Biset · Deltoide lateral pesado',
      objetivo: 'Deltoide lateral con tensión en todo el recorrido: la polea carga el inicio y las mancuernas, el final.',
      dosis: '{s} rondas. Subí la polea cuando las {s} lleguen a {rmax} reps por lado con RIR {rir}.',
      slots: {
        A1: { ej: 'Elevaciones laterales en polea baja', s: 4, r: '10-12', lado: 1, t: '2011', rir: [1, 2], pausa: 20, hace: 'De costado a la polea, la manija en la mano de afuera. Subí con el codo apenas flexionado hasta la altura del hombro.', cuidado: 'Sin inclinar el tronco para mover el peso.' },
        A2: { ej: 'Elevaciones laterales con mancuernas', s: 4, r: '12-15', t: '2011', rir: [1, 1], hace: 'De pie y el torso apenas adelante. Subí las mancuernas con los codos un poco más altos que las manos.', cuidado: 'Sin balanceo: si necesitás impulso, bajá el peso.', ultima: 'al llegar al tope, 10 reps parciales en la mitad de arriba.' } },
      niveles: {
        2: { dosis: '{s} rondas con RIR {rir}. Subí la carga cuando las {s} lleguen a {rmax} reps por lado.', slots: { A1: { s: 3, rir: [2, 2] }, A2: { s: 3, rir: [2, 2], ultima: '' } } },
        1: { objetivo: 'Aprender a subir el brazo con el deltoide y no con el trapecio.', dosis: '{s} rondas con {rir} reps guardadas.',
          slots: { A1: { ej: 'Elevaciones laterales en máquina', s: 3, r: '12-15', lado: 0, rir: [3, 3], hace: 'Espalda contra el respaldo y codos en las almohadillas. Subí hasta la altura del hombro.', cuidado: 'Hombros abajo, lejos de las orejas.' }, A2: { s: 3, rir: [3, 3], ultima: '' } } } },
      variantes: {
        sinmaq: { lb: SM + ' · Mancuernas', equipo: 1, objetivo: 'Deltoide lateral con mancuernas: elevación por encima de la cabeza y lateral clásica.',
          slots: { A1: { ej: 'Press Lu con mancuernas', lado: 0, hace: 'De pie y mancuernas livianas. Subí los brazos por los costados hasta arriba de la cabeza, con los pulgares hacia arriba.', cuidado: 'Sin arquear la espalda baja para terminar arriba.' } } }
      } },

    { id: 'HO-PO-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Hombro/Tríceps', modalidad: 'hipertrofia', rest: 60, formato: 'Biset', titulo: 'Biset · Deltoide posterior',
      objetivo: 'Deltoide posterior y espalda alta: hombros más anchos de atrás y mejor postura.',
      dosis: '{s} rondas. Subí la máquina cuando las {s} lleguen a {rmax} reps con RIR {rir}.',
      slots: {
        A1: { ej: 'Contractor de pecho / Pec Deck inverso', s: 3, r: '12-15', t: '2011', rir: [1, 1], pausa: 20, hace: 'Pecho contra el respaldo y brazos estirados a la altura del hombro. Abrí hacia atrás y sostené 1 segundo.', cuidado: 'Sin juntar los omóplatos al final: el trabajo es del hombro de atrás.', ultima: 'al llegar al tope, 10 reps parciales afuera.' },
        A2: { ej: 'Elevaciones Y en banco inclinado', s: 3, r: '10-12', t: '2011', rir: [1, 2], hace: 'Pecho en el banco inclinado y mancuernas livianas. Subí los brazos en Y hasta la altura de las orejas.', cuidado: 'Sin levantar la cabeza: mirá hacia el piso.' } },
      niveles: {
        2: { dosis: '{s} rondas con RIR {rir}. Subí la carga cuando las {s} lleguen a {rmax} reps.', slots: { A1: { rir: [2, 2], ultima: '' }, A2: { rir: [2, 2] } } },
        1: { objetivo: 'Aprender a abrir los brazos con el hombro de atrás y no con la espalda.', dosis: '{s} rondas con {rir} reps guardadas.',
          slots: { A1: { ej: 'Face Pull con cuerda', rir: [3, 3], ultima: '', hace: 'Polea a la altura de la cara. Llevá la cuerda hacia la frente con los codos altos y separá las manos.', cuidado: 'Codos a la altura de los hombros.' }, A2: { rir: [3, 3] } } } },
      variantes: {
        sinmaq: { lb: SM + ' · Mancuernas', equipo: 1, objetivo: 'Deltoide posterior con mancuernas en el banco inclinado.',
          slots: { A1: { ej: 'Elevaciones W con mancuernas', hace: 'Pecho en el banco inclinado. Llevá los codos atrás y abajo formando una W y sostené 1 segundo.', cuidado: 'Sin levantar la cabeza: mirá hacia el piso.' } } }
      } }
  ]);
})();

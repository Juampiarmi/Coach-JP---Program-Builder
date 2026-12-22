/* ============================================================
   BANCO · BLOQUES POR NIVEL (v95, BORRADOR): glúteo, pierna/cuádriceps, isquios y cadena posterior, abdomen/core
   ------------------------------------------------------------
   Criterio: recomposición e hipertrofia seria. Cada bloque tiene un rol biomecánico (posición larga o corta del músculo, plano, articulación)
   y una regla de sobrecarga escrita en «POR QUÉ ESTA CANTIDAD DE SERIES». Nada de bloques livianos de relleno.
   · Mismo motor que v94 (30-bloques-nivel.js): L3 se escribe entero; L2 y L1 son diferencias; las variantes cambian ejercicios, nunca series.
   · perfil: 'mujer' | 'varon' | 'neutro'. Los textos concuerdan con el perfil (acostada / acostado); en los neutros no hay participios con género.
     Los nombres de los ejercicios son los de la biblioteca (claves de las cargas): en los bloques Mujer y Neutro no se usan los que traen género.
   · Ninguna estación junta dos máquinas o poleas (regla anti-colisión). Todos con piso 1: al ondular, S2 y S3 nunca bajan de RIR 1.
   · Variantes de equipo: «Sin máquinas · <implemento>». zonas: lesiones que cuida la variante (sugerencia y filtro).
   · Dosis: propuesta para revisar por el coach antes de publicar.
   Tokens en dosis: {s} series de la primera estación, {rir} su RIR, {rmax} su tope de reps.
   ============================================================ */
(function(){
  'use strict';
  var N = window.JPBN; if(!N || typeof N.sumar !== 'function' || N.familia('GL-HT-01')) return;
  var SM = 'Sin máquinas';

  N.sumar([
    /* ======================= GLÚTEO ======================= */
    { id: 'GL-HT-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Glúteo', modalidad: 'fuerza', rest: 0, formato: 'Fuerza', titulo: 'Fuerza · Hip thrust',
      objetivo: 'Carga máxima para el glúteo mayor en su posición más corta. Es el ejercicio de glúteo que más peso admite.',
      aprox: '10 y 6 reps subiendo el peso, sin cansarte.',
      dosis: 'El Top Set marca la carga del día. Los back-off suman volumen: subí 5 kg cuando las {s} lleguen a {rmax} reps con RIR {rir}.',
      slots: { A: { ej: 'Hip thrust con barra', tramos: [{ s: 1, r: '6', et: 'Top Set', rir: [1, 1], rest: 180 }, { s: 3, r: '8-10', et: 'Back-off -10%', rir: [2, 2], rest: 120 }],
        hace: 'Espalda alta en el banco y pies bajo las rodillas en el bloqueo. Subí hasta alinear hombros, cadera y rodillas y sostené 1 segundo.', cuidado: 'No arquees la espalda baja para subir más: el final lo da la pelvis, no la columna.' } },
      niveles: {
        2: { objetivo: 'Glúteo mayor con carga fija y la misma técnica en todas las series.', aprox: '10 reps livianas antes de empezar.',
          dosis: 'Carga fija en las {s} series. Subí 5 kg cuando todas lleguen a {rmax} reps con RIR {rir}.', slots: { A: { tramos: [{ s: 4, r: '8-10', rir: [2, 2], rest: 120 }] } } },
        1: { titulo: 'Fuerza · Puente de glúteo con barra', objetivo: 'Aprender a extender la cadera con la pelvis firme antes de cargar el hip thrust.', aprox: '',
          dosis: '{s} series con {rir} reps guardadas: primero el recorrido completo, después el peso.',
          slots: { A: { ej: 'Puente de glúteo con barra', tramos: [{ s: 3, r: '10-12', t: '2011', rir: [3, 3], rest: 90 }], hace: 'Espalda en el piso y barra sobre la cadera. Subí apretando el glúteo y sostené 1 segundo arriba.', cuidado: 'No empujes con la espalda baja: mentón al pecho y costillas abajo.' } } } },
      variantes: {
        lumbar: { lb: 'Cuidado lumbar', objetivo: 'Glúteo mayor con carga alta y la barra guiada: menos control de tronco, menos carga para la espalda baja.',
          slots: { A: { ej: 'Hip thrust en multipower', hace: 'Espalda alta en el banco y la barra guiada sobre la cadera. Subí hasta alinear hombros, cadera y rodillas.', cuidado: 'Costillas abajo durante toda la serie: el final lo da la pelvis.' } } },
        sinmaq: { lb: SM + ' · Mancuerna', equipo: 1, objetivo: 'Glúteo mayor con una mancuerna pesada: la pausa arriba compensa el peso que falta.',
          slots: { A: { ej: 'Hip thrust con mancuerna', hace: 'Mancuerna sobre la cadera, sostenida con las dos manos. Sostené 2 segundos arriba en cada rep.', cuidado: 'No arquees la espalda baja para subir más.' } } }
      } },

    { id: 'GL-BUL-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Glúteo', modalidad: 'hipertrofia', rest: 0, formato: 'Fuerza', titulo: 'Fuerza · Búlgara para glúteo',
      objetivo: 'Glúteo en estiramiento con carga alta y una pierna por vez. El torso inclinado lleva el trabajo de la rodilla a la cadera.',
      dosis: 'Doble progresión: cuando las {s} series lleguen a {rmax} reps por lado con RIR {rir}, subí 2 kg por mano.',
      slots: { A: { ej: 'Sentadilla búlgara con torso inclinado', s: 4, r: '6-10', lado: 1, t: '3010', rir: [1, 2], pausa: 120,
        hace: 'Pie de adelante lejos del banco y torso inclinado. Bajá en 3 segundos hasta sentir el estiramiento del glúteo y subí empujando con el talón.', cuidado: 'No dejes que la rodilla caiga hacia adentro. Empezá siempre por la pierna más débil.',
        ultima: 'en la última serie, 3 reps más con una pausa de 2 segundos abajo.' } },
      niveles: {
        2: { dosis: '{s} series por lado con RIR {rir}. Subí 2 kg por mano cuando todas lleguen a {rmax} reps.', slots: { A: { s: 3, r: '8-10', rir: [2, 2], ultima: '' } } },
        1: { titulo: 'Fuerza · Split squat para glúteo', objetivo: 'Aprender la zancada estática con el torso inclinado antes de elevar el pie de atrás.',
          dosis: '{s} series por lado con {rir} reps guardadas. Cuando salgan las {rmax} reps estables, pasá a la búlgara.',
          slots: { A: { ej: 'Split squat estático', s: 3, r: '8-12', rir: [3, 3], pausa: 90, hace: 'Pasos largos y torso apenas inclinado. Bajá hasta que la rodilla de atrás casi toque el piso.', cuidado: 'No empujes con el pie de atrás: el trabajo es de la pierna de adelante.', ultima: '' } } } },
      variantes: {
        rodilla: { lb: 'Cuidado rodilla', objetivo: 'Glúteo unilateral con carga sin flexión profunda de rodilla.',
          slots: { A: { ej: 'Hip thrust a una pierna', t: '2011', hace: 'Espalda alta en el banco y una pierna arriba. Subí con el talón y sostené 1 segundo.', cuidado: 'La pelvis sube pareja: si se inclina, acortá el recorrido.' } } }
      } },

    { id: 'GL-MM-01', v: 1, piso: 1, fmt: 2, perfil: 'mujer', grupo: 'Glúteo', modalidad: 'hipertrofia', rest: 90, formato: 'Biset', titulo: 'Biset · Glúteo mayor y medio',
      objetivo: 'Extensión de cadera pesada y después abducción cerca del fallo: las dos funciones del glúteo en una ronda.',
      dosis: '{s} rondas. Subí el peso del hip thrust cuando las {s} lleguen a {rmax} reps con RIR {rir}; la banda sube cuando pasen las 20.',
      slots: {
        A1: { ej: 'Hip thrust en multipower', s: 4, r: '8-12', t: '2011', rir: [1, 2], pausa: 30, hace: 'Espalda alta en el banco y pies bajo las rodillas en el bloqueo. Sostené 1 segundo arriba.', cuidado: 'Costillas abajo: el final lo da la pelvis, no la espalda baja.' },
        A2: { ej: 'Abducción de cadera acostada con banda', s: 4, r: '15-20', lado: 1, t: '2011', rir: [1, 1], hace: 'Acostada de costado, cadera apenas adelantada. Subí la pierna con el talón un poco más alto que los dedos.', cuidado: 'No rotes la cadera hacia atrás para subir más.', ultima: 'al terminar, 10 reps parciales arriba sin bajar la pierna.' } },
      niveles: {
        2: { dosis: '{s} rondas con RIR {rir} en el hip thrust. Subí el peso cuando las {s} lleguen a {rmax} reps.', slots: { A1: { s: 3, rir: [2, 2] }, A2: { s: 3, rir: [2, 2], ultima: '' } } },
        1: { objetivo: 'Aprender a extender y abrir la cadera sin compensar con la espalda.', dosis: '{s} rondas con {rir} reps guardadas: el recorrido completo antes que el peso.',
          slots: { A1: { ej: 'Puente de glúteo con barra', s: 3, r: '10-12', rir: [3, 3], hace: 'Espalda en el piso y barra sobre la cadera. Subí apretando el glúteo y sostené 1 segundo.', cuidado: 'Mentón al pecho y costillas abajo.' }, A2: { s: 3, rir: [3, 3], ultima: '' } } } },
      variantes: {
        sinmaq: { lb: SM + ' · Mancuerna y banda', equipo: 1, slots: { A1: { ej: 'Hip thrust con mancuerna', t: '2021', hace: 'Mancuerna sobre la cadera, sostenida con las dos manos. Sostené 2 segundos arriba.', cuidado: 'No arquees la espalda baja para subir más.' } } }
      } },

    { id: 'GL-EA-01', v: 1, piso: 1, fmt: 2, perfil: 'mujer', grupo: 'Glúteo', modalidad: 'hipertrofia', rest: 90, formato: 'Biset', titulo: 'Biset · Glúteo largo y corto',
      objetivo: 'Glúteo cargado en estiramiento con la zancada larga y en acortamiento con la polea: los dos extremos del recorrido.',
      dosis: '{s} rondas. Subí 2 kg por mano en la zancada cuando las {s} lleguen a {rmax} reps por lado con RIR {rir}.',
      slots: {
        A1: { ej: 'Zancada con paso largo para glúteo', s: 3, r: '8-10', lado: 1, t: '3010', rir: [1, 2], pausa: 45, hace: 'Paso largo y torso inclinado. Bajá en 3 segundos hasta sentir el glúteo estirado y subí con el talón de adelante.', cuidado: 'La rodilla de adelante sigue la línea del pie: no la dejes caer hacia adentro.' },
        A2: { ej: 'Patada de glúteo en polea cruzada', s: 3, r: '10-12', lado: 1, t: '2011', rir: [1, 1], hace: 'Tobillera en la polea baja y torso inclinado. Llevá la pierna atrás y un poco afuera, y sostené 1 segundo.', cuidado: 'No arquees la espalda baja al final: el movimiento termina en la cadera.', ultima: '4 reps más con 3 segundos de bajada.' } },
      niveles: {
        2: { dosis: '{s} rondas con RIR {rir}. Subí la carga cuando las {s} lleguen a {rmax} reps por lado.', slots: { A1: { rir: [2, 2] }, A2: { rir: [2, 2], ultima: '' } } },
        1: { objetivo: 'Aprender a cargar el glúteo en la zancada y a terminar la extensión sin arquear la espalda.', dosis: '{s} rondas con {rir} reps guardadas.',
          slots: { A1: { ej: 'Split squat estático', r: '8-12', rir: [3, 3], hace: 'Pasos largos y torso apenas inclinado. Bajá hasta que la rodilla de atrás casi toque el piso.', cuidado: 'No empujes con el pie de atrás.' }, A2: { ej: 'Patada de glúteo con banda', r: '12-15', rir: [3, 3], hace: 'Apoyada en cuatro, banda en los pies. Llevá la pierna atrás hasta alinearla con el tronco.', cuidado: 'No arquees la espalda baja.', ultima: '' } } } },
      variantes: {
        rodilla: { lb: 'Cuidado rodilla', objetivo: 'Glúteo en los dos extremos del recorrido sin flexión profunda de rodilla.',
          slots: { A1: { ej: 'Hip thrust a una pierna', t: '2011', hace: 'Espalda alta en el banco y una pierna arriba. Subí con el talón y sostené 1 segundo.', cuidado: 'La pelvis sube pareja.' } } },
        sinmaq: { lb: SM + ' · Mancuernas', equipo: 1, slots: { A2: { ej: 'Patada de glúteo en cuadrupedia con mancuerna', hace: 'Apoyada en cuatro, mancuerna detrás de la rodilla. Subí el talón al techo y sostené 1 segundo.', cuidado: 'No arquees la espalda baja.' } } }
      } },

    { id: 'GL-UNI-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Glúteo', modalidad: 'hipertrofia', rest: 90, formato: 'Biset', titulo: 'Biset · Glúteo a una pierna',
      objetivo: 'Una pierna por vez para cargar fuerte el glúteo y corregir la diferencia entre lados.',
      dosis: '{s} rondas por lado, empezando por la pierna débil. Subí la carga cuando las {s} lleguen a {rmax} reps con RIR {rir}.',
      slots: {
        A1: { ej: 'Hip thrust a una pierna', s: 3, r: '8-12', lado: 1, t: '2011', rir: [1, 2], pausa: 30, hace: 'Espalda alta en el banco y una pierna arriba. Subí con el talón y sostené 1 segundo.', cuidado: 'La pelvis sube pareja: si se inclina, bajá la carga.' },
        A2: { ej: 'Step up al cajón', s: 3, r: '8-10', lado: 1, t: '2010', rir: [1, 2], hace: 'Cajón a la altura de la rodilla y torso un poco inclinado. Subí con la pierna de arriba, sin impulsarte con la de abajo.', cuidado: 'Bajá en control: no te dejes caer.' } },
      niveles: {
        2: { dosis: '{s} rondas por lado con RIR {rir}.', slots: { A1: { rir: [2, 2] }, A2: { rir: [2, 2] } } },
        1: { objetivo: 'Estabilidad de cadera a una pierna antes de sumar carga.', dosis: '{s} rondas con {rir} reps guardadas.',
          slots: { A1: { ej: 'Puente de glúteo a una pierna', r: '10-12', rir: [3, 3], hace: 'Espalda en el piso y una pierna estirada. Subí con el talón de apoyo y sostené 1 segundo.', cuidado: 'La pelvis no se inclina.' }, A2: { r: '8-10', rir: [3, 3], hace: 'Cajón bajo. Subí con la pierna de arriba, sin impulsarte con la de abajo.' } } } },
      variantes: {
        rodilla: { lb: 'Cuidado rodilla', objetivo: 'Glúteo a una pierna sin carga sobre la rodilla.',
          slots: { A2: { ej: 'Extensión de cadera en polea de pie', t: '2011', hace: 'Tobillera en la polea baja y manos en el soporte. Llevá la pierna atrás sin mover la pelvis.', cuidado: 'No arquees la espalda baja al final.' } } }
      } },

    { id: 'GL-MED-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Glúteo', modalidad: 'hipertrofia', rest: 90, formato: 'Biset', titulo: 'Biset · Glúteo medio con carga',
      objetivo: 'Glúteo medio con carga real: abducción pesada y después la zancada lateral, que lo trabaja en el plano de lado.',
      dosis: '{s} rondas. Subí la abductora cuando las {s} lleguen a {rmax} reps con RIR {rir}.',
      slots: {
        A1: { ej: 'Abducción de cadera en máquina', s: 3, r: '10-15', t: '2011', rir: [1, 1], pausa: 30, hace: 'Torso inclinado hacia adelante para cargar la parte alta del glúteo. Abrí y sostené 1 segundo.', cuidado: 'No te impulses con la espalda: el recorrido lo hace la cadera.', ultima: 'al terminar, 10 reps parciales en el tramo más abierto.' },
        A2: { ej: 'Zancada lateral', s: 3, r: '8-10', lado: 1, t: '3010', rir: [2, 2], hace: 'Paso amplio de costado y la cadera atrás. Bajá sobre la pierna que se mueve, con la otra estirada.', cuidado: 'Rodilla en la línea del pie y talón apoyado.' } },
      niveles: {
        2: { dosis: '{s} rondas con RIR {rir} en la abductora.', slots: { A1: { rir: [2, 2], ultima: '' } } },
        1: { objetivo: 'Glúteo medio con recorrido completo y sin compensar con el tronco.', dosis: '{s} rondas con {rir} reps guardadas.', slots: { A1: { s: 2, rir: [3, 3], ultima: '' }, A2: { s: 2, r: '8', rir: [3, 3] } } } },
      variantes: {
        cadera: { lb: 'Cuidado cadera', objetivo: 'Glúteo medio sin carga en el rango profundo de la cadera.',
          slots: { A2: { ej: 'Abducción caminando con banda', r: '12-15', t: '', hace: 'Banda sobre las rodillas y semiflexión. Pasos cortos de costado sin juntar los pies.', cuidado: 'No te balancees de lado a lado.' } } },
        sinmaq: { lb: SM + ' · Banda y mancuernas', equipo: 1, slots: { A1: { ej: 'Abducción de cadera acostada con banda', r: '15-20', lado: 1, hace: 'De costado, cadera apenas adelantada. Subí la pierna con el talón un poco más alto que los dedos.', cuidado: 'No rotes la cadera hacia atrás para subir más.' } } }
      } },

    /* =================== PIERNA / CUÁDRICEPS =================== */
    { id: 'PQ-SQ-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Pierna/Cuádriceps', modalidad: 'fuerza', rest: 0, formato: 'Fuerza', titulo: 'Fuerza · Sentadilla',
      objetivo: 'El básico de pierna con más carga: una serie pesada bien hecha y después volumen para el cuádriceps.',
      aprox: '8, 5 y 3 reps subiendo el peso, sin cansarte.',
      dosis: 'El Top Set marca la carga del día. Los back-off suman volumen: subí 2,5 kg cuando las {s} salgan con RIR {rir} o más.',
      slots: { A: { ej: 'Sentadilla con barra', tramos: [{ s: 1, r: '5', et: 'Top Set', rir: [1, 1], rest: 180 }, { s: 3, r: '6-8', et: 'Back-off -10%', rir: [2, 3], rest: 150 }],
        hace: 'Barra sobre los trapecios, pecho alto. Bajá hasta romper el paralelo y subí empujando el piso con todo el pie.', cuidado: 'Si la cadera sube antes que el pecho, bajá la carga.' } },
      niveles: {
        2: { objetivo: 'Sentadilla con carga fija y la misma profundidad en todas las series.', aprox: '8 y 5 reps subiendo el peso.',
          dosis: 'Carga fija. Subí 2,5 kg cuando las {s} lleguen a {rmax} reps con RIR {rir}.', slots: { A: { tramos: [{ s: 4, r: '6-8', rir: [2, 2], rest: 150 }] } } },
        1: { titulo: 'Fuerza · Sentadilla goblet', objetivo: 'Aprender la profundidad y la postura de la sentadilla antes de cargar la barra.', aprox: '',
          dosis: '{s} series con {rir} reps guardadas. Cuando salgan {rmax} reps con 3 segundos de bajada, pasá a la barra.',
          slots: { A: { ej: 'Sentadilla goblet', tramos: [{ s: 3, r: '10-12', t: '3010', rir: [3, 3], rest: 90 }], hace: 'Mancuerna pegada al pecho y codos adentro. Bajá en 3 segundos entre las rodillas.', cuidado: 'Talones apoyados y espalda firme.' } } } },
      variantes: {
        lumbar: { lb: 'Cuidado lumbar', objetivo: 'Cuádriceps con carga alta y la espalda apoyada: sin barra sobre la columna.',
          slots: { A: { ej: 'Sentadilla péndulo', hace: 'Espalda apoyada y pies al medio de la plataforma. Bajá profundo y subí sin bloquear las rodillas.', cuidado: 'La espalda baja no se despega del respaldo.' } } },
        rodilla: { lb: 'Cuidado rodilla', objetivo: 'Pierna con carga y la rodilla en un rango que se tolere, con el peso en la cadera.',
          slots: { A: { ej: 'Sentadilla con cinturón', hace: 'Cinturón en la cadera y torso erguido. Bajá hasta donde la rodilla no moleste y subí empujando el piso.', cuidado: 'Si aparece dolor en la rodilla, acortá el recorrido.' } } },
        sinmaq: { lb: SM + ' · Mancuernas', equipo: 1, objetivo: 'Cuádriceps con mancuernas: la bajada lenta suma la tensión que falta de peso.',
          slots: { A: { ej: 'Sentadilla frontal con mancuernas', hace: 'Mancuernas sobre los hombros y codos altos. Bajá en 3 segundos y subí sin pausa.', cuidado: 'Pecho alto y talones apoyados.' } } }
      } },

    { id: 'PQ-HK-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Pierna/Cuádriceps', modalidad: 'hipertrofia', rest: 0, formato: 'Fuerza', titulo: 'Fuerza · Hack squat',
      objetivo: 'Cuádriceps con carga alta y la espalda apoyada: estabilidad para acercarte al fallo con seguridad.',
      aprox: '10 reps livianas antes de empezar.',
      dosis: 'Doble progresión: cuando las {s} lleguen a {rmax} reps con RIR {rir}, subí 10 kg.',
      slots: { A: { ej: 'Hack squat', s: 4, r: '6-10', t: '3010', rir: [1, 2], pausa: 150, hace: 'Espalda apoyada y pies al medio de la plataforma. Bajá en 3 segundos lo más profundo que puedas sin despegar la cadera.', cuidado: 'No bloquees las rodillas arriba: la tensión sigue en el cuádriceps.', ultima: 'en la última serie, al llegar al tope, 2 pausas de 10 segundos y 2 a 3 reps más.' } },
      niveles: {
        2: { dosis: '{s} series con RIR {rir}. Subí 10 kg cuando todas lleguen a {rmax} reps.', slots: { A: { s: 3, r: '8-10', rir: [2, 2], ultima: '' } } },
        1: { titulo: 'Fuerza · Prensa 45°', objetivo: 'Cuádriceps con carga guiada para aprender la profundidad antes de la hack.', aprox: '',
          dosis: '{s} series con {rir} reps guardadas.', slots: { A: { ej: 'Prensa 45°', s: 3, r: '10-12', rir: [3, 3], pausa: 120, hace: 'Pies al medio de la plataforma. Bajá hasta que la cadera empiece a despegarse y subí.', cuidado: 'La espalda baja queda apoyada en todo el recorrido.', ultima: '' } } } },
      variantes: {
        lumbar: { lb: 'Cuidado lumbar', slots: { A: { ej: 'Sentadilla péndulo', hace: 'Espalda apoyada y pies al medio de la plataforma. Bajá profundo y subí sin bloquear las rodillas.', cuidado: 'La espalda baja no se despega del respaldo.' } } },
        sinmaq: { lb: SM + ' · Mancuernas', equipo: 1, objetivo: 'Cuádriceps con mancuernas y bajada lenta para sostener la tensión.',
          slots: { A: { ej: 'Sentadilla frontal con mancuernas', t: '4010', hace: 'Mancuernas sobre los hombros y codos altos. Bajá en 4 segundos y subí sin pausa.', cuidado: 'Pecho alto y talones apoyados.' } } }
      } },

    { id: 'PQ-PS-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Pierna/Cuádriceps', modalidad: 'hipertrofia', rest: 120, formato: 'Biset', titulo: 'Biset · Prensa y split squat',
      objetivo: 'Volumen de cuádriceps con carga estable en la prensa y después trabajo a una pierna para emparejar lados.',
      dosis: '{s} rondas. Subí la prensa cuando las {s} lleguen a {rmax} reps con RIR {rir}.',
      slots: {
        A1: { ej: 'Prensa 45°', s: 4, r: '10-12', t: '3010', rir: [1, 2], pausa: 45, hace: 'Pies al medio de la plataforma. Bajá en 3 segundos hasta que la cadera empiece a despegarse.', cuidado: 'No bloquees las rodillas arriba.' },
        A2: { ej: 'Split squat estático', s: 4, r: '8-10', lado: 1, t: '2010', rir: [2, 2], hace: 'Pasos largos y torso erguido. Bajá hasta que la rodilla de atrás casi toque el piso.', cuidado: 'No empujes con el pie de atrás.' } },
      niveles: {
        2: { slots: { A1: { s: 3, rir: [2, 2] }, A2: { s: 3 } } },
        1: { objetivo: 'Cuádriceps con carga guiada y una sentadilla simple para aprender la postura.', dosis: '{s} rondas con {rir} reps guardadas.',
          slots: { A1: { s: 3, rir: [3, 3] }, A2: { ej: 'Sentadilla goblet', s: 3, r: '10-12', lado: 0, rir: [3, 3], hace: 'Mancuerna pegada al pecho y codos adentro. Bajá entre las rodillas.', cuidado: 'Talones apoyados y espalda firme.' } } } },
      variantes: {
        lumbar: { lb: 'Cuidado lumbar', slots: { A1: { ej: 'Sentadilla con cinturón', hace: 'Cinturón en la cadera y torso erguido. Bajá profundo y subí empujando el piso.', cuidado: 'Si aparece molestia en la espalda, bajá la carga.' } } },
        sinmaq: { lb: SM + ' · Mancuernas', equipo: 1, slots: { A1: { ej: 'Sentadilla goblet', r: '12-15', hace: 'Mancuerna pegada al pecho y codos adentro. Bajá en 3 segundos entre las rodillas.', cuidado: 'Talones apoyados y espalda firme.' } } }
      } },

    { id: 'PQ-CU-01', v: 1, piso: 1, fmt: 2, perfil: 'varon', grupo: 'Pierna/Cuádriceps', modalidad: 'hipertrofia', rest: 90, formato: 'Biset', titulo: 'Biset · Cuádriceps aislado',
      objetivo: 'Recto femoral en sus dos extremos: acortado en la extensión y estirado en la sentadilla sissy.',
      dosis: '{s} rondas. Subí la extensión cuando las {s} lleguen a {rmax} reps con RIR {rir}.',
      slots: {
        A1: { ej: 'Extensión de cuádriceps', s: 3, r: '10-15', t: '2011', rir: [1, 1], pausa: 30, hace: 'Espalda contra el respaldo y agarrado del asiento. Extendé del todo y sostené 1 segundo.', cuidado: 'No te despegues del asiento para subir el peso.', ultima: 'al llegar al tope, 10 segundos de pausa y 3 a 4 reps más.' },
        A2: { ej: 'Sentadilla sissy', s: 3, r: '8-12', t: '3010', rir: [2, 2], hace: 'Agarrado de un soporte. Llevá las rodillas adelante y el torso atrás en línea con los muslos.', cuidado: 'Hasta donde la rodilla lo tolere: el rango crece semana a semana.' } },
      niveles: {
        2: { slots: { A1: { rir: [2, 2], ultima: '' } } },
        1: { objetivo: 'Cuádriceps aislado con un recorrido controlado.', dosis: '{s} rondas con {rir} reps guardadas.',
          slots: { A1: { rir: [3, 3], ultima: '' }, A2: { ej: 'Step down controlado', r: '8-10', lado: 1, rir: [3, 3], hace: 'Parado sobre un escalón bajo. Bajá el talón de la otra pierna en 3 segundos, sin cargar peso abajo.', cuidado: 'La rodilla sigue la línea del pie.' } } } },
      variantes: {
        rodilla: { lb: 'Cuidado rodilla', objetivo: 'Cuádriceps con carga en un rango que la rodilla tolere.',
          slots: { A1: { ej: 'Extensión de cuádriceps a una pierna', lado: 1, hace: 'Espalda contra el respaldo. Extendé en un rango sin dolor y sostené 1 segundo.', cuidado: 'Si molesta la rodilla, acortá el recorrido.' }, A2: { ej: 'Step down controlado', r: '8-10', lado: 1, hace: 'Parado sobre un escalón bajo. Bajá el talón de la otra pierna en 3 segundos.', cuidado: 'La rodilla sigue la línea del pie.' } } }
      } },

    { id: 'PQ-UNI-01', v: 1, piso: 1, fmt: 2, perfil: 'mujer', grupo: 'Pierna/Cuádriceps', modalidad: 'hipertrofia', rest: 90, formato: 'Biset', titulo: 'Biset · Cuádriceps a una pierna',
      objetivo: 'Búlgara con el torso erguido para cargar el cuádriceps y después aislarlo a una pierna para emparejar lados.',
      dosis: '{s} rondas por lado. Subí 2 kg por mano en la búlgara cuando las {s} lleguen a {rmax} reps con RIR {rir}.',
      slots: {
        A1: { ej: 'Bulgarian split squat', s: 3, r: '8-10', lado: 1, t: '3010', rir: [1, 2], pausa: 45, hace: 'Torso erguido y pie de adelante cerca del banco. Bajá en 3 segundos y subí empujando con todo el pie.', cuidado: 'La rodilla de adelante sigue la línea del pie. Empezá por la pierna débil.' },
        A2: { ej: 'Extensión de cuádriceps a una pierna', s: 3, r: '10-12', lado: 1, t: '2011', rir: [1, 1], hace: 'Espalda contra el respaldo y agarrada del asiento. Extendé del todo y sostené 1 segundo.', cuidado: 'Misma carga para las dos piernas: la débil marca el peso.' } },
      niveles: {
        2: { slots: { A1: { rir: [2, 2] }, A2: { rir: [2, 2] } } },
        1: { objetivo: 'Aprender la zancada estática antes de elevar el pie de atrás.', dosis: '{s} rondas con {rir} reps guardadas.',
          slots: { A1: { ej: 'Split squat estático', r: '8-12', rir: [3, 3], hace: 'Pasos largos y torso erguido. Bajá hasta que la rodilla de atrás casi toque el piso.', cuidado: 'No empujes con el pie de atrás.' }, A2: { rir: [3, 3] } } } },
      variantes: {
        rodilla: { lb: 'Cuidado rodilla', objetivo: 'Cuádriceps a una pierna con un rango que la rodilla tolere.', slots: { A1: { ej: 'Step down controlado', hace: 'De pie sobre un escalón bajo. Bajá el talón de la otra pierna en 3 segundos.', cuidado: 'La rodilla sigue la línea del pie.' } } },
        sinmaq: { lb: SM + ' · Mancuernas', equipo: 1, slots: { A2: { ej: 'Step down controlado', r: '10-12', hace: 'De pie sobre un escalón, con mancuernas. Bajá el talón de la otra pierna en 3 segundos.', cuidado: 'La rodilla sigue la línea del pie.' } } }
      } },

    { id: 'PQ-GE-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Pierna/Cuádriceps', modalidad: 'hipertrofia', rest: 60, formato: 'Biset', titulo: 'Biset · Gemelo pesado',
      objetivo: 'Gemelo con carga alta en la máquina y después a una pierna con pausa en el estiramiento: la posición larga es la que lo hace crecer.',
      dosis: '{s} rondas. Subí la máquina cuando las {s} lleguen a {rmax} reps con la pausa abajo y RIR {rir}.',
      slots: {
        A1: { ej: 'Elevación de gemelos de pie', s: 4, r: '6-10', t: '2211', rir: [1, 1], pausa: 20, hace: 'Bajá el talón todo lo que puedas y sostené 2 segundos estirado. Subí a la punta y sostené 1 segundo.', cuidado: 'Sin rebote abajo: la pausa saca el impulso.' },
        A2: { ej: 'Elevación de talones a una pierna', s: 4, r: '10-15', lado: 1, t: '2211', rir: [1, 2], hace: 'Punta del pie sobre un escalón y mancuerna en la mano del mismo lado. Bajá y sostené 2 segundos estirado.', cuidado: 'Recorrido completo: si no llegás arriba, cortá la serie.' } },
      niveles: {
        2: { slots: { A1: { s: 3, r: '8-12', rir: [2, 2] }, A2: { s: 3, rir: [2, 2] } } },
        1: { objetivo: 'Pantorrilla con recorrido completo y pausa abajo.', dosis: '{s} rondas con {rir} reps guardadas.', slots: { A1: { s: 3, r: '10-12', rir: [3, 3] }, A2: { s: 3, r: '8-12', rir: [3, 3] } } } },
      variantes: {
        tobillo: { lb: 'Cuidado tobillo', objetivo: 'Pantorrilla con un rango que el tobillo tolere, sin rebote.', slots: { A1: { ej: 'Elevación de talones en prensa', hace: 'Puntas de los pies en el borde de la plataforma. Bajá el talón hasta donde no moleste y empujá a la punta.', cuidado: 'Si molesta el tobillo, acortá el recorrido de abajo.' } } }
      } },

    /* ================ ISQUIOS Y CADENA POSTERIOR ================ */
    { id: 'IQ-RDL-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Isquios y cadena posterior', modalidad: 'fuerza', rest: 0, formato: 'Fuerza', titulo: 'Fuerza · Peso muerto rumano',
      objetivo: 'Isquios y glúteo cargados en estiramiento: la bisagra de cadera con más carga para crecer.',
      aprox: '8 y 5 reps subiendo el peso, sin cansarte.',
      dosis: 'Doble progresión: cuando las {s} lleguen a {rmax} reps con RIR {rir}, subí 5 kg.',
      slots: { A: { ej: 'Peso muerto rumano', tramos: [{ s: 4, r: '6-8', t: '3010', rir: [1, 2], rest: 150 }], hace: 'Rodillas apenas flexionadas. Llevá la cadera atrás con la barra pegada a las piernas hasta sentir los isquios estirados.', cuidado: 'No redondees la espalda: el recorrido termina donde la mantengas firme.' } },
      niveles: {
        2: { titulo: 'Fuerza · Peso muerto rumano en multipower', dosis: '{s} series con RIR {rir}. Subí 5 kg cuando todas lleguen a {rmax} reps.',
          slots: { A: { ej: 'Peso muerto rumano en multipower', tramos: [{ s: 3, r: '8-10', t: '3010', rir: [2, 2], rest: 120 }], hace: 'Barra guiada pegada a las piernas. Llevá la cadera atrás hasta sentir los isquios estirados.', cuidado: 'No redondees la espalda.' } } },
        1: { titulo: 'Fuerza · Rumano con mancuernas', objetivo: 'Aprender a llevar la cadera atrás con la espalda firme, antes de usar barra.', aprox: '',
          dosis: '{s} series con {rir} reps guardadas. Primero la técnica, después el peso.',
          slots: { A: { ej: 'Peso muerto rumano con mancuernas', tramos: [{ s: 3, r: '8-10', t: '3010', rir: [3, 3], rest: 120 }], hace: 'Rodillas apenas flexionadas. Bajá las mancuernas pegadas a las piernas llevando la cadera atrás.', cuidado: 'No redondees la espalda: bajá solo hasta donde la mantengas firme.' } } } },
      variantes: {
        lumbar: { lb: 'Cuidado lumbar', titulo: 'Fuerza · Pull-through', sinBisagra: true, objetivo: 'Bisagra de cadera con la carga atrás: isquios y glúteo sin compresión sobre la columna.',
          slots: { A: { ej: 'Pull-through con cuerda en polea', hace: 'De espaldas a la polea baja, cuerda entre las piernas. Llevá la cadera atrás y extendé apretando el glúteo.', cuidado: 'La espalda queda firme: el movimiento es de cadera.' } } },
        sinmaq: { lb: SM + ' · Mancuernas', equipo: 1, slots: { A: { ej: 'Peso muerto rumano con mancuernas', hace: 'Rodillas apenas flexionadas. Bajá las mancuernas pegadas a las piernas llevando la cadera atrás.', cuidado: 'No redondees la espalda.' } } }
      } },

    { id: 'IQ-GM-01', v: 1, piso: 1, fmt: 2, perfil: 'varon', grupo: 'Isquios y cadena posterior', modalidad: 'fuerza', rest: 0, formato: 'Fuerza', titulo: 'Fuerza · Good morning',
      objetivo: 'Isquios estirados con la carga lejos de la cadera: mucha tensión con poco peso. Va lejos del peso muerto en la semana.',
      aprox: '10 reps solo con la barra.',
      dosis: '{s} series con RIR {rir}. Subí 2,5 kg cuando las {s} lleguen a {rmax} reps con la misma profundidad.',
      slots: { A: { ej: 'Good morning en multipower', s: 3, r: '8-10', t: '3010', rir: [2, 2], pausa: 120, hace: 'Barra sobre los trapecios y rodillas apenas flexionadas. Llevá la cadera atrás hasta sentir los isquios estirados y volvé.', cuidado: 'Espalda firme todo el recorrido. Si se redondea, bajá la carga.' } },
      niveles: {
        2: { dosis: '{s} series con RIR {rir}: la técnica manda sobre el peso.', slots: { A: { r: '10', rir: [3, 3] } } },
        1: { titulo: 'Fuerza · Rumano con kettlebell', objetivo: 'Aprender la bisagra con la carga adelante antes del good morning.', aprox: '',
          dosis: '{s} series con {rir} reps guardadas.', slots: { A: { ej: 'Peso muerto rumano con kettlebell', r: '10-12', rir: [3, 3], pausa: 90, hace: 'Kettlebell con las dos manos. Llevá la cadera atrás con la pesa pegada a las piernas.', cuidado: 'No redondees la espalda.' } } } },
      variantes: {
        lumbar: { lb: 'Cuidado lumbar', titulo: 'Fuerza · Pull-through', objetivo: 'Bisagra de cadera sin carga sobre la columna.',
          slots: { A: { ej: 'Pull-through con cuerda en polea', r: '12-15', hace: 'De espaldas a la polea baja, cuerda entre las piernas. Llevá la cadera atrás y extendé apretando el glúteo.', cuidado: 'La espalda queda firme: el movimiento es de cadera.' } } }
      } },

    { id: 'IQ-FC-01', v: 1, piso: 1, fmt: 2, perfil: 'varon', grupo: 'Isquios y cadena posterior', modalidad: 'hipertrofia', rest: 90, formato: 'Biset', titulo: 'Biset · Femoral rodilla y cadera',
      objetivo: 'Los isquios en sus dos funciones: flexión de rodilla en la camilla y extensión de cadera en el rumano.',
      dosis: '{s} rondas. Subí el curl cuando las {s} lleguen a {rmax} reps con RIR {rir}.',
      slots: {
        A1: { ej: 'Curl femoral acostado', s: 4, r: '8-12', t: '3011', rir: [1, 1], pausa: 30, hace: 'Acostado boca abajo, cadera pegada a la camilla. Flexioná hasta el tope, sostené 1 segundo y bajá en 3.', cuidado: 'No levantes la cadera para mover más peso.', ultima: 'al llegar al tope, 3 reps más bajando en 5 segundos con ayuda en la subida.' },
        A2: { ej: 'Peso muerto rumano con mancuernas', s: 4, r: '8-10', t: '3010', rir: [2, 2], hace: 'Rodillas apenas flexionadas. Bajá las mancuernas pegadas a las piernas llevando la cadera atrás.', cuidado: 'No redondees la espalda.' } },
      niveles: {
        2: { slots: { A1: { s: 3, rir: [2, 2], ultima: '' }, A2: { s: 3 } } },
        1: { objetivo: 'Isquios con carga guiada y una bisagra liviana para aprender el patrón.', dosis: '{s} rondas con {rir} reps guardadas.', slots: { A1: { s: 3, r: '10-12', rir: [3, 3], ultima: '' }, A2: { s: 3, rir: [3, 3] } } } },
      variantes: {
        lumbar: { lb: 'Cuidado lumbar', objetivo: 'Isquios y glúteo sin bisagra cargada sobre la columna.', slots: { A2: { ej: 'Hip thrust con mancuerna', r: '10-12', t: '2011', hace: 'Espalda alta en el banco y mancuerna sobre la cadera. Sostené 1 segundo arriba.', cuidado: 'No arquees la espalda baja.' } } }
      } },

    { id: 'IQ-SC-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Isquios y cadena posterior', modalidad: 'hipertrofia', rest: 90, formato: 'Biset', titulo: 'Biset · Cadena posterior sin carga en la columna',
      objetivo: 'Isquios y glúteo trabajados fuerte sin compresión sobre la columna: la opción cuando la espalda baja no tolera bisagra con barra.',
      dosis: '{s} rondas. Subí la carga cuando las {s} lleguen a {rmax} reps con RIR {rir}.',
      slots: {
        A1: { ej: 'Pull-through con cuerda en polea', s: 3, r: '10-12', t: '2011', rir: [1, 2], pausa: 30, hace: 'De espaldas a la polea baja, cuerda entre las piernas. Llevá la cadera atrás y extendé apretando el glúteo.', cuidado: 'La espalda queda firme: el movimiento es de cadera.' },
        A2: { ej: 'Curl femoral con pelota suiza', s: 3, r: '8-12', t: '3010', rir: [1, 2], hace: 'Espalda en el piso y talones sobre la pelota. Levantá la cadera y traé la pelota hacia vos.', cuidado: 'La cadera no baja mientras flexionás.' } },
      niveles: {
        2: { slots: { A1: { rir: [2, 2] }, A2: { rir: [2, 2] } } },
        1: { objetivo: 'Extensión de cadera y flexión de rodilla con poca carga para aprender los dos patrones.', dosis: '{s} rondas con {rir} reps guardadas.',
          slots: { A1: { rir: [3, 3] }, A2: { ej: 'Puente de glúteo a una pierna', r: '10-12', lado: 1, rir: [3, 3], hace: 'Espalda en el piso y una pierna estirada. Subí con el talón de apoyo y sostené 1 segundo.', cuidado: 'La pelvis no se inclina.' } } } },
      variantes: {
        sinmaq: { lb: SM + ' · Deslizadores (apto lumbar)', equipo: 1, zonas: ['lumbar'], objetivo: 'Cadena posterior sin máquinas y sin carga sobre la columna: puente a una pierna con pausa y curl con deslizadores.',
          slots: { A1: { ej: 'Puente de glúteo a una pierna', lado: 1, t: '2021', hace: 'Espalda en el piso y una pierna estirada. Subí con el talón de apoyo y sostené 2 segundos arriba.', cuidado: 'La pelvis no se inclina.' },
            A2: { ej: 'Curl femoral con deslizadores', r: '6-10', t: '3010', hace: 'Espalda en el piso y talones sobre los deslizadores. Con la cadera arriba, estirá las piernas en 3 segundos y volvé.', cuidado: 'Si la cadera baja, cortá la serie.' } } }
      } },

    { id: 'IQ-EX-01', v: 1, piso: 1, fmt: 2, perfil: 'varon', grupo: 'Isquios y cadena posterior', modalidad: 'hipertrofia', rest: 120, formato: 'Biset', titulo: 'Biset · Excéntrico de isquios',
      objetivo: 'Excéntrico pesado de isquios con el nórdico y extensión de cadera en la hiperextensión: tensión alta con el músculo largo.',
      dosis: '{s} rondas. El nórdico progresa en recorrido: sumá una rep cuando las {s} salgan controladas hasta abajo.',
      slots: {
        A1: { ej: 'Curl nórdico', s: 3, r: '4-6', t: '5010', rir: [1, 2], pausa: 60, hace: 'Rodillas sobre una colchoneta y tobillos trabados. Bajá en 5 segundos con la cadera estirada y frená con las manos.', cuidado: 'La cadera no se dobla: si se dobla, acortá el recorrido.' },
        A2: { ej: 'Hiperextensiones en banco a 45°', s: 3, r: '10-12', t: '2011', rir: [2, 2], hace: 'Cadera apoyada en el borde del banco. Bajá con la espalda firme y subí apretando el glúteo.', cuidado: 'No pases de la línea del cuerpo arriba.' } },
      niveles: {
        2: { slots: { A1: { ej: 'Curl femoral con deslizadores', r: '6-10', t: '3010', rir: [2, 2], hace: 'Espalda en el piso y talones sobre los deslizadores. Con la cadera arriba, estirá las piernas en 3 segundos y volvé.', cuidado: 'Si la cadera baja, cortá la serie.' } } },
        1: { objetivo: 'Isquios en excéntrico con el peso del cuerpo, antes del nórdico.', dosis: '{s} rondas con {rir} reps guardadas.',
          slots: { A1: { ej: 'Curl femoral con pelota suiza', r: '8-10', t: '3010', rir: [3, 3], hace: 'Espalda en el piso y talones sobre la pelota. Levantá la cadera y traé la pelota hacia vos.', cuidado: 'La cadera no baja mientras flexionás.' }, A2: { rir: [3, 3] } } } },
      variantes: {
        lumbar: { lb: 'Cuidado lumbar', objetivo: 'Excéntrico de isquios sin extensión de tronco cargada.', slots: { A2: { ej: 'Puente de glúteo a una pierna', lado: 1, hace: 'Espalda en el piso y una pierna estirada. Subí con el talón de apoyo y sostené 1 segundo.', cuidado: 'La pelvis no se inclina.' } } },
        rodilla: { lb: 'Cuidado rodilla', objetivo: 'Isquios por la cadera, sin el pico de carga del nórdico en la rodilla.', slots: { A1: { ej: 'Peso muerto rumano con mancuernas', r: '8-10', t: '3010', hace: 'Rodillas apenas flexionadas. Bajá las mancuernas pegadas a las piernas llevando la cadera atrás.', cuidado: 'No redondees la espalda.' } } }
      } },

    { id: 'IQ-UNI-01', v: 1, piso: 1, fmt: 2, perfil: 'mujer', grupo: 'Isquios y cadena posterior', modalidad: 'hipertrofia', rest: 90, formato: 'Biset', titulo: 'Biset · Cadena posterior a una pierna',
      objetivo: 'Rumano a una pierna para cargar isquio y glúteo estirados, y curl en polea para la flexión de rodilla, un lado por vez.',
      dosis: '{s} rondas por lado, empezando por la pierna débil. Subí la carga cuando las {s} lleguen a {rmax} reps con RIR {rir}.',
      slots: {
        A1: { ej: 'Peso muerto rumano a una pierna', s: 3, r: '8-10', lado: 1, t: '3010', rir: [1, 2], pausa: 45, hace: 'Mancuerna en la mano contraria a la pierna de apoyo. Llevá la cadera atrás con la pierna libre en línea con el tronco.', cuidado: 'La cadera queda paralela al piso: no abras hacia el costado.' },
        A2: { ej: 'Curl femoral de pie en polea', s: 3, r: '10-12', lado: 1, t: '2011', rir: [1, 1], hace: 'Tobillera en la polea baja y rodilla de apoyo apenas flexionada. Llevá el talón al glúteo y sostené 1 segundo.', cuidado: 'La rodilla que trabaja no se mueve hacia adelante.' } },
      niveles: {
        2: { slots: { A1: { rir: [2, 2] }, A2: { rir: [2, 2] } } },
        1: { objetivo: 'Equilibrio y bisagra a una pierna con apoyo, antes de cargar.', dosis: '{s} rondas con {rir} reps guardadas.', slots: { A1: { r: '8', rir: [3, 3], mas: 'Apoyá una mano en un banco al costado.' }, A2: { rir: [3, 3] } } } },
      variantes: {
        lumbar: { lb: 'Cuidado lumbar', objetivo: 'Cadena posterior a una pierna sin bisagra cargada.', slots: { A1: { ej: 'Hip thrust a una pierna', t: '2011', hace: 'Espalda alta en el banco y una pierna arriba. Subí con el talón y sostené 1 segundo.', cuidado: 'La pelvis sube pareja.' } } },
        sinmaq: { lb: SM + ' · Mancuerna y deslizadores', equipo: 1, slots: { A2: { ej: 'Curl femoral con deslizadores', lado: 0, r: '6-10', t: '3010', hace: 'Espalda en el piso y talones sobre los deslizadores. Con la cadera arriba, estirá las piernas en 3 segundos y volvé.', cuidado: 'Si la cadera baja, cortá la serie.' } } }
      } },

    /* ====================== ABDOMEN / CORE ====================== */
    { id: 'CO-AE-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Abdomen/Core', modalidad: 'hipertrofia', rest: 60, formato: 'Biset', titulo: 'Biset · Anti-extensión',
      objetivo: 'El recto abdominal frenando la extensión con palanca larga: la rueda es la carga, el dead bug el control.',
      dosis: '{s} rondas. La rueda progresa en recorrido: sumá distancia cuando las {s} salgan con RIR {rir} y la espalda firme.',
      slots: {
        A1: { ej: 'Rueda abdominal', s: 3, r: '6-10', t: '3010', rir: [1, 2], pausa: 30, hace: 'Pelvis en retroversión y brazos estirados. Rodá adelante hasta donde no se hunda la cadera y volvé con el abdomen.', cuidado: 'Si se arquea la espalda baja, cortá el recorrido.' },
        A2: { ej: 'Dead bug', s: 3, r: '8-10', lado: 1, t: '3010', rir: [2, 2], hace: 'Espalda baja pegada al piso. Estirá brazo y pierna contrarios en 3 segundos sin despegarla.', cuidado: 'Exhalá al estirar: si la espalda se despega, acortá el movimiento.' } },
      niveles: {
        2: { slots: { A1: { ej: 'Rueda abdominal de rodillas', r: '8-12', rir: [2, 2] }, A2: { r: '6-8' } } },
        1: { objetivo: 'Aprender a sostener la pelvis firme antes de alargar la palanca.', dosis: '{s} rondas. Sumá 10 segundos a la plancha cuando las {s} salgan con la cadera firme; después, la rueda de rodillas.',
          slots: { A1: { ej: 'Plancha frontal', r: '30-40 s', t: '', rir: null, hace: 'Antebrazos bajo los hombros y glúteo apretado. Empujá el piso y sostené.', cuidado: 'La cadera no se hunde ni sube.' }, A2: { r: '6-8', rir: [3, 3] } } } },
      variantes: {
        /* v103: la rueda (anti-extensión) junto al crunch en polea (flexión con carga): el método C2 / HC2 del Bodybuilding */
        crunch: { lb: 'Con crunch en polea', zonas: [], todos: true, objetivo: 'Anti-extensión con la rueda y flexión con carga en la polea: la línea media firme y el recto abdominal con una carga que se sube.',
          dosis: '{s} rondas. La rueda progresa en recorrido y el crunch en placas: subí cuando las {s} rondas salgan limpias y con la espalda firme.',
          slots: { A2: { ej: 'Crunch en polea alta', r: '10-12', lado: 0, t: '2011', rir: [1, 1], hace: 'De rodillas, cuerda junto a la cabeza. Enrollá el tronco llevando las costillas a la pelvis y sostené 1 segundo.', cuidado: 'La cadera no se mueve: no tires con los brazos.' } } },
        lumbar: { lb: 'Cuidado lumbar', objetivo: 'Anti-extensión con palanca corta y la espalda protegida.', dosis: '{s} rondas. La plancha progresa en tiempo: sumá 10 segundos cuando las {s} salgan con la cadera firme.', slots: { A1: { ej: 'Plancha frontal', r: '30-45 s', t: '', rir: null, hace: 'Antebrazos bajo los hombros y glúteo apretado. Empujá el piso y sostené.', cuidado: 'La cadera no se hunde.' } } },
        hombro: { lb: 'Cuidado hombro', objetivo: 'Anti-extensión sin carga sobre el hombro.', dosis: '{s} rondas. La plancha progresa en tiempo: sumá 10 segundos cuando las {s} salgan con la cadera firme.', slots: { A1: { ej: 'Plancha frontal', r: '30-45 s', t: '', rir: null, hace: 'Antebrazos bajo los hombros y glúteo apretado. Empujá el piso y sostené.', cuidado: 'Si molesta el hombro, apoyá las rodillas.' } } }
      } },

    { id: 'CO-AR-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Abdomen/Core', modalidad: 'hipertrofia', rest: 60, formato: 'Biset', titulo: 'Biset · Anti-rotación',
      objetivo: 'Oblicuos y transverso frenando la rotación con carga: estabilidad que se traslada a los básicos pesados.',
      dosis: '{s} rondas. Subí la polea cuando las {s} salgan con la pausa completa y RIR {rir}.',
      slots: {
        A1: { ej: 'Pallof press', s: 3, r: '10-12', lado: 1, t: '1021', rir: [1, 2], pausa: 20, hace: 'De costado a la polea, a la altura del pecho. Extendé los brazos, sostené 2 segundos y volvé sin girar.', cuidado: 'Cadera y hombros quedan de frente todo el tiempo.' },
        A2: { ej: 'Plancha con toque de hombro', s: 3, r: '16-20', t: '', rir: [2, 2], hace: 'Manos bajo los hombros y pies separados. Tocá el hombro contrario sin que la cadera se mueva.', cuidado: 'Si la cadera se balancea, separá más los pies.' } },
      niveles: {
        2: { slots: { A1: { rir: [2, 2] } } },
        1: { objetivo: 'Aprender a frenar la rotación con poca carga.', dosis: '{s} rondas con {rir} reps guardadas.', slots: { A1: { ej: 'Pallof press de rodillas', r: '8-10', rir: [3, 3], hace: 'De rodillas, de costado a la polea. Extendé los brazos y volvé sin girar.', cuidado: 'Glúteo apretado y tronco quieto.' }, A2: { r: '12-16', rir: [3, 3] } } } },
      variantes: {
        /* v102: el Pallof (anti-rotación en la polea) sigue en A1 y el transporte de maleta (anti-inclinación) reemplaza a la plancha con toque de hombro. La maleta es una mancuerna
           que se lleva 10 m y se vuelve por el pasillo al lado de la torre: no necesita pista (jpEstacion la cuenta como mancuernas) */
        maleta: { lb: 'Con transporte de maleta', zonas: [], todos: true, objetivo: 'Anti-rotación en la polea y anti-inclinación caminando con carga: dos frenos del tronco con un peso que se sube.',
          dosis: '{s} rondas. Subí la polea cuando las {s} salgan con la pausa completa y la maleta 2 kg cuando las vueltas salgan sin inclinarte.',
          slots: { A2: { ej: 'Transporte de maleta', r: '20 m', lado: 1, t: '', rir: null, hace: 'Una mancuerna pesada a un costado y la otra mano libre. Caminá erguido 20 m sin inclinarte hacia la carga y cambiá de lado.', cuidado: 'Hombros parejos: si el tronco se inclina, bajá el peso.' } } },
        hombro: { lb: 'Cuidado hombro', objetivo: 'Anti-rotación sin apoyo sobre las manos.', slots: { A2: { ej: 'Bird dog', r: '8-10', lado: 1, t: '2020', hace: 'En cuatro apoyos. Estirá brazo y pierna contrarios, sostené 2 segundos y volvé.', cuidado: 'La espalda no se arquea ni gira.' } } },
        sinmaq: { lb: SM + ' · Peso corporal', equipo: 1, slots: { A1: { ej: 'Plancha lateral con elevación de cadera', r: '8-12', lado: 1, t: '2011', hace: 'Apoyo en el antebrazo y pies apilados. Bajá la cadera cerca del piso y subila hasta alinear el cuerpo.', cuidado: 'El hombro de apoyo queda bajo el codo.' } } }
      } },

    { id: 'CO-FX-01', v: 1, piso: 1, fmt: 2, perfil: 'varon', grupo: 'Abdomen/Core', modalidad: 'hipertrofia', rest: 60, formato: 'Biset', titulo: 'Biset · Recto abdominal con carga',
      objetivo: 'Flexión de tronco con carga progresiva y elevación de piernas colgado: el recto abdominal se entrena como cualquier músculo.',
      dosis: '{s} rondas. Subí la polea cuando las {s} lleguen a {rmax} reps con RIR {rir}.',
      slots: {
        A1: { ej: 'Crunch en polea alta', s: 3, r: '10-15', t: '2011', rir: [1, 1], pausa: 20, hace: 'De rodillas, cuerda junto a la cabeza. Enrollá el tronco llevando las costillas a la pelvis y sostené 1 segundo.', cuidado: 'La cadera no se mueve: no tires con los brazos.' },
        A2: { ej: 'Elevación de piernas colgado', s: 3, r: '8-12', t: '2010', rir: [1, 2], hace: 'Colgado de la barra, sin balanceo. Subí las piernas enrollando la pelvis hacia arriba.', cuidado: 'Si hay balanceo, frená abajo antes de la siguiente.' } },
      niveles: {
        2: { slots: { A2: { ej: 'Elevación de piernas en banco', r: '10-15', rir: [2, 2], hace: 'Acostado en el banco, agarrado detrás de la cabeza. Subí las piernas y despegá la cadera al final.', cuidado: 'La espalda baja queda pegada al banco al bajar.' } } },
        1: { objetivo: 'Flexión de tronco con carga guiada antes de la polea y la barra.', dosis: '{s} rondas con {rir} reps guardadas.',
          slots: { A1: { ej: 'Crunch en máquina', rir: [3, 3], hace: 'Agarrado de las manijas. Enrollá el tronco llevando las costillas a la pelvis.', cuidado: 'No tires con los brazos.' }, A2: { ej: 'Crunch inverso', r: '10-12', rir: [3, 3], hace: 'Acostado boca arriba. Llevá las rodillas al pecho y despegá la cadera del piso.', cuidado: 'Sin impulso: bajá en 2 segundos.' } } } },
      variantes: {
        lumbar: { lb: 'Cuidado lumbar', objetivo: 'Recto abdominal con carga guiada en la máquina, sin colgarse de la barra.', slots: { A1: { ej: 'Crunch en máquina', hace: 'Agarrado de las manijas. Enrollá el tronco llevando las costillas a la pelvis.', cuidado: 'No tires con los brazos.' }, A2: { ej: 'Crunch inverso', r: '10-12', hace: 'Acostado boca arriba. Llevá las rodillas al pecho y despegá la cadera del piso.', cuidado: 'Sin impulso: bajá en 2 segundos.' } } },
        hombro: { lb: 'Cuidado hombro', objetivo: 'Recto abdominal sin colgarse de la barra.', slots: { A2: { ej: 'Crunch inverso', r: '10-12', hace: 'Acostado boca arriba. Llevá las rodillas al pecho y despegá la cadera del piso.', cuidado: 'Sin impulso: bajá en 2 segundos.' } } }
      } },

    { id: 'CO-OB-01', v: 1, piso: 1, fmt: 2, perfil: 'mujer', grupo: 'Abdomen/Core', modalidad: 'hipertrofia', rest: 60, formato: 'Biset', titulo: 'Biset · Oblicuos con carga',
      objetivo: 'Rotación con carga en la polea y flexión lateral en la plancha: oblicuos firmes para una cintura marcada.',
      dosis: '{s} rondas por lado. Subí la polea cuando las {s} lleguen a {rmax} reps con RIR {rir}.',
      slots: {
        A1: { ej: 'Leñador en polea baja a alta', s: 3, r: '10-12', lado: 1, t: '2011', rir: [1, 2], pausa: 20, hace: 'De costado a la polea baja. Llevá la manija en diagonal hacia arriba girando desde el tronco, con los brazos estirados.', cuidado: 'Los pies quedan firmes: el giro sale del tronco, no de los brazos.' },
        A2: { ej: 'Plancha lateral con elevación de cadera', s: 3, r: '8-12', lado: 1, t: '2011', rir: [2, 2], hace: 'Apoyada en el antebrazo y pies apilados. Bajá la cadera cerca del piso y subila hasta alinear el cuerpo.', cuidado: 'El hombro de apoyo queda bajo el codo.' } },
      niveles: {
        2: { slots: { A1: { rir: [2, 2] } } },
        1: { objetivo: 'Oblicuos con poca carga y control del giro.', dosis: '{s} rondas con {rir} reps guardadas.', slots: { A1: { r: '8-10', rir: [3, 3] }, A2: { ej: 'Plancha lateral', r: '20-30 s', t: '', rir: null, hace: 'Apoyada en el antebrazo y rodillas o pies apilados. Cadera alta y cuerpo en línea.', cuidado: 'La cadera no cae.' } } } },
      variantes: {
        hombro: { lb: 'Cuidado hombro', objetivo: 'Oblicuos sin apoyo sobre el hombro.', slots: { A2: { ej: 'Dead bug', r: '8-10', t: '3010', hace: 'Espalda baja pegada al piso. Estirá brazo y pierna contrarios en 3 segundos.', cuidado: 'Si la espalda se despega, acortá el movimiento.' } } },
        sinmaq: { lb: SM + ' · Mancuerna', equipo: 1, slots: { A1: { ej: 'Russian twist', r: '12-16', lado: 0, t: '2010', hace: 'Sentada con el torso inclinado atrás y la mancuerna en las manos. Girá desde el tronco de un lado al otro.', cuidado: 'Espalda firme: si se redondea, apoyá los pies.' } } }
      } },

    { id: 'CO-TR-01', v: 1, piso: 1, fmt: 2, perfil: 'neutro', grupo: 'Abdomen/Core', modalidad: 'fuerza', rest: 90, formato: 'Biset', titulo: 'Biset · Transporte pesado',
      objetivo: 'Core y agarre con cargas pesadas: la maleta frena la inclinación lateral y el farmer suma kilos totales.',
      dosis: '{s} rondas. Progresá en kilos, no en metros: subí la carga cuando las {s} salgan sin inclinarte.',
      slots: {
        A1: { ej: 'Transporte de maleta', s: 3, r: '20 m', lado: 1, t: '', rir: null, pausa: 30, hace: 'Una mancuerna pesada a un costado. Caminá erguido sin inclinarte hacia la carga.', cuidado: 'Hombros parejos: si se inclina el tronco, bajá el peso.' },
        A2: { ej: 'Farmers Carry', s: 3, r: '30 m', t: '', rir: null, hace: 'Una mancuerna pesada en cada mano. Pasos cortos y rápidos, tronco erguido.', cuidado: 'Soltá antes de perder la postura.' } },
      niveles: {
        2: { slots: { A1: { r: '15 m' }, A2: { r: '25 m' } } },
        1: { objetivo: 'Postura firme caminando con carga moderada.', dosis: '{s} rondas con carga moderada: primero la postura.', slots: { A1: { r: '10 m' }, A2: { r: '20 m' } } } },
      variantes: {
        muneca: { lb: 'Cuidado muñeca', zonas: ['muñeca'], objetivo: 'Transporte sin carga sobre la muñeca.', slots: { A2: { ej: 'Transporte de bolsa en abrazo', hace: 'Bolsa abrazada contra el pecho. Caminá erguido sin inclinarte atrás.', cuidado: 'Espalda firme: no te apoyes en la bolsa.' } } }
      } },

    { id: 'CO-RA-01', v: 1, piso: 1, fmt: 2, perfil: 'mujer', grupo: 'Abdomen/Core', modalidad: 'hipertrofia', rest: 60, formato: 'Biset', titulo: 'Biset · Recto abdominal con polea',
      objetivo: 'Flexión de tronco con carga en la polea y retroversión de pelvis en paralelas: el recto abdominal entero, con una carga que se puede subir.',
      dosis: '{s} rondas. Subí la polea cuando las {s} lleguen a {rmax} reps con RIR {rir}; en paralelas, sumá una pausa de 2 segundos arriba.',
      slots: {
        A1: { ej: 'Crunch en polea alta', s: 3, r: '10-15', t: '2011', rir: [1, 1], pausa: 20, hace: 'De rodillas, cuerda junto a la cabeza. Enrollá el tronco llevando las costillas a la pelvis y sostené 1 segundo.', cuidado: 'La cadera no se mueve: no tires con los brazos.' },
        A2: { ej: 'Elevación de rodillas en paralelas', s: 3, r: '10-15', t: '2010', rir: [1, 2], hace: 'Apoyada en los antebrazos y espalda contra el respaldo. Subí las rodillas y enrollá la pelvis al final.', cuidado: 'Sin balanceo: bajá en control.' } },
      niveles: {
        2: { slots: { A1: { rir: [2, 2] }, A2: { ej: 'Crunch inverso', r: '10-15', t: '2011', rir: [2, 2], hace: 'Acostada boca arriba, manos al costado. Llevá las rodillas al pecho y despegá la cadera del piso.', cuidado: 'Sin impulso: bajá en 2 segundos.' } } },
        1: { objetivo: 'Flexión de tronco con carga guiada antes de la polea.', dosis: '{s} rondas con {rir} reps guardadas.',
          slots: { A1: { ej: 'Crunch en máquina', rir: [3, 3], hace: 'Agarrada de las manijas. Enrollá el tronco llevando las costillas a la pelvis.', cuidado: 'No tires con los brazos.' }, A2: { ej: 'Crunch inverso', r: '8-12', t: '2011', rir: [3, 3], hace: 'Acostada boca arriba, manos al costado. Llevá las rodillas al pecho y despegá la cadera del piso.', cuidado: 'Sin impulso: bajá en 2 segundos.' } } } },
      variantes: {
        /* v103: el crunch en máquina junto a la Copenhagen (aductor y oblicuo): el método C4 del Bodybuilding de mujer; la corta apoya la rodilla en el banco */
        copen: { lb: 'Con Copenhagen', titulo: 'Biset · Recto abdominal y aductor', zonas: [], todos: true, objetivo: 'Flexión de tronco con carga en la máquina y la Copenhagen para el aductor y el oblicuo: abdomen firme y la línea interna del muslo.',
          dosis: '{s} rondas. Subí la placa del crunch cuando las {s} rondas salgan limpias; la Copenhagen suma 10 segundos por semana mientras la cadera siga alta.',
          slots: { A1: { ej: 'Crunch en máquina', r: '10-12', t: '2021', rir: [1, 1], hace: 'Agarrada de las manijas. Enrollá el tronco llevando las costillas a la pelvis y sostené 2 segundos.', cuidado: 'No tires con los brazos.' },
            A2: { ej: 'Copenhagen plank', r: '20-30 s', lado: 1, t: '', rir: null, hace: 'De costado, con el pie de arriba sobre el banco y el antebrazo en el piso. Subí la cadera hasta alinear el cuerpo y sostené.', cuidado: 'Si la cadera se hunde, cortá la serie: el tiempo sube solo con la cadera alta.' } } },
        copenCorta: { lb: 'Con Copenhagen corta', titulo: 'Biset · Recto abdominal y aductor', zonas: [], todos: true, objetivo: 'Flexión de tronco con carga en la máquina y la Copenhagen con la rodilla apoyada: el aductor y el oblicuo con palanca corta.',
          dosis: '{s} rondas. Subí la placa del crunch cuando las {s} rondas salgan limpias; la Copenhagen suma 10 segundos por semana mientras la cadera siga alta.',
          slots: { A1: { ej: 'Crunch en máquina', r: '10-12', t: '2021', rir: [2, 2], hace: 'Agarrada de las manijas. Enrollá el tronco llevando las costillas a la pelvis y sostené 2 segundos.', cuidado: 'No tires con los brazos.' },
            A2: { ej: 'Copenhagen plank', r: '20-30 s', lado: 1, t: '', rir: null, hace: 'De costado, con la rodilla de arriba apoyada en el banco y el antebrazo en el piso. Subí la cadera hasta alinear el cuerpo y sostené.', cuidado: 'Si la cadera se hunde, cortá la serie: el tiempo sube solo con la cadera alta.' } } },
        lumbar: { lb: 'Cuidado lumbar', objetivo: 'Recto abdominal con carga guiada en la máquina, sin la flexión de cadera en paralelas.', slots: { A1: { ej: 'Crunch en máquina', hace: 'Agarrada de las manijas. Enrollá el tronco llevando las costillas a la pelvis.', cuidado: 'No tires con los brazos.' }, A2: { ej: 'Crunch inverso', t: '2011', hace: 'Acostada boca arriba, manos al costado. Llevá las rodillas al pecho y despegá la cadera del piso.', cuidado: 'Sin impulso: bajá en 2 segundos.' } } },
        hombro: { lb: 'Cuidado hombro', objetivo: 'Recto abdominal sin apoyo sobre los hombros.', slots: { A2: { ej: 'Crunch inverso', t: '2011', hace: 'Acostada boca arriba, manos al costado. Llevá las rodillas al pecho y despegá la cadera del piso.', cuidado: 'Sin impulso: bajá en 2 segundos.' } } }
      } }
  ]);

  /* alternativa real cuando ninguna variante del bloque evita los avisos de la ficha (por ejemplo: sin máquinas y con la espalda baja lesionada) */
  [['CAD-PM-01', ['IQ-SC-01']], ['IQ-RDL-01', ['IQ-SC-01']], ['IQ-GM-01', ['IQ-SC-01']]].forEach(function(x){ var F = N.familia(x[0]); if(F) F.alt = x[1]; });
})();

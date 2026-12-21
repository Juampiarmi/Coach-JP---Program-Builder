/* =========================================================
   PLANTILLAS BASE COACH JP · cardio OPCIONAL de las plantillas de Bodybuilding (v98)
   Cardio tradicional al final de la sesión, siempre opcional: bicicleta, cinta (caminata inclinada) o remo. Nada de SkiErg, trineo, wall balls, burpees ni formato de carrera
   (eso vive en las plantillas de Hyrox, 14-dias-hyrox.js). El armado (20-armado.js) lo deja en 2 días por semana como máximo y nunca en la entrada en calor.
   Cada uno es un bloque libre (fila.fin del motor): { tag, t, i: { min, l }, a: { min, l }, obj, tips }.
   Reglas de escritura (el importador las necesita para no convertirlos en series de fuerza):
     · las líneas no llevan "NxM" (se escribe "6 rondas", "250 m", "30 s");
     · los tips empiezan con una etiqueta en mayúsculas y nunca con un número.
   Qué máquina va cada día lo elige la sesión (12-dias-masculino.js y 13-dias-femenino.js, campo cardio):
     · bici   → intervalos en bicicleta fija: después de empuje o de tracción (no carga la espalda ni los hombros)
     · biciZ2 → bicicleta en Zona 2: después de pierna (rango corto, sin impacto y casi sin fase excéntrica)
     · cinta  → caminata en cinta con pendiente en Zona 2: después de glúteo o de torso
     · remo   → intervalos de remo: después de empuje o de torso (nunca después de tracción)
   ========================================================= */
(function(){
  'use strict';
  var PB = window.__jpPB; if(!PB) return;
  var FIN = {};
  var SALTEAR = 'CUÁNDO SALTEARLO: es opcional. Si la sesión ya pasó los 75 minutos o mañana entrenás pierna pesada, terminá acá.';
  var ALT = 'ALTERNATIVA: si esa máquina está ocupada, usá cualquiera de las otras (bicicleta, cinta, remo o caminadora) con el mismo tiempo y el mismo esfuerzo.';

  FIN.bici = { tag: 'CARDIO', t: 'Cardio opcional · Bicicleta por intervalos',
    i: { min: 10, l: ['6 intervalos de 30 s fuertes y 60 s suaves, con 2 minutos suaves antes y 1 al final', 'Bicicleta fija x 10 min'] },
    a: { min: 12, l: ['8 intervalos de 30 s fuertes y 45 s suaves, con 2 minutos suaves antes y 1 al final', 'Bicicleta fija x 12 min'] },
    obj: 'Intervalos cortos en bicicleta: suman capacidad aeróbica y gasto al final de la sesión sin impacto y sin volver a cargar la espalda ni los hombros que entrenaste.',
    tips: ['INTENSIDAD: fuerte es un 8 sobre 10, una respiración que no te deja hablar; suave es pedalear suelto. Las rondas tienen que salir parejas.',
           'CADENCIA: entre 80 y 100 vueltas por minuto. Si para ir fuerte tenés que pararte en los pedales, la resistencia está demasiado alta.',
           ALT, SALTEAR] };

  FIN.biciZ2 = { tag: 'CARDIO', t: 'Cardio opcional · Bicicleta en Zona 2',
    i: { min: 10, l: ['1 serie continua en Zona 2, con resistencia baja a moderada (podés hablar con frases completas)', 'Bicicleta fija x 10 min'] },
    a: { min: 12, l: ['1 serie continua en Zona 2, con resistencia baja a moderada (podés hablar con frases completas)', 'Bicicleta fija x 12 min'] },
    obj: 'Cardio suave después de pierna: la bicicleta mueve las piernas con un rango corto y casi sin fase excéntrica, así suma base aeróbica y ayuda a recuperar sin agregar daño muscular.',
    tips: ['RITMO: Zona 2 es poder hablar con frases completas. Si no podés, bajá la resistencia.',
           'CADENCIA: piernas sueltas, entre 85 y 95 vueltas por minuto, sin resistencia alta.',
           ALT, SALTEAR] };

  FIN.cinta = { tag: 'CARDIO', t: 'Cardio opcional · Caminata en cinta inclinada',
    i: { min: 12, l: ['1 serie continua en Zona 2: caminata rápida con 6 a 10 % de pendiente y sin agarrarte de las barandas', 'Cinta inclinada x 12 min'] },
    a: { min: 15, l: ['1 serie continua en Zona 2: caminata rápida con 8 a 12 % de pendiente y sin agarrarte de las barandas', 'Cinta inclinada x 15 min'] },
    obj: 'Caminata con pendiente al final de la sesión: gasto aeróbico de bajo impacto que no compite con la recuperación de la fuerza y suma movimiento sin cansar las articulaciones.',
    tips: ['POSTURA: torso erguido y sin agarrarte de las barandas: si te agarrás, bajás el gasto y cambiás la postura.',
           'RITMO: Zona 2, frases completas. Si te falta el aire, bajá la pendiente antes que la velocidad.',
           ALT, SALTEAR] };

  FIN.remo = { tag: 'CARDIO', t: 'Cardio opcional · Remo por intervalos',
    i: { min: 10, l: ['5 intervalos de 250 m a ritmo firme con 60 s de remo suave, con 2 minutos suaves antes', 'Remo ergómetro x 10 min'] },
    a: { min: 12, l: ['6 intervalos de 250 m a ritmo firme con 45 s de remo suave, con 2 minutos suaves antes', 'Remo ergómetro x 12 min'] },
    obj: 'Intervalos de remo: trabajo cardiovascular de cuerpo completo y bajo impacto, con piernas, espalda y brazos a un esfuerzo exigente pero controlado.',
    tips: ['TÉCNICA: empujá primero con las piernas, abrí el torso y recién ahí tirá con los brazos; al volver, en el orden inverso.',
           'RITMO: mirá el parcial (el tiempo por 500 m que marca el monitor): tiene que ser el mismo del primer al último intervalo.',
           ALT, SALTEAR] };

  /* compatibilidad: nombres de los cierres anteriores (antes de v98 eran estaciones de carrera) */
  FIN.push = FIN.remo; FIN.torso = FIN.remo; FIN.pull = FIN.bici; FIN.pierna = FIN.biciZ2; FIN.sledBike = FIN.biciZ2;
  FIN.glute = FIN.cinta; FIN.gluteB = FIN.cinta; FIN.full = FIN.bici; FIN.carry = FIN.bici; FIN.zona2 = FIN.cinta;

  PB.FIN = FIN;
})();

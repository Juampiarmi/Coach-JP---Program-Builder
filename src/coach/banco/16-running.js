/* =========================================================
   PLANTILLAS BASE COACH JP · Running: 6 sesiones base
     1 Rodaje Base Z2 · 2 Intervalos VO2 Máx · 3 Tempo / Umbral · 4 Fartlek · 5 Cuestas + Técnica · 6 Sesión Corta / Post-Fuerza
   Cada sesión: entrada en calor y técnica de carrera, parte principal (series / intervalos / tiempos / pausas) y vuelta a la calma, con su
   [OBJETIVO FISIOLÓGICO] y [COACHING TIPS & ESTRATEGIA] en los rótulos que lee el Builder (SET-UP, EJECUCIÓN, CUIDADO, PROGRESIÓN, NOTA DEL DÍA).
   El esfuerzo va en RPE (1 a 10) y en zonas. Las líneas de carrera NO llevan «NxM» ni «N series» (el importador las leería como dosis de fuerza):
   se escriben con palabras, igual que la carrera de Hyrox. Sin emojis. La consume el módulo de deportes del Banco (catálogo «run»).
   ========================================================= */
(function(){
  'use strict';
  var PB = window.__jpPB; if(!PB) return;
  var EVID = 'Base: distribución polarizada del entrenamiento de resistencia (Seiler 2010; Stöggl y Sperlich 2014): la mayor parte del volumen en zona 2 y una dosis chica y precisa de alta intensidad.';

  function bloque(n, tag, titulo, min, lineas, objetivo, tips){
    return ['[BLOQUE ' + n + '] [' + tag + '] ' + titulo + ' (' + min + ' MIN)'].concat(lineas, ['[OBJETIVO FISIOLÓGICO]', objetivo, '[COACHING TIPS & ESTRATEGIA]'], tips).join('\n');
  }
  /* entrada en calor y técnica de carrera (común a todas, con el foco de cada día en la última línea) */
  function calor(n, extra, min){
    return bloque(n, 'WARM-UP', 'Entrada en calor y técnica de carrera', min || 12, [
      '- Trote muy suave x 6 min',
      '- Skipping bajo x 20 m',
      '- Talones a la cola x 20 m',
      '- Zancada saltada suave x 20 m',
      '- Progresivos x 3 pasadas de 60 m'
    ].concat(extra ? [extra] : []),
      'Subir la temperatura y la frecuencia cardíaca de a poco, preparar tobillo, rodilla y cadera para el impacto y ordenar la técnica (cadencia, apoyo debajo de la cadera) antes del trabajo principal.',
      ['SET-UP: zapatillas atadas firmes, reloj o app con el pulso a la vista y una vuelta de reconocimiento al circuito.',
       'EJECUCIÓN: el trote arranca en esfuerzo 2 a 3 sobre 10; los ejercicios técnicos son cortos y rápidos de pie, no de fuerza.',
       'CUIDADO: si algo molesta en el trote suave (tendón de Aquiles, tibia, rodilla), no lo fuerces: caminá dos minutos y volvé a probar.',
       'NOTA DEL DÍA: los progresivos van de suave a rápido en cada pasada, sin llegar al sprint.']);
  }
  function calma(n, min){
    return bloque(n, 'CARDIO', 'Vuelta a la calma · Cardio regenerativo y soltura', min || 8, [
      'Trote muy suave o caminata rápida de cinco minutos',
      'Movilidad de tobillo y cadera de tres minutos: gemelo en pared, flexor de cadera en zancada y glúteo en cuatro'
    ],
      'Bajar el pulso de forma gradual y devolver rango de movimiento a tobillo y cadera después del impacto repetido.',
      ['EJECUCIÓN: el pulso tiene que bajar por debajo de zona 2 antes de terminar.',
       'CUIDADO: nada de estiramientos forzados en frío; la movilidad es suave y sin rebote.',
       'NOTA DEL DÍA: anotá cómo te sentiste (esfuerzo del 1 al 10) para que tu coach ajuste la semana.']);
  }
  function dia(n, def){ return ['=== DÍA ' + n + ': ' + def.titulo + ' ===', '[NOMBRE DEL DÍA] ' + def.nombre, '[FOCO DEL COACH] ' + def.foco].concat(def.bloques(n)).join('\n'); }

  var RUN = {
    z2: { titulo: 'Rodaje base en zona 2', nombre: 'Rodaje Base Z2',
      foco: 'Volumen aeróbico de calidad: rodaje continuo a ritmo de conversación. Es la base de todo lo demás: mejora la capacidad aeróbica y la economía de carrera con poco costo de recuperación. ' + EVID,
      bloques: function(){ return [calor(1, null, 10), bloque(2, 'CARDIO', 'Parte principal · Rodaje continuo en zona 2', 40, [
          'Rodaje continuo de treinta a cincuenta minutos en zona 2 (esfuerzo 3 a 4 sobre 10)',
          'Ritmo de conversación: podés hablar en frases completas sin cortar la respiración',
          'Si el pulso sube de zona en una subida, bajá el ritmo o caminá unos segundos'],
          'Desarrollar la base aeróbica: más mitocondrias y capilares en las piernas y un corazón que bombea más por latido. El ritmo bajo permite sumar volumen con poca fatiga.',
          ['SET-UP: pulso o sensación a mano; elegí un circuito llano o con pendientes suaves.',
           'EJECUCIÓN: cadencia ágil (pasos cortos), apoyo debajo de la cadera y brazos relajados.',
           'CUIDADO: el error típico es correrlo demasiado rápido. Si no podés hablar, estás fuera de zona 2.',
           'PROGRESIÓN: sumá cinco minutos por semana en S1 a S3 y bajá a la duración de S1 en la S4 (descarga).',
           'NOTA DEL DÍA: tiene que terminar con la sensación de que podrías seguir un rato más.']), calma(3, 8)]; } },
    vo2: { titulo: 'Intervalos de VO2 máximo', nombre: 'Intervalos VO2 Máx',
      foco: 'Calidad de alta intensidad: intervalos de tres minutos cerca del consumo máximo de oxígeno con recuperación activa. Mejora el techo aeróbico y la velocidad que podés sostener. ' + EVID,
      bloques: function(){ return [calor(1, '- Aceleraciones x 3 pasadas de 80 m a ritmo de intervalo', 15), bloque(2, 'CARDIO', 'Parte principal · Intervalos de VO2 máximo', 30, [
          'Cinco a seis intervalos de tres minutos a ritmo de 3 a 5 km (esfuerzo 8 a 9 sobre 10)',
          'Trote suave de dos minutos entre cada intervalo (recuperación activa, esfuerzo 3 sobre 10)',
          'Todos los intervalos al mismo ritmo: el último tiene que parecerse al primero'],
          'Trabajar al consumo máximo de oxígeno (VO2 máx): el corazón llega a su volumen de bombeo máximo durante varios minutos acumulados, el estímulo más directo para subir el techo aeróbico.',
          ['SET-UP: un tramo llano y medido (pista o calle tranquila) y el reloj en modo intervalos.',
           'EJECUCIÓN: arrancá cada intervalo controlado y llegá al minuto dos ya en ritmo; respiración fuerte pero rítmica.',
           'CUIDADO: si el ritmo cae más de diez segundos por kilómetro, cortá la sesión: la calidad manda sobre la cantidad.',
           'PROGRESIÓN: S1 cinco intervalos, S2 seis, S3 seis con la recuperación de un minuto y medio, S4 cuatro intervalos más suaves.',
           'NOTA DEL DÍA: es la sesión más exigente de la semana; dormí bien la noche anterior y no la hagas el día después de piernas pesadas.']), calma(3, 10)]; } },
    tempo: { titulo: 'Tempo al ritmo de umbral', nombre: 'Tempo / Umbral',
      foco: 'Ritmo de umbral: bloques largos a un esfuerzo cómodamente duro. Sube la velocidad que podés sostener sin acumular fatiga, la más útil para 10 km, media maratón y Hyrox. ' + EVID,
      bloques: function(){ return [calor(1, null, 12), bloque(2, 'CARDIO', 'Parte principal · Bloques al ritmo de umbral', 32, [
          'Dos bloques de doce minutos al ritmo de umbral (esfuerzo 7 sobre 10)',
          'Trote suave de tres minutos entre bloques',
          'Ritmo de umbral: podés decir frases cortas, no conversar'],
          'Elevar el umbral de lactato: el ritmo al que el cuerpo todavía recicla lo que produce. Correr justo ahí entrena esa capacidad sin el costo de los intervalos máximos.',
          ['SET-UP: un circuito sin semáforos ni subidas fuertes, para sostener el ritmo sin cortes.',
           'EJECUCIÓN: ritmo parejo de principio a fin; mirá el reloj cada cinco minutos, no a cada rato.',
           'CUIDADO: si a mitad del bloque sentís que no llegás, bajá cinco segundos por kilómetro: es tempo, no carrera.',
           'PROGRESIÓN: S1 dos de doce minutos, S2 dos de quince, S3 un bloque continuo de veinticinco, S4 dos de ocho.',
           'NOTA DEL DÍA: tiene que sentirse exigente pero controlado: terminás cansado, no destruido.']), calma(3, 8)]; } },
    fartlek: { titulo: 'Fartlek de cambios de ritmo', nombre: 'Fartlek',
      foco: 'Juego de ritmos: tramos rápidos y suaves alternados sin parar. Mezcla estímulo aeróbico y de velocidad de una forma más libre y entretenida. ' + EVID,
      bloques: function(){ return [calor(1, null, 10), bloque(2, 'CARDIO', 'Parte principal · Fartlek de un minuto rápido y uno suave', 30, [
          'Treinta minutos continuos alternando un minuto rápido (esfuerzo 7 a 8 sobre 10) y un minuto suave (esfuerzo 4 sobre 10)',
          'Sin pausas: lo suave también es trote',
          'Los tramos rápidos son fluidos y largos de zancada, no sprints'],
          'Entrenar el cambio de ritmo y la recuperación en movimiento: el cuerpo aprende a limpiar el lactato mientras sigue corriendo, como en una carrera real.',
          ['SET-UP: circuito libre (parque, rambla); el reloj avisa los cambios cada minuto.',
           'EJECUCIÓN: en el tramo rápido subí la cadencia y empujá con la cadera; en el suave soltá los hombros y respirá.',
           'CUIDADO: si el tramo suave se vuelve caminata, los rápidos están muy fuertes: bajalos un punto de esfuerzo.',
           'PROGRESIÓN: S1 ocho cambios, S2 diez, S3 doce (o un minuto y medio rápido), S4 seis cambios más suaves.',
           'NOTA DEL DÍA: es una sesión para disfrutar el ritmo; si un día cuesta, recortá cambios y no ritmo.']), calma(3, 8)]; } },
    cuestas: { titulo: 'Cuestas y técnica de carrera', nombre: 'Cuestas + Técnica',
      foco: 'Fuerza específica de carrera: subidas cortas y potentes con técnica cuidada y bajada caminando. Mejora la potencia de zancada y la economía con menos impacto que la velocidad en llano. ' + EVID,
      bloques: function(){ return [calor(1, '- Skipping alto en subida x 3 pasadas de 20 m', 14), bloque(2, 'CARDIO', 'Parte principal · Cuestas cortas', 25, [
          'Ocho a diez cuestas de treinta segundos en una pendiente moderada (esfuerzo 8 sobre 10)',
          'Bajada caminando o trote muy suave como recuperación completa',
          'Rodillas arriba, brazos activos y el cuerpo apenas inclinado desde los tobillos'],
          'Fuerza y potencia específica de carrera: la subida obliga a empujar con glúteo y gemelo con un impacto menor que el del llano rápido, y la técnica se ordena sola.',
          ['SET-UP: una cuesta de 6 a 8 % de pendiente y unos ochenta a cien metros de largo.',
           'EJECUCIÓN: pasos cortos y rápidos, empujá el suelo hacia atrás y mirá la cima, no los pies.',
           'CUIDADO: la bajada es recuperación, no se corre; si el tendón de Aquiles se queja, cortá la sesión.',
           'PROGRESIÓN: S1 ocho cuestas, S2 nueve, S3 diez o de cuarenta segundos, S4 seis.',
           'NOTA DEL DÍA: cada cuesta tiene que verse igual de prolija que la primera: la técnica manda.']), calma(3, 8)]; } },
    corta: { titulo: 'Sesión corta post-fuerza', nombre: 'Sesión Corta / Post-Fuerza',
      foco: 'Rodaje corto y suave después del gimnasio (o en un día cargado): suma volumen aeróbico sin interferir con la recuperación de la fuerza. Cierra con unas aceleraciones para mantener la técnica. ' + EVID,
      bloques: function(){ return [calor(1, null, 6), bloque(2, 'CARDIO', 'Parte principal · Rodaje corto y aceleraciones', 25, [
          'Rodaje de veinte a veinticinco minutos en zona 2 (esfuerzo 3 a 4 sobre 10)',
          'Al final, seis aceleraciones de veinte segundos a ritmo fluido con un minuto de caminata entre cada una',
          'Si viene después de un día de piernas pesadas, hacé el rodaje en bici o elíptico'],
          'Volumen aeróbico de bajo costo: suma minutos en zona 2 sin la fatiga que interfiere con la adaptación de la fuerza; las aceleraciones mantienen la mecánica de carrera.',
          ['SET-UP: puede ir inmediatamente después de la sesión de fuerza o en un turno aparte.',
           'EJECUCIÓN: piernas sueltas, cadencia alta y respiración nasal o de conversación.',
           'CUIDADO: si las piernas llegan muy cargadas, cambiá a bici: el objetivo es aeróbico, no de impacto.',
           'PROGRESIÓN: S1 veinte minutos, S2 y S3 veinticinco, S4 quince.',
           'NOTA DEL DÍA: es la sesión que sostiene el volumen de la semana: corta, suave y sin apuro.']), calma(3, 6)]; } }
  };
  PB.runningSesion = function(clave){
    var def = RUN[clave];
    return { titulo: def.titulo, nombre: def.nombre, foco: def.foco, texto: function(n){ return dia(n, def); }, def: def };
  };
  PB.runningClaves = ['z2', 'vo2', 'tempo', 'fartlek', 'cuestas', 'corta'];
})();

/* =========================================================
   DE A UN LADO, ALTERNADO O LOS DOS LADOS A LA VEZ (Fase 2, etapa C)
   1 = de a un lado · 2 = alternado · 0 = los dos lados a la vez. Con 0, al cambiar un ejercicio por este se quita «por lado»; con 1 o 2 queda como está escrito.
   Orden: lo que el coach eligió en la ficha del ejercicio (campo `lado` de la biblioteca, solo existe si lo cambió) > esta tabla, aprobada por el coach
   (docs/contrato/ejercicios-lado.md) > la regla por nombre de builder-buscador.js. Por eso una actualización nunca pisa lo elegido.
   ========================================================= */
(function(){
  'use strict';
  var TABLA = {
    0: [
      ['Aperturas con rotación de muñeca', 'Dumbbell Flyes with Rotation'],
      ['Split Jerk', 'Split Jerk'],
      ['Elevaciones laterales cruzadas en polea', 'Dual Cable Lateral Raise'],
      ['Battle rope con sentadilla alterna', 'Battle Rope Alternating Squat Wave']
    ],
    1: [
      ['Rotación torácica en cuadrupedia', 'Quadruped T-Spine Rotation'],
      ['Patada de glúteo en polea cruzada', 'Cross-Body Cable Glute Kickback'],
      ['Rotación externa manguito rotador', 'Dumbbell External Rotation'],
      ['Patada de tríceps con mancuerna', 'Dumbbell Triceps Kickback'],
      ['Elevaciones laterales en polea baja', 'Cable Lateral Raise'],
      ['Patada de glúteo en polea', 'Cable Glute Kickback'],
      ['Patada de glúteo con banda', 'Banded Kickback'],
      ['Abducción de cadera en polea baja', 'Cable Hip Abduction'],
      ['Patada de glúteo en cuadrupedia con mancuerna', 'Quadruped Dumbbell Kickback'],
      ['Curl femoral de pie en polea', 'Standing Cable Leg Curl'],
      ['Transporte de maleta', 'Suitcase Carry'],
      ['Curl concentrado', 'Dumbbell Concentration Curl'],
      ['Patada de tríceps en polea baja', 'Cable Triceps Kickback'],
      ['Abducción de cadera acostada con banda', 'Side-Lying Banded Hip Abduction'],
      ['Woodchopper en polea', 'Cable Woodchopper'],
      ['Remo Meadow con barra Landmine', 'Meadows Row'],
      ['Pájaro inclinado para dorsal ancho', 'Dumbbell Lat Sweeps'],
      ['Remo Kroc', 'Kroc Row'],
      ['Press Landmine de rodillas', 'Half-Kneeling Landmine Press'],
      ['Rotación externa en polea', 'Cable External Rotation'],
      ['Rotación interna en polea', 'Cable Internal Rotation'],
      ['Elevación lateral inclinada polea baja', 'Leaning Cable Lateral Raise'],
      ['Elevación lateral tras la espalda', 'Behind-the-Back Cable Lateral Raise'],
      ['Curl concentrado en polea', 'Cable Concentration Curl'],
      ['Curl de bíceps cruzado en polea alta', 'Cross-Body High Cable Curl'],
      ['Patada de tríceps apoyado en banco', 'Supported Dumbbell Kickback'],
      ['Patada de glúteo en máquina', 'Glute Kickback Machine'],
      ['Extensión de cadera en polea de pie', 'Standing Cable Hip Extension'],
      ['Leñador en polea baja a alta', 'Low-to-High Cable Woodchop'],
      ['Clean con mancuerna', 'Dumbbell Clean'],
      ['Snatch con mancuerna', 'Dumbbell Snatch'],
      ['Golpe rotacional con banda en semi-arrodillado', 'Half-Kneeling Band Rotational Chop'],
      ['Lanzamiento rotacional de potencia con mancuerna', 'Rotational Power Throw with Dumbbell'],
      ['Lanzamiento rotacional con balón medicinal', 'Medicine Ball Rotational Throw'],
      ['Swing lateral con kettlebell y paso cruzado', 'Lateral Crossover Kettlebell Swing'],
      ['Arrastre lateral en trineo con banda de resistencia', 'Banded Lateral Sled Drag']
    ],
    2: [
      ['Cambio de cadera 90/90', '90/90 Hip Switch'],
      ['Russian twist', 'Russian Twist'],
      ['Curl martillo cruzado al pecho', 'Cross-Body Hammer Curl'],
      ['Plancha con toque de hombro', 'Shoulder Tap Plank'],
      ['Remo alternado inclinado', 'Alternating Bent-Over Dumbbell Row'],
      ['Salto lateral', 'Lateral Bound'],
      ['Press Gorila en banco', 'Gorilla Bench Press'],
      ['Remo Gorila con mancuernas', 'Gorilla Row'],
      ['Remo renegado en plancha', 'Renegade Row'],
      ['Elevaciones frontales alternadas con mancuernas', 'Alternating Dumbbell Front Raise'],
      ['Curl alternado con mancuernas', 'Alternating Dumbbell Curl'],
      ['Press lateral alternado sentado', 'Seated Alternating Dumbbell Press'],
      ['Pivote rotacional 180° en landmine', 'Landmine 180° Rotational Pivot']
    ]
  };
  /* ejercicios cuya dosis es siempre por lado aunque no se escriba (lo definió el coach): al exportar se aclara, salvo que el bloque diga otra cosa */
  var DOSIS_POR_LADO = ['Salto lateral', 'Lateral Bound'];
  function nrm(s){ return String(s == null ? '' : s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9°]+/g, ' ').trim(); }
  var M = {}, PL = {};
  [0, 1, 2].forEach(function(v){ TABLA[v].forEach(function(p){ M[nrm(p[0])] = v; M[nrm(p[1])] = v; }); });
  DOSIS_POR_LADO.forEach(function(n){ PL[nrm(n)] = 1; });
  function valido(v){ return v === 0 || v === 1 || v === 2; }
  /* valor de la tabla para un nombre, o null */
  function tabla(nombre){ var v = M[nrm(nombre)]; return v == null ? null : v; }

  var RX_ACLARA = /\bpor\s+(?:lado|pierna|brazo)|\bc\/|\bcada\s+(?:lado|pierna|brazo)|\bper side|\beach side|\btotal(?:es)?\b/i;
  /* renglones que van al alumno: «Salto lateral» + «3x5 | RIR 3» → «3x5 por lado | RIR 3». Misma cantidad de renglones; el plan guardado no cambia */
  function dosisPorLado(lineas, titulo){
    var P = window.JPL, Q = window.JPQ; if(!Array.isArray(lineas) || !P || !Q) return lineas;
    if(!lineas.some(function(l){ var n = ' ' + nrm(l) + ' '; return Object.keys(PL).some(function(k){ return n.indexOf(' ' + k + ' ') >= 0; }); }) || P.libre(lineas, titulo)) return lineas;
    var out = lineas.slice();
    P.grupos(lineas).forEach(function(g){
      if(g.k !== 'ej' || !g.nombre || !g.filas.length) return;
      var n = Q.partesLinea(lineas[g.l].slice(g.nombre.s, g.nombre.e)); if(!PL[nrm(n.es)] && !PL[nrm(n.en)]) return;
      if(Q.lado(n.es) === 0 || RX_ACLARA.test(lineas.slice(g.l, g.fin + 1).join(' '))) return;
      g.filas.forEach(function(x){
        if(x.o.d.tramos) return;
        var L = lineas[x.l], fin = x.o.d.fin, m = /^\s*(?:reps?|repeticiones)\b/i.exec(L.slice(fin)); if(m) fin += m[0].length;
        out[x.l] = L.slice(0, fin) + ' por lado' + L.slice(fin);
      });
    });
    return out;
  }

  /* ---------- ficha del ejercicio (biblioteca): selector «Cómo se hace» ---------- */
  var NOMBRES = ['Los dos lados a la vez', 'De a un lado', 'Alternado'];
  function pintar(ex){
    var s = document.getElementById('eLado'), Q = window.JPQ; if(!s) return;
    var es = (document.getElementById('eEs') || {}).value || '', en = (document.getElementById('eEn') || {}).value || '', a = Q ? Q.ladoPorNombre(es, en) : 0;
    if(!s.options.length) s.innerHTML = '<option value=""></option><option value="1">' + NOMBRES[1] + '</option><option value="2">' + NOMBRES[2] + '</option><option value="0">' + NOMBRES[0] + '</option>';
    s.options[0].textContent = 'Según el ejercicio: ' + NOMBRES[a].toLowerCase();
    if(ex !== undefined) s.value = ex && valido(ex.lado) ? String(ex.lado) : '';
  }
  /* lo elegido pasa a la ficha; «Según el ejercicio» no guarda nada */
  function guardar(ex){
    var s = document.getElementById('eLado'); if(!s || !ex) return;
    if(s.value === '') delete ex.lado; else ex.lado = +s.value;
  }
  document.addEventListener('input', function(ev){ if(ev.target && (ev.target.id === 'eEs' || ev.target.id === 'eEn')) pintar(); });
  window.jpLado = { TABLA: TABLA, NOMBRES: NOMBRES, valido: valido, tabla: tabla, dosisPorLado: dosisPorLado, pintar: pintar, guardar: guardar };
})();

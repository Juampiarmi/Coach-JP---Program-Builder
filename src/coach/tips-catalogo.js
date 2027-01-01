/* =========================================================
   v123 · CATÁLOGO DE TIPS ESTABLECIDOS POR EJERCICIO (Builder)
   Al importar o elegir un ejercicio en un bloque CrossFit / híbrido, se le adjunta su tip establecido (EJECUCIÓN · CUIDADO) en los Coaching Tips del
   bloque, sin generarlo de nuevo ni depender de la IA:
     · el catálogo se busca por el nombre canónico del ejercicio (biblioteca: es / en) contra una tabla de movimientos (MOV, abajo) y, si no está, contra
       la base por patrón del Banco (__jpPB.kbDe: clean, snatch, jerk, sentadilla, peso muerto, core…). Los textos viven en el diccionario:
       es.tips-cf.js (motor.cf.*) y es.tips.js (motor.kb.*).
     · bloque de varios ejercicios: «A2 · EJECUCIÓN: …» es del 2.º ejercicio (la app del alumno lo pone en el foquito de ese renglón); bloque de un
       solo ejercicio: «EJECUCIÓN: …» / «CUIDADO: …».
     · el coach manda: una línea que escribió o editó (distinta del texto del catálogo) nunca se toca, y un ejercicio que ya tiene sus líneas no recibe
       otras. Al cambiar un ejercicio, solo se reemplazan las líneas automáticas del que estaba.
   Solo bloques de pizarra (tipo list) de planes que NO son de musculación (Hipertrofia, Fuerza, Recomposición quedan exactamente igual) y escritos
   como CrossFit / híbrido: plan CrossFit, bloque canónico (semanas sin programar en false) o estructura en su propia línea («3 rondas:», «15 min:»).
   No crea claves de guardado ni campos del plan: escribe en el campo de tips que ya edita el coach (CrossFit: «Coaching tips» = cfCierre.tips; el resto: tips).
   API: window.JPTC = { tipDe, ejercicios, lineas, completar, aplica, alEditar }
   ========================================================= */
(function(){
  'use strict';
  function nz(s){ return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/\s+/g, ' ').trim(); }
  function T(k){ try{ return typeof window.jpT === 'function' ? window.jpT(k) : k; }catch(e){ return k; } }

  /* movimiento -> texto del catálogo (el primero que coincide). cf.<id> = es.tips-cf.js · kb.<id> = base del Banco (es.tips.js) */
  var MOV = [
    [/burpee box jump over|\bbbjo\b/, 'cf.burpee_bjo'],
    [/box jump|salto al cajon/, 'cf.box_jump'],
    [/devil press/, 'cf.devil_press'],
    [/burpee/, 'cf.burpee'],
    [/wall ?balls?|lanzamiento a la pared/, 'cf.wall_ball'],
    [/jumping lunges?|(zancadas?|estocadas?) con salto/, 'cf.jumping_lunge'],
    [/jump squats?|sentadillas? con salto/, 'cf.jump_squat'],
    [/air squats?|sentadillas? (libres?|sin peso|al aire)/, 'cf.air_squat'],
    [/overhead squats?|\bohs\b|sentadillas? overhead/, 'cf.ohs'],
    [/front squats?|sentadillas? frontal/, 'cf.front_squat'],
    [/back squats?/, 'kb.sentadilla'],
    [/thrusters?/, 'cf.thruster'],
    [/push press/, 'cf.push_press'],
    [/(db|dumbbell|mancuerna) snatch|snatch con mancuerna/, 'cf.db_snatch'],
    [/romanian deadlift|\brdl\b|peso muerto rumano/, 'kb.rdl'],
    [/deadlifts?|peso muerto/, 'kb.pmuerto'],
    [/chest to bar|\bc2b\b/, 'cf.c2b'],
    [/toes to bar|\bt2b\b/, 'cf.t2b'],
    [/knees to elbows?|\bk2e\b/, 'cf.k2e'],
    [/muscle ?-?ups?/, 'cf.muscle_up'],
    [/handstand push|\bhspu\b|flexiones de pino/, 'cf.hspu'],
    [/ring dips?|fondos en anillas/, 'cf.ring_dip'],
    [/ring rows?|remo (en|con) anillas|remo invertido/, 'cf.ring_row'],
    [/pull ?-?ups?|dominadas?/, 'cf.pull_up'],
    [/push ?-?ups?|flexiones de brazos?/, 'cf.push_up'],
    [/double ?-?unders?|\bdu\b|saltos? dobles?/, 'cf.du'],
    [/single ?-?unders?|jump rope|saltos? (a la|de) (soga|cuerda)/, 'cf.su'],
    [/rope climbs?|(trepada|subida) de soga/, 'cf.rope_climb'],
    [/^(?:row|rowing|rower)\b|remo (ergometro|en ergometro|concept)|concept ?2/, 'cf.row'],
    [/ski ?-?erg|^ski\b/, 'cf.ski'],
    [/\bbike\b|assault|air ?bike|bicicleta|\bbici\b/, 'cf.bike'],
    [/^(?:run|running)\b|\bshuttle run|\bcorrer\b|\btrote\b/, 'cf.run'],
    [/kettlebell swing|\bkb swing|\bswings?\b/, 'cf.kb_swing'],
    [/ghd/, 'cf.ghd_situp'],
    [/v-? ?ups?\b/, 'cf.v_up'],
    [/sit ?-?ups?|abdominales cortos/, 'cf.situp'],
    [/l-? ?sit/, 'cf.l_sit'],
    [/mountain climbers?|escaladores?/, 'cf.mountain_climber'],
    [/\bpvc\b|pass ?throughs?|dislocaciones/, 'cf.pvc'],
    [/hip hinge|bisagra de cadera/, 'cf.hip_hinge'],
    [/good ?mornings?/, 'cf.good_morning'],
    [/farmers?'? (carry|walk)|paseo del granjero|caminata del granjero/, 'cf.farmer'],
    [/\bsled\b|trineo/, 'cf.sled'],
    [/wall walks?/, 'cf.wall_walk'],
    [/step ?-?ups?|box step/, 'cf.step_up'],
    [/sandbag|bolsa de arena/, 'cf.sandbag'],
    [/pull ?aparts?/, 'cf.pull_apart'],
    [/turkish get ?-?up|\btgu\b/, 'cf.tgu'],
    [/lunges?|zancadas?|estocadas?/, 'cf.lunge']
  ];
  function texto(fuente){
    var p = String(fuente).split('.'), h = '', n = '';
    if(p[0] === 'cf'){ h = T('motor.cf.' + p[1] + '.h'); n = T('motor.cf.' + p[1] + '.n'); if(/^motor\./.test(h)) return null; }
    else { var PB = window.__jpPB, k = PB && PB.KB && PB.KB[p[1]]; if(!k) return null; h = k.h; n = k.n; if(!h || /^motor\./.test(h)) return null; }
    return { id: fuente, h: String(h).trim(), n: String(n || '').trim() };
  }
  /* la ficha de la biblioteca de un nombre (coincidencia exacta en español o inglés; «Box jumps» = «Box Jump») */
  function libEx(nombre){
    var lista = (typeof S !== 'undefined' && S && S.exercises) || [], n = nz(nombre), sg = n.replace(/s\b/g, '');
    if(!n) return null;
    for(var i = 0; i < lista.length; i++){ var e = lista[i], a = nz(e.es), b = nz(e.en); if(a === n || b === n || a.replace(/s\b/g, '') === sg || (b && b.replace(/s\b/g, '') === sg)) return e; }
    return null;
  }
  /* tip establecido de UN ejercicio: { id, h, n } o null (sin catálogo: no se inventa nada) */
  function tipDe(nombre){
    var n = nz(nombre); if(!n) return null;
    var ex = libEx(nombre), hay = [n, ex ? nz(ex.es) : '', ex ? nz(ex.en) : ''].filter(Boolean);
    for(var i = 0; i < MOV.length; i++){ if(hay.some(function(x){ return MOV[i][0].test(x); })){ var t = texto(MOV[i][1]); if(t) return t; } }
    var PB = window.__jpPB;
    if(PB && typeof PB.kbDe === 'function'){
      var cands = [ex ? ex.es : '', nombre].filter(Boolean);
      for(var j = 0; j < cands.length; j++){ var k = PB.kbDe(cands[j]); if(k && PB.KB && k !== PB.KB.gen && k.h && !/^motor\./.test(k.h)) return { id: 'kb.' + k.id, h: String(k.h).trim(), n: String(k.n || '').trim() }; }
    }
    return null;
  }

  /* ---------- los ejercicios de un bloque de pizarra, en el orden de la tabla del alumno ---------- */
  var RX_EST = /^\s*(?:\d+(?:\s*[-–]\s*\d+)?\s*(?:min(?:utos?)?|sets?|series|rondas?|rounds?)\b|every\b|cada\b|e\d*mom\b|emom\b|amrap\b|for\s*time\b)[^:]{0,60}:\s*$/i;
  var RX_CAB = /^\s*(?:\d+(?:\s*[-–]\s*\d+)?\s*(?:sets?|series|rondas?|rounds?)\.?|(?:amrap|emom|e\d+mom|every|cada|for\s*time|tabata|rft|chipper)\b.*|\d+(?:\s*-\s*\d+){2,}(?:\s*reps?)?)\s*$/i;
  var RX_NO = /^\s*(?:rest|descanso|pausa|recuperaci[oó]n|nota|notas|tips?|objetivo|foco|score|cap|time\s*cap)\b/i;
  var RX_CANT = /^\s*\d+(?:[.,]\d+)?(?:\s*[-–\/]\s*\d+(?:[.,]\d+)?)?\s*(?:x\s*)?(?:(?:min(?:utos?|s)?|seg(?:undos?)?|sec|s|m|mts|metros?|km|k?cals?|reps?)\b\.?)?\s*/i;
  function limpio(t){
    var s = String(t || '').replace(/^\s*[A-F]\d{1,2}\s*[.):\-]\s*/i, '').replace(/^\s*(?:ronda|round|min(?:uto)?)\s*\d+\s*[:.\-]\s*/i, '')
      .replace(/\s*@.*$/, '').replace(/\s*\|.*$/, '').replace(/\([^)]*\)/g, ' ').replace(RX_CANT, '').replace(/\s+\d+(?:[.,]\d+)?\s*(?:m|mts|metros?|km|k?cals?|s|seg|min)\b.*$/i, '');
    return s.replace(/\s+/g, ' ').trim();
  }
  /* cada renglón de ejercicio -> los movimientos que nombra («5 Hip hinge + 5 Hang muscle clean» -> dos) */
  function ejercicios(items){
    var out = [];
    (items || []).forEach(function(l){
      var t = String(l == null ? '' : l).trim();
      if(!t || RX_EST.test(t) || RX_CAB.test(t) || RX_NO.test(t) || /^\[.*\]$/.test(t) || /:\s*$/.test(t)) return;
      if(t.length > 38 && !/\d/.test(t.slice(0, 4)) && t.indexOf('+') < 0) return;      /* como la tabla del alumno: un texto largo sin cantidad es una nota */
      var partes = t.split(/\s\+\s/).map(limpio).filter(Boolean);
      if(partes.length) out.push({ linea: t, partes: partes });
    });
    return out;
  }
  function tipEjercicio(e){ if(!e) return null; for(var i = 0; i < e.partes.length; i++){ var t = tipDe(e.partes[i]); if(t) return t; } return null; }
  /* las líneas automáticas de un ejercicio en su estación (k desde 1) */
  function lineas(e, k, multi){
    var t = tipEjercicio(e); if(!t) return [];
    var pre = multi ? 'A' + k + ' · ' : '';
    return [pre + 'EJECUCIÓN: ' + t.h].concat(t.n ? [pre + 'CUIDADO: ' + t.n] : []);
  }

  /* ---------- a qué bloques se aplica ---------- */
  var MUSC = /^(?:hiper|fuerza|recomp)$/;
  function planDe(p){ if(p) return p; try{ return (typeof plan === 'function' && typeof S !== 'undefined') ? plan(S.activeId) : null; }catch(e){ return null; } }
  function discDe(p){ p = planDe(p); return String((p && p.meta && p.meta.mesoDisc) || ''); }
  /* el campo de tips que edita el coach: CrossFit = «Coaching tips» del bloque (cfCierre.tips); el resto = tips */
  function campo(p){ return discDe(p) === 'crossfit' ? 'cfCierre.tips' : 'tips'; }
  function leer(b, c){ return c === 'cfCierre.tips' ? String((b.cfCierre && b.cfCierre.tips) || '') : String(b.tips || ''); }
  function escribir(b, c, v){ if(c === 'cfCierre.tips'){ b.cfCierre = b.cfCierre || {}; b.cfCierre.tips = v; } else b.tips = v; }
  function aplica(b, p){
    if(!b || b.tipo !== 'list' || !Array.isArray(b.items) || !b.items.length) return false;
    var dc = discDe(p);
    if(MUSC.test(dc)) return false;
    if(dc === 'crossfit') return true;
    if(Array.isArray(b.weekItems) && b.weekItems.indexOf(false) >= 0) return true;
    return b.items.some(function(l){ return RX_EST.test(String(l == null ? '' : l)); });
  }

  var RX_PRE = /^\s*A(\d{1,2})\s*[\u00b7.:)\-]\s*/;
  var RX_LB = /^\s*(?:EJECUCI[ÓO]N|CUIDADO(?:\s*\/\s*ERROR\s+COM[ÚU]N)?|SET-?UP|CUE EFICIENTE|T[ÉE]CNICA)\s*:/i;
  function estacion(l, multi){ var m = RX_PRE.exec(l); if(m) return parseInt(m[1], 10); return !multi && RX_LB.test(l) ? 1 : 0; }
  /* completa los tips del bloque: true si cambió. prev = los renglones de antes del cambio (para reconocer las líneas automáticas del ejercicio que estaba) */
  function completar(b, prev, p){
    if(!aplica(b, p)) return false;
    var nuevos = ejercicios(b.items), viejos = ejercicios(Array.isArray(prev) ? prev : b.items);
    if(!nuevos.length) return false;
    var c = campo(p), otro = leer(b, c === 'tips' ? 'cfCierre.tips' : 'tips');
    var mN = nuevos.length > 1, mV = viejos.length > 1, antes = leer(b, c);
    var ls = antes.split(/\r?\n/).map(function(l){ return l.replace(/\s+$/, ''); }).filter(function(l){ return l.trim(); });
    /* las líneas automáticas (iguales al catálogo del ejercicio que estaba en esa estación) se recalculan si el ejercicio cambió; las del coach quedan siempre */
    var quedan = ls.filter(function(l){
      var s = estacion(l, mV), t = l.trim(); if(!s || !viejos[s - 1]) return true;
      if(lineas(viejos[s - 1], s, mV).indexOf(t) < 0) return true;
      return !!nuevos[s - 1] && lineas(nuevos[s - 1], s, mN).indexOf(t) >= 0;
    });
    /* orden: las notas del bloque primero, después cada ejercicio en el orden de la tabla (sus líneas del coach o las del catálogo) */
    var nuevas = 0, suma = quedan.filter(function(l){ var k = estacion(l, mN); return !k || k > nuevos.length; });
    nuevos.forEach(function(e, i){
      var k = i + 1, suyas = quedan.filter(function(l){ return estacion(l, mN) === k; });
      if(suyas.length){ suma = suma.concat(suyas); return; }      /* el ejercicio ya tiene sus líneas (del coach): no se agregan otras */
      if(c !== 'tips' && otro.split(/\r?\n/).some(function(l){ return l.trim() && estacion(l.trim(), mN) === k; })) return;      /* ni si las tiene en el otro campo */
      var ls2 = lineas(e, k, mN); nuevas += ls2.length; suma = suma.concat(ls2);
    });
    if(!nuevas && quedan.length === ls.length) return false;      /* nada que sacar ni agregar: el texto del coach queda tal cual, sin reordenar */
    var txt = suma.join('\n');
    if(txt === antes.trim() || txt === antes) return false;
    escribir(b, c, txt);
    return true;
  }

  /* ---------- en el editor: al escribir, elegir o cambiar un ejercicio (textarea de renglones, el mismo camino que el buscador y la planilla) ---------- */
  var pend = {};
  function alEditar(b, prev){
    if(!b || !b.id) return;
    /* solo un cambio real de renglones (abrir la vista previa o repintar vuelve a disparar el evento sin cambiar nada: el plan queda igual) */
    if(!pend[b.id] && (!Array.isArray(prev) || JSON.stringify(prev) === JSON.stringify(b.items))) return;
    var k = b.id, q = pend[k] || (pend[k] = { prev: Array.isArray(prev) ? prev.slice() : null, t: 0 });
    clearTimeout(q.t);
    q.fn = function(){
      delete pend[k];
      var bx = (typeof findBlock === 'function' && findBlock(k)) || b;
      var cambio = false; try{ cambio = completar(bx, q.prev); }catch(e){ return; }
      if(!cambio) return;
      var c = campo(), ta = document.querySelector('textarea[data-bf="' + c + '"][data-b="' + k + '"]');
      if(ta && document.activeElement !== ta) ta.value = leer(bx, c);
      try{ if(typeof save === 'function') save(); }catch(e){}
    };
    q.t = setTimeout(q.fn, 650);
  }
  /* aplica ya lo que está esperando la pausa de tipeo */
  function pendientes(){ Object.keys(pend).forEach(function(k){ var q = pend[k]; clearTimeout(q.t); q.fn(); }); }
  window.JPTC = { campo: campo, leer: leer, tipDe: tipDe, ejercicios: ejercicios, lineas: lineas, completar: completar, aplica: aplica, alEditar: alEditar, pendientes: pendientes, MOV: MOV };
})();

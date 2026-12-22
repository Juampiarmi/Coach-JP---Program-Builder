/* =========================================================
   PLANTILLAS BASE COACH JP · ESTÁNDAR 2026
   Matriz completa: 2 niveles (Desarrollo-Intermedio · Avanzado / Élite) x 2 géneros x 3 frecuencias (3 / 4 / 5 días).
   Cada sesión se escribe como texto de "Redacción libre" (el mismo formato que produce el generador de IA) y pasa por el importador del Builder:
   así los bloques son idénticos a los de cualquier sesión actual (video vinculado solo, dosis en líneas, tempo en tips, RIR, descansos).
   Los kilos salen de los 1RM de la ficha del alumno/a al asignar; la ondulación S2-S4 se proyecta sola.
   ========================================================= */
(function(){
  'use strict';
  function nzz(s){ return String(s == null ? '' : s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').trim(); }

  /* ---------- base de conocimiento por patrón: objetivo + set-up + cue + cuidado + tempo ---------- */
  /* los textos de cada patrón viven en el diccionario; acá solo queda el tempo. Los que escribe el Banco son los cortos (músculo, objetivo, ejecución y cuidado):
     src/shared/i18n/es.tips.js, claves motor.kb.<patrón>.<m|oc|h|n>. Los largos (o|s|c|x, es.motor.js) los usan los tips con IA y la ficha de la biblioteca. */
  function T(k, p){ return (typeof window.jpT === 'function') ? window.jpT(k, p) : k; }
  var KB_TEMPO = {'press_h':'3010', 'press_inc':'3110', 'aper':'3011', 'fondos':'3010', 'pullover':'3011', 'press_v':'2011', 'lateral':'2011', 'delt_post':'2011', 'trap':'1012', 'tracc_v':'2011', 'remo':'2011', 'lumbar':'2012', 'rdl':'3110', 'pmuerto':'2010', 'hip':'2011', 'glute_iso':'2011', 'abduccion':'2011', 'aduccion':'3011', 'sentadilla':'3010', 'prensa':'3110', 'hack':'3110', 'unilat':'2110', 'curl_fem':'3110', 'ext_cuad':'3011', 'gemelo':'2211', 'curl':'3011', 'triceps':'2011', 'triceps_oh':'3011', 'flex_tri':'2011', 'curl_mart':'2011', 'olim_clean':'10X0', 'olim_snatch':'10X0', 'olim_cj':'10X0', 'core_ant':'3011', 'core_flex':'3011', 'rdl_def':'3210', 'bulg_incl':'3110', 'patada_cruz':'3011', 'puente_uni':'3012', 'hiper45':'3110', 'gen':'2011'};
  var KB = {};
  Object.keys(KB_TEMPO).forEach(function(id){
    var e = { id: id, t: KB_TEMPO[id] };
    ['o', 's', 'c', 'x', 'm', 'oc', 'h', 'n'].forEach(function(f){ Object.defineProperty(e, f, { enumerable: true, get: function(){ return T('motor.kb.' + id + '.' + f); } }); });
    KB[id] = e;
  });
  /* ejercicio -> patrón del KB (el primero que coincide) */
  var RX_KB = [
    /* levantamiento olímpico (rol O): técnica de cada gesto */
    [/clean (&|and|y) jerk|cargada y envion/, 'olim_cj'],
    [/snatch|arranque/, 'olim_snatch'],
    [/clean|cargada/, 'olim_clean'],
    [/jerk|envion/, 'olim_cj'],
    [/cruce de cables deltoides|pec deck inverso/, 'delt_post'],
    [/hiperextensiones en banco a 45/, 'hiper45'],
    [/sentadilla en multipower/, 'hack'],
    [/peso muerto rumano con deficit|rumano con deficit/, 'rdl_def'],
    [/bulgara con torso inclinado/, 'bulg_incl'],
    [/patada de gluteo en polea cruzada/, 'patada_cruz'],
    [/puente de gluteo a una pierna|puente de gluteo unilateral/, 'puente_uni'],
    [/press de banca|press banca|bench press|press plano con mancuernas|press de pecho en maquina|press de pecho convergente|floor press/, 'press_h'],
    [/press inclinado|inclinado con barra|press de pecho inclinado/, 'press_inc'],
    [/aperturas|cruce de cables|pec deck|contractor de pecho/, 'aper'],
    [/fondos en paralelas|fondos de triceps/, 'fondos'],
    [/pull-?over/, 'pullover'],
    [/press militar|press de hombros|press arnold|push press|strict press|press lateral alternado/, 'press_v'],
    [/elevaciones laterales|elevacion lateral/, 'lateral'],
    [/pajaro|elevaciones posteriores|cruce de cables deltoides|face pull|deltoide posterior/, 'delt_post'],
    [/encogimientos/, 'trap'],
    [/dominadas|jalon|pull-up/, 'tracc_v'],
    [/remo/, 'remo'],
    [/hiperextension|superman|buenos dias/, 'lumbar'],
    [/peso muerto rumano|rumano/, 'rdl'],
    [/peso muerto/, 'pmuerto'],
    [/hip thrust|puente de gluteo/, 'hip'],
    [/patada de gluteo|extension de cadera|pull-through/, 'glute_iso'],
    [/abduccion|monster walk/, 'abduccion'],
    [/aduccion|copenhagen/, 'aduccion'],
    [/hack squat/, 'hack'],
    [/sentadilla con barra|sentadilla frontal|back squat|front squat/, 'sentadilla'],
    [/prensa/, 'prensa'],
    [/bulgarian|bulgara|zancada|step up|split squat|sentadilla goblet|sentadilla sumo/, 'unilat'],
    [/curl femoral|nordico/, 'curl_fem'],
    [/extension de cuadriceps/, 'ext_cuad'],
    [/gemelos|talones/, 'gemelo'],
    [/(extension|extensiones) (de )?triceps.*(tras nuca|sobre la cabeza|overhead)/, 'triceps_oh'],
    [/flexiones diamante|flexiones cerradas|diamond push|close-grip push/, 'flex_tri'],      /* antes caían en las extensiones de tríceps («extendé hasta bloquear sin sacudir») */
    [/triceps|press frances|press de banca agarre cerrado|patada de triceps/, 'triceps'],
    [/curl martillo|curl con agarre neutro/, 'curl_mart'],
    [/curl/, 'curl'],
    [/rueda abdominal|plancha|pallof|dead bug|bird dog|hollow|woodchopper|copenhagen/, 'core_ant'],
    [/elevacion de piernas|crunch|v-ups|bicicleta abdominal/, 'core_flex']
  ];
  /* tempo de una fila: el que fija la plantilla (fila.tp = ['3210', ...], uno por ejercicio) o el del patrón */
  function tempoFila(fila, k, e){ var t = fila && fila.tp && fila.tp[k]; return t ? String(t) : kbDe(e).t; }
  function kbDe(nombre){
    var n = nzz(nombre);
    for(var i = 0; i < RX_KB.length; i++){ if(RX_KB[i][0].test(n)) return KB[RX_KB[i][1]]; }
    return KB.gen;
  }
  /* lb es protocolo (lo leen el importador y el editor); el texto de la pauta vive en el diccionario (motor.tec.<clave>) */
  var TEC = {
    drop: { lb: 'Drop-set', get tip(){ return T('motor.tec.drop'); } },
    myo: { lb: 'Myo-reps', get tip(){ return T('motor.tec.myo'); } },
    rp: { lb: 'Rest-pause', get tip(){ return T('motor.tec.rp'); } }
  };
  function tempoTxt(t){
    var d = String(t).split('');
    var f = function(x, a, b, c){ return x === '0' ? c : (x === 'X' ? b : x + ' s ' + a); };
    return f(d[0], 'bajada', 'bajada explosiva', 'bajada libre') + ', ' + f(d[1], 'pausa abajo', 'pausa abajo', 'sin pausa abajo') + ', ' + f(d[2], 'subida', 'subida explosiva', 'subida libre') + ', ' + f(d[3], 'pausa arriba', 'pausa arriba', 'sin pausa arriba');
  }

  /* ---------- resolución de ejercicios de la biblioteca ("Nombre ES (Name EN)": se vincula el video solo) ---------- */
  function exLib(nombre){
    var n = nzz(nombre);
    var lista = (typeof S !== 'undefined' && S.exercises) ? S.exercises : [];
    for(var i = 0; i < lista.length; i++){ if(lista[i].es && nzz(lista[i].es) === n) return lista[i]; }
    for(var j = 0; j < lista.length; j++){ if(lista[j].en && nzz(lista[j].en) === n) return lista[j]; }
    for(var k = 0; k < lista.length; k++){ if((lista[k].alias || []).some(function(a){ return nzz(a) === n; })) return lista[k]; }      /* nombre anterior (p. ej. «tumbado» → «acostado») */
    return null;
  }
  function etiquetaEj(nombre){
    var e = exLib(nombre);
    if(!e) return nombre;
    /* v102: un paréntesis dentro del inglés («Long-Stride Lunge (glute bias)») rompía el nombre al leerlo de vuelta (sin biblioteca, sin video y con otro grupo muscular) */
    var en = String(e.en || '').replace(/\s*\([^)]*\)/g, '').trim();
    return e.es + ((en && nzz(en) !== nzz(e.es)) ? ' (' + en + ')' : '');
  }

  /* ---------- una fila de sesión: rol, ejercicio(s), dosis intermedio / avanzado ---------- */
  /* dosis: "SxR|RIR|Rest|tec"; en bisets/trisets "SxR1/R2|RIR1/RIR2|Rest|tec"; roles O levantamiento olímpico (series rectas, justo después de la entrada en calor) · F fuerza · H hipertrofia · A aislamiento · B biset · T triset · C core · M cierre metabólico */
  function R(rol, ej, i, a, o){ var r = { rol: rol, ej: ej, i: i, a: a }; if(o){ for(var k in o) r[k] = o[k]; } return r; }
  function partesDosis(s){
    /* "4/3x8/12": cada estación de un biset conserva SUS series (el volumen semanal no cambia al agrupar); sets = la primera, setsL = una por estación */
    var p = String(s || '').split('|'), m = /^(\d+(?:\s*\/\s*\d+)*)\s*x\s*(.+)$/i.exec((p[0] || '').trim()) || [];
    var setsL = m[1] ? String(m[1]).split('/').map(function(x){ return parseInt(x, 10) || 3; }) : [3];
    return { sets: setsL[0], setsL: setsL, reps: String(m[2] || '10').split('/').map(function(x){ return x.trim(); }), rir: String(p[1] == null ? '1' : p[1]).split('/').map(function(x){ return x.trim(); }), rest: parseInt(p[2], 10) || 90, tec: (p[3] || '').trim() };
  }
  function nombreCorto(n){ return String(n).replace(/\s*\(.*\)\s*$/, ''); }
  function minBloque(sets, estaciones, rest){ return Math.max(4, Math.round(sets * (estaciones * 45 + rest) / 60 + 2)); }
  var TAG = { O: 'FUERZA', F: 'FUERZA', H: 'HIPERTROFIA', B: 'HIPERTROFIA', T: 'HIPERTROFIA', A: 'ACCESORIO', M: 'FINISHER', K: 'CARDIO', C: 'CORE' };
  var PREF = { O: 'Olímpico', F: 'Fuerza principal', H: 'Hipertrofia', A: 'Accesorios', M: 'Finisher', K: 'Cardio', C: 'Core' };

  function porNivel(x, av){ return Array.isArray(x) ? (av && x[1] != null ? x[1] : x[0]) : x; }

  /* bloque libre (finisher metabólico o cardio): el coach escribe las líneas tal cual; se usa para lo que no es series x repeticiones.
     fila.fin = { tag, t, i: { min, l: [líneas] }, a: { min, l } (opcional), obj: texto | [i, a], tips: [texto | [i, a]] }
     Las líneas no llevan "NxM" (el importador las convertiría en una dosis de fuerza) y los tips no empiezan con número. */
  function textoEspecial(n, fila, niv){
    var pro = niv === 'pro', av = niv === 'avanzado' || pro, f = fila.fin, v = (pro && f.p) ? f.p : ((av && f.a) ? f.a : f.i);
    var L = ['[BLOQUE ' + n + '] [' + (f.tag || TAG[fila.rol]) + '] ' + f.t + ' (' + v.min + ' MIN)'];
    v.l.forEach(function(l){ L.push(l); });
    L.push('[OBJETIVO FISIOLÓGICO]'); L.push(porNivel(f.obj, av));
    L.push('[COACHING TIPS & ESTRATEGIA]');
    (f.tips || []).forEach(function(t){ L.push(porNivel(t, av)); });
    return { txt: L.join('\n'), sets: 0, grupos: [], mins: v.min };
  }

  /* ---------- dosis del bloque en una línea: por qué esa cantidad de series y cuándo subir el peso ----------
     Los textos viven en el diccionario (motor.ped.* en src/shared/i18n/es.pedagogia.js y en.pedagogia.js); acá solo se calculan los números reales del bloque y se arma el texto con jpT().
     Sin "NxM" dentro del texto (el importador lo leería como una dosis). Los rótulos (motor.lbl.*) los reconocen las listas de exclusión del Builder. */
  /* ejercicios que se hacen de a un lado por vez: su dosis es SIEMPRE por lado (cada serie = un lado y después el otro). Una sola regla para todas las plantillas, el editor del Banco y los swaps. */
  var RX_UNILATERAL = /a una (pierna|mano|brazo)|unilateral|bulgar|bulgarian|split squat|step ?up|step ?down|pistol|zancada|plancha lateral|pallof|dead bug|bird dog|copenhagen|patada de (gluteo|triceps)|elevaci(on|ones) laterales?.*polea|woodchop|lenador|curl concentrado|curl femoral de pie|abduccion de cadera (en polea|acostada)/;
  function esUnilateral(nombre){ return RX_UNILATERAL.test(nzz(String(nombre).replace(/\s*\(.*\)\s*$/, ''))); }
  /* PROTOCOLO (no es copy): la dosis del bloque "3x10-12 por lado" la lee jpDosisCanon y el importador; no cambia con el idioma. El texto explicativo sí usa T('motor.ped.lado.sufijo'). */
  var SUFIJO_LADO = ' por lado';
  function conLado(nombre, reps){
    var r = String(reps == null ? '' : reps).trim();
    return (r && esUnilateral(nombre) && !/por\s+(lado|pierna|brazo)/i.test(r)) ? r + SUFIJO_LADO : r;
  }
  function rangoRepsTxt(reps){
    var s = String(reps == null ? '' : reps).trim(), m = /^(\d+)(?:\s*[-–]\s*(\d+))?/.exec(s);
    if(!m) return { lo: 0, hi: 0, tiempo: false, lado: false, txt: s, entre: s };
    var lado = /por\s+(lado|pierna|brazo)/i.test(s), tiempo = /^\d+(?:\s*[-–]\s*\d+)?\s*(?:s|seg|segundos)\b/i.test(s);
    var lo = parseInt(m[1], 10), hi = parseInt(m[2] || m[1], 10);
    return { lo: lo, hi: hi, tiempo: tiempo, lado: lado, txt: lo === hi ? String(lo) : T('motor.ped.rango', { lo: lo, hi: hi }), entre: lo === hi ? String(lo) : T('motor.ped.entre', { lo: lo, hi: hi }) };
  }
  /* SERIES DE APROXIMACIÓN (solo los básicos) y POR QUÉ ESTA CANTIDAD DE SERIES, que arranca con la cantidad real y cierra con la regla para progresar */
  function lineasPedagogia(fila, d, ejs){
    var L = [], rol = fila.rol, rr = rangoRepsTxt(conLado(ejs[0], d.reps[0])), multi = ejs.length > 1;
    var sube = rol === 'O' ? '' : T('motor.ped.sube.' + (rr.tiempo ? 'tiempo' : (sinPeso(ejs[0]) ? 'pc' : 'reps')), { hi: rr.hi || rr.txt, lado: rr.lado ? T('motor.ped.lado.sufijo') : '' });
    var p = { sets: d.sets, musculo: musculoDe(ejs[0]), reps: d.reps[0] };
    if(fila.prog && rol === 'C' && !multi){ L.push(T('motor.lbl.porque') + ': ' + T('motor.ped.porque.C.prog', { sets: d.sets }) + ' ' + fila.prog); return L; }      /* v97: core medible con su regla de progresión */
    if(!multi && T('motor.ped.aprox.' + rol) !== 'motor.ped.aprox.' + rol) L.push(T('motor.lbl.aprox') + ': ' + T('motor.ped.aprox.' + rol) + (rr.lado ? T('motor.ped.aprox.lado') : ''));
    if(multi && rol !== 'C') L.push(dosisMultiTip(ejs.map(function(e, k){ return d.setsL[k] != null ? d.setsL[k] : d.sets; })));
    else L.push(T('motor.lbl.porque') + ': ' + T('motor.ped.porque.' + rol, p) + (rr.lado ? T('motor.ped.lado.serie') : '') + (rol === 'C' || !sube ? '' : ' ' + sube));
    return L;
  }
  /* la dosis de un biset / triset: series de cada estación */
  function dosisMultiTip(sl){
    var parejas = sl.every(function(x){ return x === sl[0]; });
    return T('motor.lbl.porque') + ': ' + (parejas ? T('motor.ped.porque.BT', { sets: sl[0] }) : T('motor.ped.porque.BT.distintas', { series: unir(sl) })) + ' ' + T('motor.ped.sube.multi');
  }
  function unir(l){ l = l.map(String); return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' ' + T('motor.ped.y') + ' ' + l[l.length - 1]; }
  /* músculo de un ejercicio en palabras: el del patrón o, si no hay patrón, el grupo de la biblioteca */
  function musculoDe(nombre){
    var m = kbDe(nombre).m, l = m ? null : exLib(nombre), g = l ? String(l.grupo === 'Brazos' ? (l.patron || l.grupo) : (l.grupo || '')).toLowerCase() : '';
    return m || (g === 'piernas/glúteos' ? T('motor.ped.musculo.piernas') : g) || T('motor.ped.musculo.def');
  }
  /* objetivo del bloque: una línea con el estímulo y para qué */
  function objetivoCorto(rol, ejs){
    if(ejs.length < 2){ var o = kbDe(ejs[0]); return o === KB.gen ? T('motor.obj.gen', { musculo: musculoDe(ejs[0]) }) : o.oc; }
    if(rol === 'C') return T('motor.obj.core');
    var v = {}, ms = [];
    ejs.forEach(function(e){ var m = musculoDe(e); if(!v[m]){ v[m] = 1; ms.push(m); } });
    return T('motor.obj.multi', { musculos: ms.some(function(m){ return / (y|e) /.test(m); }) ? ms.join(' + ') : unir(ms) });
  }
  /* NOTA DEL DÍA: la que escribió el coach, sin lo que ya dicen la transición y las series por estación. Se corta por oración entera (la primera va siempre completa) */
  var RX_NOTA_REPETIDA = /^(en las? (dos )?rondas? que sobran? |mientras uno trabaja, el otro descansa|(antagonistas )?sin pausa entre |antagonistas sin pausa)/i;
  function notaCorta(x, multi){
    var os = String(x || '').trim().match(/[^.!?]+(?:[.!?]+(?=\s|$)|[.!?]+(?=\S)[^.!?]*)*[.!?]*(?:\s|$)/g) || [String(x || '')], out = [], n = 0;
    os = os.map(function(o){ return o.trim(); }).filter(Boolean);
    if(multi) os = os.filter(function(o, k){ return k === 0 || !RX_NOTA_REPETIDA.test(o); });
    for(var k = 0; k < os.length; k++){ var w = os[k].split(/\s+/).length; if(k && n + w > 28) break; out.push(os[k]); n += w; }
    return out.join(' ');
  }
  /* ejercicio con el peso del cuerpo: no hay kilos que subir ni bajar */
  function sinPeso(nombre){ var l = exLib(nombre); return kbDe(nombre).id === 'flex_tri' || !!(l && l.equipo === 'Peso corporal'); }
  /* técnica de intensidad: con el peso del cuerpo no hay carga que bajar, así que se sigue con una versión más fácil y con un tope claro */
  function tecnicaTip(tec, nombre){
    var pc = tec === 'drop' && sinPeso(nombre) && (kbDe(nombre).id === 'flex_tri' ? 'flex' : 'pc');
    return pc ? T('motor.tec.drop.' + pc) : TEC[tec].tip;
  }
  /* v97 · core medible de Bodybuilding: isometrías por tiempo y transportes por metros van sin tempo ni RIR */
  function sinTempoRir(fila, reps, rir){
    if(!fila || !fila.jp26 || fila.rol !== 'C') return false;
    return String(rir == null ? '' : rir).trim() === '' || /^\d+(?:\s*[-–]\s*\d+)?\s*(?:s|seg|segundos|m|metros)\b/i.test(String(reps || '').trim());
  }
  function transicionTip(rest){ return 'TRANSICIÓN: ' + T('motor.ped.trans', { rest: rest }); }
  function porEstacionTip(sl){ return 'SERIES POR ESTACIÓN: ' + sl.map(function(s, k){ return 'A' + (k + 1) + ' ' + s; }).join(' · ') + '. ' + T('motor.ped.sobran'); }

  /* texto de un bloque; devuelve { txt, sets, grupos:[{ej,sets}] } */
  function textoBloque(n, fila, niv, esPrimeroFuerza){
    if(fila.fin) return textoEspecial(n, fila, niv);
    var pro = niv === 'pro', av = niv === 'avanzado' || pro, d = partesDosis(pro && fila.p ? fila.p : (av ? (fila.a || fila.i) : fila.i));
    var ejs = [].concat(av && fila.ea ? fila.ea : fila.ej);
    var multi = ejs.length > 1, nombresCortos = ejs.map(nombreCorto);
    var titulo = (fila.rol === 'B' ? 'Hipertrofia – Biset ' : (fila.rol === 'T' ? 'Hipertrofia – Triset ' : (fila.rol === 'C' ? 'Core – ' : (PREF[fila.rol] || 'Hipertrofia') + ' – '))) + nombresCortos.join(' + ');
    var setsDe = function(k){ return (d.setsL && d.setsL[k] != null) ? d.setsL[k] : d.sets; };
    var setsMax = Math.max.apply(null, ejs.map(function(e, k){ return setsDe(k); }));
    var mins = minBloque(setsMax, ejs.length + ejs.filter(esUnilateral).length, d.rest);      /* un ejercicio por lado dura el doble */
    var L = ['[BLOQUE ' + n + '] [' + TAG[fila.rol] + '] ' + titulo + ' (' + mins + ' MIN)'];
    var tecTxt = d.tec && TEC[d.tec] ? ' | ' + TEC[d.tec].lb : '';
    ejs.forEach(function(e, k){
      var reps = conLado(e, d.reps[k] != null ? d.reps[k] : d.reps[d.reps.length - 1]), rir = d.rir[k] != null ? d.rir[k] : d.rir[d.rir.length - 1];
      var dosis = sinTempoRir(fila, reps, rir) ? setsDe(k) + 'x' + reps : setsDe(k) + 'x' + reps + ' | Tempo ' + tempoFila(fila, k, e) + ' | RIR ' + rir + (k === ejs.length - 1 ? tecTxt : '');
      L.push((multi ? 'A' + (k + 1) + '. ' : '') + etiquetaEj(e));
      L.push(dosis);
    });
    L.push('Rest ' + d.rest + 's');
    /* pautas cortas: objetivo en una línea, la nota del día, la dosis, ejecución y cuidado por ejercicio y una sola transición. El tempo va en su renglón TEMPO (en un biset lo pasa el importador) */
    L.push('[OBJETIVO FISIOLÓGICO]'); L.push(objetivoCorto(fila.rol, ejs));
    L.push('[COACHING TIPS & ESTRATEGIA]');
    if(fila.n) [].concat(fila.n).forEach(function(x){ L.push('NOTA DEL DÍA: ' + notaCorta(porNivel(x, av), multi)); });
    lineasPedagogia(fila, d, ejs).forEach(function(x){ L.push(x); });
    ejs.forEach(function(e, k){
      var kb = kbDe(e), id = multi ? 'A' + (k + 1) + ' · ' : '';
      L.push(id + 'EJECUCIÓN: ' + (!multi && fila.h ? fila.h : kb.h)); L.push(id + 'CUIDADO: ' + (!multi && fila.c ? fila.c : kb.n));      /* v97: pautas propias de un core medible */
    });
    if(!multi){
      var tp0 = tempoFila(fila, 0, ejs[0]);
      if(!sinTempoRir(fila, conLado(ejs[0], d.reps[0]), d.rir[0])) L.push('TEMPO: Tempo ' + tp0 + ' (' + tempoTxt(tp0) + ')');
      if(fila.rol === 'F' && av) L.push('TOP SET + BACK-OFF: La primera serie va pesada, a RIR 1. En las siguientes bajá 5-8% la carga y quedate en RIR ' + (fila.tope ? '1' : '0-1') + '.');      /* v97: Bodybuilding avanzado, básicos con tope RIR 1 */
    } else {
      var sl = ejs.map(function(e, k){ return setsDe(k); });
      if(sl.some(function(x){ return x !== sl[0]; })) L.push(porEstacionTip(sl));
      L.push(transicionTip(d.rest));
    }
    if(av && d.tec && TEC[d.tec]) L.push(tecnicaTip(d.tec, ejs[ejs.length - 1]));
    /* v97 · Bodybuilding (jp26): un desafío medible por semana en el básico del día 1 y densidad en el último biset del día (solo texto: la dosis no cambia) */
    if(fila.desafio) L.push('DESAFÍO DE LA SEMANA: S2, igualá las repeticiones de S1 con 2,5 kg más. S3, ' + (fila.desafio === 'av' ? 'en el Top Set' : 'en la primera serie') + ', hacé una repetición más que en S2.');
    if(fila.dens && multi) L.push('DENSIDAD: en S2 y S3 descansá 15 s menos al cerrar cada ronda, con el mismo peso y las mismas repeticiones.');
    var grupos = ejs.map(function(e, k){ var x = exLib(e); return { ej: e, grupo: x ? x.grupo : '', patron: x ? x.patron : '', sets: setsDe(k) }; });
    return { txt: L.join('\n'), sets: ejs.reduce(function(a, e, k){ return a + setsDe(k); }, 0), grupos: grupos, mins: mins };
  }

  /* ---------- entrada en calor específica por tipo de día: movilidad + activación + potenciación (7 min; carrera y cuerpo completo, 10) ---------- */
  /* los ejercicios de cada entrada en calor (nombre de la biblioteca + cantidad) quedan acá; el objetivo y las dos pautas viven en el diccionario (motor.wu.<tipo>.obj / tip0 EJECUCIÓN / tip1 CUIDADO).
     v93: textos cortos y sin minutos en el rótulo: la app del alumno descarta las líneas del tipo «MOVILIDAD (primeros 2 minutos): …». Las series de aproximación las explica el primer bloque de trabajo. */
  /* 2026-11: las de Bodybuilding (push, pull, upper, legs, glute) pasan de 6 ejercicios y 10 minutos a 4 ejercicios y 7 minutos —uno de movilidad, dos de activación y uno de
     potenciación—: las sesiones ya son largas y las series de aproximación del primer ejercicio terminan de preparar el patrón. La de carrera (run) y la de cuerpo completo (full) no cambian. */
  var WU_ITEMS = {
    push: ['Rotación torácica en cuadrupedia x 6 por lado', 'Apertura de banda x 15', 'Rotación externa manguito rotador x 12 por lado', 'Flexiones de brazos x 8 con pausa de 1 segundo abajo'],
    pull: ['Rotación torácica en cuadrupedia x 6 por lado', 'Retracciones escapulares colgado x 10', 'Face Pull con cuerda x 15', 'Remo invertido / Australian Pull-up x 8'],
    upper: ['Rotación torácica en cuadrupedia x 6 por lado', 'Apertura de banda x 15', 'Face Pull con cuerda x 15', 'Flexiones de brazos x 8'],
    legs: ['Cambio de cadera 90/90 x 5 por lado', 'Puente de glúteo con banda x 12', 'Sentadilla goblet x 8 con pausa de 2 segundos abajo', 'Zancada inversa x 5 por lado'],
    glute: ['Cambio de cadera 90/90 x 5 por lado', 'Puente de glúteo con banda x 15', 'Abducción caminando con banda x 10 por lado', 'Peso muerto rumano a una pierna x 6 por lado'],
    olim: ['Cambio de cadera 90/90 x 5 por lado', 'Rotación torácica en cuadrupedia x 6 por lado', 'Apertura de banda x 15', 'Sentadilla goblet x 8 con pausa de 2 segundos abajo'],
    run: ['Cambio de cadera 90/90 x 6 por lado', 'Puente de glúteo con banda x 15', 'Abducción caminando con banda x 12 por lado', 'Zancada inversa x 8 por lado', 'Dead bug x 8 por lado', 'Carrera suave x 6 min con 4 aceleraciones de 15 s al final'],
    full: ['Cambio de cadera 90/90 x 5 por lado', 'Rotación torácica en cuadrupedia x 8 por lado', 'Puente de glúteo con banda x 12', 'Sentadilla goblet x 10', 'Retracciones escapulares colgado x 10', 'Rotación externa manguito rotador x 12 por lado', 'Dead bug x 8 por lado']
  };
  /* minutos de cada entrada en calor (los suma la duración estimada de la sesión) */
  var WU_MIN = { push: 7, pull: 7, upper: 7, legs: 7, glute: 7, olim: 7, run: 10, full: 10 };
  var WU = {};
  Object.keys(WU_ITEMS).forEach(function(k){
    var w = { items: WU_ITEMS[k] };
    Object.defineProperty(w, 'obj', { enumerable: true, get: function(){ return T('motor.wu.' + k + '.obj'); } });
    Object.defineProperty(w, 'tips', { enumerable: true, get: function(){ return [T('motor.wu.' + k + '.tip0'), T('motor.wu.' + k + '.tip1')]; } });
    WU[k] = w;
  });
  /* v97 · plantillas de mujer: sin «colgado» en la entrada en calor (la activación escapular va con banda) */
  var WU_FEM = { 'Retracciones escapulares colgado x 10': 'Apertura de banda x 15' };
  function textoWarmup(n, tipo, etiqueta, fem){
    var W = WU[tipo], L = ['[BLOQUE ' + n + '] [WARM-UP] Entrada en calor · ' + etiqueta + ' (' + (WU_MIN[tipo] || 10) + ' MIN)'];
    var items = W.items.map(function(x){ return (fem && WU_FEM[x] && W.items.indexOf(WU_FEM[x]) < 0) ? WU_FEM[x] : x; });
    items.forEach(function(x){ var m = /^(.*?)\s+x\s+(.+)$/.exec(x); L.push('- ' + (m ? etiquetaEj(m[1]) + ' x ' + m[2] : x)); });
    L.push('[OBJETIVO FISIOLÓGICO]'); L.push(W.obj);
    L.push('[COACHING TIPS & ESTRATEGIA]');
    W.tips.forEach(function(x){ L.push(x); });
    return L.join('\n');
  }

  /* registros que llenan los archivos de días (src/coach/banco/1x-*.js) y arma 20-armado.js */
  var D = {}, ESTR = [];

  /* ---------- v98 · formato editable de las plantillas de Bodybuilding (12-dias-masculino.js y 13-dias-femenino.js) ----------
     Cada sesión se escribe como un objeto legible y PB.sesion la traduce a las filas del motor (R). El generador, las claves de cargas y la progresión por semana no cambian.
       PB.sesion('M_PUSH', {
         corto: 'PUSH', nombre: 'Push', titulo: 'Push · Pecho, Hombros y Tríceps', calentamiento: 'push', chips: ['Empuje', 'Pecho + hombro + tríceps'],
         foco: 'Qué se busca en el día, en un párrafo.',
         bloques: [
           { tipo: 'principal', ej: 'Press de banca plano con barra', series: 4, reps: '5-7', rir: 1, descanso: 180, nota: 'Texto para el alumno.', avanzado: { series: 5 } },
           { tipo: 'biset', ej: ['Press inclinado con mancuernas', 'Elevaciones laterales con mancuernas'], series: 3, reps: ['8-10', '12-15'], rir: 1, descanso: 90,
             tempo: ['3110', ''], avanzado: { series: 4, rir: [1, '0-1'], tecnica: 'drop' } },
           { tipo: 'core' },                      el core de la semana: el armado lo pone en 2 días (los demás días este renglón no aparece)
           { tipo: 'cardio', cardio: 'bici' }     cardio OPCIONAL y tradicional (11-finishers.js: bici, biciZ2, cinta o remo); el armado lo deja en 2 días como máximo
         ] });
     tipo: principal (el básico del día, series rectas) · compuesto · aislamiento · biset · triset · core · cardio.
     series / reps / rir: un valor para todo el bloque o una lista por estación ([4, 3] = 4 series de A1 y 3 de A2). descanso en segundos.
     avanzado: solo lo que cambia en el nivel avanzado (series, reps, rir, descanso, tecnica: 'drop', ej); lo que no se escribe queda igual que en intermedio.
     soloAvanzado / soloIntermedio: el bloque existe solo en ese nivel · solo: ['f4'] = solo en esa plantilla (género + días).
     ejecucion / cuidado: reemplazan las pautas de la biblioteca (solo en bloques de un ejercicio).
     recto: true = ese compuesto o aislamiento va en series rectas (el armado no lo junta en un biset). */
  var ROL_BB = { principal: 'F', compuesto: 'H', aislamiento: 'A', biset: 'B', triset: 'T', core: 'C', cardio: 'M' };
  function listaBB(x){ return Array.isArray(x) ? x : [x]; }
  function dosisBB(b){
    return listaBB(b.series).join('/') + 'x' + listaBB(b.reps).join('/') + '|' + listaBB(b.rir == null ? 1 : b.rir).join('/') + '|' + (b.descanso || 90) + (b.tecnica ? '|' + b.tecnica : '');
  }
  function sesion(id, s){
    var filas = (s.bloques || []).map(function(b, k){
      var rol = ROL_BB[b.tipo];
      if(!rol) throw new Error('Plantilla ' + id + ', bloque ' + (k + 1) + ': tipo desconocido «' + b.tipo + '»');
      if(rol === 'C') return R('C', 'Core de la semana', '2x10|1|45');
      if(rol === 'M'){
        var F = window.__jpPB && window.__jpPB.FIN && window.__jpPB.FIN[b.cardio];
        if(!F) throw new Error('Plantilla ' + id + ': cardio desconocido «' + b.cardio + '»');
        return R('M', null, null, null, { fin: F, cardio: b.cardio });
      }
      var av = {}; Object.keys(b).forEach(function(x){ av[x] = b[x]; }); Object.keys(b.avanzado || {}).forEach(function(x){ av[x] = b.avanzado[x]; });
      var o = {};
      if(b.nota) o.n = b.nota;
      if(b.tempo) o.tp = listaBB(b.tempo);
      if(b.avanzado && b.avanzado.ej) o.ea = b.avanzado.ej;
      if(b.soloAvanzado) o.soloA = 1;
      if(b.soloIntermedio) o.soloI = 1;
      if(b.solo) o.solo = b.solo;
      if(b.ejecucion) o.h = b.ejecucion;
      if(b.cuidado) o.c = b.cuidado;
      if(b.recto) o.recto = 1;
      return R(rol, b.ej, dosisBB(b), dosisBB(av), o);
    });
    D[id] = { short: s.corto, label: s.nombre, title: s.titulo, wu: s.calentamiento, chips: s.chips || [], foco: s.foco || '', filas: filas, v98: 1 };
    return D[id];
  }
  /* matriz género x frecuencia: qué sesiones lleva cada plantilla (las mismas en intermedio y avanzado: el salto de nivel está en la dosis de cada bloque) */
  function plantillaBB(o){ ESTR.push({ g: o.genero, f: o.dias.length, est: o.estructura, dias: o.dias, res: o.resumen, core: o.core || null, v98: 1 }); }      /* v103: core = método de core de cada día (C1…C4, HC1…HC3) o null */

  window.__jpPB = { transicionTip: transicionTip, porEstacionTip: porEstacionTip, dosisMultiTip: dosisMultiTip, objetivoCorto: objetivoCorto, notaCorta: notaCorta, tempoTxt: tempoTxt, KB: KB, kbDe: kbDe, R: R, textoBloque: textoBloque, textoWarmup: textoWarmup, exLib: exLib, etiquetaEj: etiquetaEj, partesDosis: partesDosis, TEC: TEC, nzz: nzz, D: D, ESTR: ESTR, WU: WU,
    sesion: sesion, plantillaBB: plantillaBB, dosisBB: dosisBB,
    minBloque: minBloque, WU_MIN: WU_MIN, nombreCorto: nombreCorto, PREF: PREF, TAG: TAG, tempoFila: tempoFila, esUnilateral: esUnilateral, conLado: conLado };
})();

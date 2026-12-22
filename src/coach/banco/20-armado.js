/* =========================================================
   PLANTILLAS BASE COACH JP · matriz, armado y asignación
   Las sesiones viven en 12-dias-masculino.js y 13-dias-femenino.js (PB.D) y la matriz género x frecuencia en PB.ESTR.
   Acá se cruzan con los niveles, se escribe cada sesión como texto de "Redacción libre" y se pasa por el importador.
   ========================================================= */
(function(){
  'use strict';
  var PB = window.__jpPB; if(!PB) return;
  var D = PB.D, ESTR = PB.ESTR;

  var NIVELES = [
    { k: 'intermedio', lb: 'Desarrollo-Intermedio',
      res: 'Trabajás a RIR 1-2 en los básicos y RIR 1 en los aislamientos, con progresión de carga: S1 base, S2 y S3 con más kilos y S4 descarga. Sesiones de hasta 60 minutos en la versión estándar y hasta 90 con el cardio: entrada en calor de 7 minutos, básico pesado con descanso completo, bisets en una sola estación y, por semana, core obligatorio de 2 a 3 días con un método distinto cada día y cardio opcional (bicicleta, cinta o remo) en 2 como máximo.',
      suf: ' Trabajás a RIR 1-2 en los básicos y RIR 1 en los aislamientos: subí la carga solo cuando completes todas las series en el techo del rango de repeticiones.',
      meso: 'Mesociclo de 4 semanas: S1 de adaptación a RIR 2-3 (RPE 7-8), S2 y S3 a RIR 1-2 (nunca al fallo) con sobrecarga progresiva de kilos (S1 base, S2 +2,5%, S3 +5%) y S4 descarga activa (una serie menos, RIR 3-4). Los ejercicios se repiten las 4 semanas: progresan la carga y las repeticiones.' },
    { k: 'avanzado', lb: 'Avanzado / Élite',
      res: 'Volumen de élite: la semana 1 arranca en RIR 1-2, la 2 va a RIR 1 y la 3 es el pico, con los básicos siempre en RIR 1 y el fallo técnico (RIR 0) solo en la última serie de los aislamientos. Las mismas sesiones que el intermedio con una serie más en los básicos y en los cierres, variantes de más carga o palanca (peso muerto convencional o sumo, dominadas con carga, zancada con déficit) y drop-set solo en la última serie de los aislamientos; básicos con descansos largos. Sesiones de 58 a 66 minutos en la versión estándar y hasta 90 con el cardio, entrada en calor de 7 minutos, core obligatorio de 2 a 3 días con un método distinto cada día y cardio opcional (bicicleta, cinta o remo) en 2 como máximo.',
      suf: ' Nivel avanzado / élite: los básicos nunca bajan de RIR 1 y los aislamientos llegan a RIR 0-1, con el 0 solo en la última serie (las de aproximación no cuentan; la semana 1 arranca en RIR 1-2 y los posturales como el face pull nunca van al fallo). Técnica de intensidad solo en aislamientos y descansos largos en los básicos para sostener la carga.',
      meso: 'Mesociclo de 4 semanas para atleta avanzado: S1 de adaptación a RIR 1-2 (RPE 8-9), S2 a RIR 1 y S3 de pico con más kilos (+2,5 a 5%): los básicos se quedan en RIR 1 y el fallo técnico va solo en la última serie de los aislamientos; los posturales (face pull, rotadores) siempre a RIR 1-2; S4 descarga activa (una serie menos por ejercicio, RIR 3-4).' }
  ];
  var GEN = { m: 'Masculino', f: 'Femenino' };

  function armarLista(){
    var out = [];
    ESTR.forEach(function(e){
      NIVELES.forEach(function(n){
        /* el nivel avanzado / élite puede traer sesiones propias (15-elite.js: ESTR.diasA / estA / resA); el intermedio usa siempre las compartidas */
        var av = n.k === 'avanzado' && e.diasA, est = av && e.estA ? e.estA : e.est, res = av && e.resA ? e.resA : e.res;
        var t = { id: 'jp26_' + e.g + e.f + '_' + (n.k === 'avanzado' ? 'a' : 'i'), g: e.g, gen: GEN[e.g], f: e.f, niv: n.k, nivLb: n.lb, est: est,
          nombre: 'Bodybuilding · ' + GEN[e.g] + ' · ' + e.f + ' días · ' + n.lb, meso: n.meso, suf: n.suf, dias: av ? e.diasA : e.dias };
        if(e.v98) t.v98 = 1;      /* v98: plantilla del formato editable (PB.plantillaBB) */
        if(e.core) t.core = e.core;      /* v103: método de core de cada día */
        var logica = ' Lógica de cada sesión: el básico de fuerza va en series rectas con descanso completo y la hipertrofia y los accesorios en bisets de una sola estación (una máquina, una polea o un banco con las mancuernas al lado), sin cruzar la sala.';
        if(e.v98){
          /* v98: el volumen semanal del resumen se calcula de los días armados (EST.volumen), así nunca queda desfasado de las series reales al editar una sesión */
          (function(t, base){
            var cache = null;
            Object.defineProperty(t, 'resumen', { enumerable: true, get: function(){ if(cache == null){ var v = ''; try{ v = volumenTexto(t); }catch(err){ v = ''; } cache = base[0] + (v ? ' ' + v : '') + base[1]; } return cache; } });
          })(t, [est + '. ' + res, ' ' + n.res + logica]);
        } else t.resumen = est + '. ' + res + ' ' + n.res + logica;
        out.push(t);
      });
    });
    return out;
  }
  /* v98 · «Volumen semanal en series efectivas (intermedio): glúteo 23, cuádriceps 10, …» con los números de EST.volumen sobre los días armados */
  var VOL_ORDEN = { f: ['Glúteo', 'Cuádriceps', 'Isquios', 'Gemelos', 'Espalda', 'Hombro lateral', 'Hombro posterior', 'Pecho', 'Bíceps', 'Tríceps', 'Core'],
                    m: ['Pecho', 'Espalda', 'Cuádriceps', 'Isquios', 'Glúteo', 'Gemelos', 'Hombro lateral', 'Hombro posterior', 'Bíceps', 'Tríceps', 'Core'] };
  var VOL_LB = { 'Glúteo': 'glúteo', 'Cuádriceps': 'cuádriceps', 'Isquios': 'isquiotibiales', 'Gemelos': 'gemelo', 'Espalda': 'espalda', 'Hombro lateral': 'hombro lateral',
                 'Hombro posterior': 'hombro posterior', 'Pecho': 'pecho', 'Bíceps': 'bíceps', 'Tríceps': 'tríceps', 'Core': 'core' };
  function volumenTexto(t){
    if(!PB.EST || !PB.EST.volumen) return '';
    var v = {}; PB.EST.volumen(construirDias(t), t.g, t.niv).forEach(function(x){ v[x.g] = x.v; });
    var partes = VOL_ORDEN[t.g].filter(function(g){ return v[g] > 0; }).map(function(g){ return VOL_LB[g] + ' ' + v[g]; });
    return partes.length ? 'Volumen semanal en series efectivas (' + t.niv + '): ' + partes.join(', ') + '.' : '';
  }
  var LISTA = armarLista();

  /* ---------- hipertrofia y accesorios en bisets ----------
     Lógica del Banco: los básicos de fuerza (rol F y los compuestos pesados: hasta 8 repeticiones con 120 s de descanso o más, o 150 s o más) van en SERIES RECTAS con descanso completo;
     el trabajo de hipertrofia y los accesorios (roles H y A) se agrupa en BISETS lógicos por día y grupo muscular: pecho con espalda, hombro con tríceps, espalda con bíceps,
     cuádriceps con isquios, glúteo con cuádriceps o isquios, gemelo con cualquier grupo de pierna. Reglas que no se rompen:
       · mismo número de series en las dos estaciones (se toma la mayor y no se emparejan filas que difieran en más de una serie, así el volumen por grupo casi no cambia);
       · nada de dos máquinas o poleas seguidas (estación compatible según jpEstacionCompat, la misma regla que la logística de sala);
       · los bisets que ya trae el día (cierres de brazos, hombro, glúteo, pierna y gemelo) y el core no se tocan; lo que queda impar queda en serie recta;
       · descanso de la ronda = promedio de las dos estaciones (entre 60 y 120 s); la técnica de intensidad (drop-set) queda en la segunda estación. */
  var AFIN = { 'Pecho|Espalda': 3, 'Espalda|Bíceps': 3, 'Hombro lateral|Tríceps': 3, 'Hombro anterior|Tríceps': 3, 'Hombro posterior|Bíceps': 2, 'Pecho|Tríceps': 2, 'Pecho|Hombro lateral': 2, 'Espalda|Hombro lateral': 1,
    'Espalda|Hombro posterior': 2, 'Cuádriceps|Isquios': 3, 'Glúteo|Cuádriceps': 3, 'Glúteo|Isquios': 3, 'Gemelos|Cuádriceps': 2, 'Gemelos|Isquios': 2, 'Gemelos|Glúteo': 2, 'Hombro lateral|Hombro posterior': 2, 'Bíceps|Tríceps': 3, 'Hombro anterior|Hombro lateral': 2 };
  function afinidad(g1, g2){ return AFIN[g1 + '|' + g2] || AFIN[g2 + '|' + g1] || 0; }
  function nombreDe(fila, av){ return [].concat(av && fila.ea ? fila.ea : fila.ej); }
  function grupoDe(nombre){ try{ return (PB.EST && PB.EST.infoEj) ? (PB.EST.infoEj(nombre).g || '') : ''; }catch(e){ return ''; } }
  function estacionOk(n1, n2){
    try{
      /* dos ejercicios guiados (máquina o polea) seguidos chocan: el biset obliga a ocupar dos estaciones de máquina; siempre al menos uno libre (mancuerna, barra, banda) */
      var t1 = PB.EST.infoEj(n1).t, t2 = PB.EST.infoEj(n2).t;
      if((t1 === 'M' || t1 === 'P') && (t2 === 'M' || t2 === 'P')) return false;
      if(typeof jpEstacion !== 'function' || typeof jpEstacionCompat !== 'function') return true;
      var e1 = PB.exLib(n1), e2 = PB.exLib(n2); if(!e1 || !e2) return true;
      return !!jpEstacionCompat(jpEstacion(e1), jpEstacion(e2));
    }catch(e){ return true; }
  }
  /* estación fija: polea o máquina (no se mueve de lugar); se combina solo con material portátil y sin tocar el volumen del grupo */
  function esFija(n){
    try{
      if(typeof jpEstacion !== 'function') return false;
      var e = PB.exLib(n); if(!e) return false;
      var k = jpEstacion(e); return (typeof jpEsPolea === 'function' && jpEsPolea(k)) || String(k).indexOf('maq:') === 0;
    }catch(x){ return false; }
  }
  function esBasicoPesado(fila, d){
    var mx = Math.max.apply(null, (d.reps.join(' ').match(/\d+/g) || ['12']).map(Number));
    return (mx <= 8 && d.rest >= 120) || d.rest >= 150;
  }
  /* una variante del MISMO grupo muscular (familias curadas del editor: PB.EST.alternativas) cuya estación sea compatible con la pareja; solo se cambia una fila sin nota ni tempo propios */
  function variante(c, contra, usados, genero){
    if(c.f.n || c.f.tp || c.f.ea || !PB.EST || !PB.EST.alternativas) return null;
    var alts = PB.EST.alternativas(c.n, genero) || [];
    for(var i = 0; i < alts.length; i++){
      var nm = alts[i];
      if(usados[nm] || grupoDe(nm) !== c.g || !estacionOk(nm, contra.n)) continue;
      return nm;
    }
    return null;
  }
  /* ---------- UN SOLO BÁSICO RECTO, TODO LO DEMÁS EN BISETS (2026-11) ----------
     · el primer ejercicio de fuerza del día (rol F; si no hay, el primer compuesto pesado) queda en series rectas con su descanso completo;
     · TODOS los demás ejercicios sueltos (otros básicos, hipertrofia y accesorios) se juntan en bisets prácticos: antagonistas o del mismo sector
       (pecho + espalda, bíceps + tríceps, cuádriceps + isquios, glúteo + gemelo) y, si no, músculo grande + músculo chico (jalón + curl martillo, prensa + gemelo);
     · nunca dos básicos pesados juntos ni dos compuestos de pierna de hipertrofia (salvo que no quede otra pareja), nunca dos guiados y siempre la regla anti-colisión (estacionOk);
     · cada estación conserva SUS series ("4/3x8/12"): el volumen semanal por grupo es exactamente el de las filas del día;
     · descanso de la ronda: el del básico pesado si hay uno (hasta 180 s); si no, el promedio (60-120 s);
     · el que queda impar entra como tercera estación de un biset compatible (triset); el core y los bisets que ya trae el día no se tocan. */
  var GRANDE = { 'Pecho': 1, 'Espalda': 1, 'Cuádriceps': 1, 'Isquios': 1, 'Glúteo': 1 };
  var INF = { 'Glúteo': 1, 'Cuádriceps': 1, 'Isquios': 1 };
  function afinidadAmplia(g1, g2){
    var x = afinidad(g1, g2); if(x) return x;
    if(!g1 || !g2 || g1 === 'Core' || g2 === 'Core') return 0;
    if(!!GRANDE[g1] !== !!GRANDE[g2]) return 2;      /* músculo grande + músculo chico */
    return 1;
  }
  /* versión portátil (mancuernas / banda / peso corporal) del accesorio, del mismo grupo y compatible con la pareja (JP_PORTATIL, ver logística de sala) */
  function portatil(c, contra, usados){
    if(c.pes || c.f.n || typeof jpPortatilDe !== 'function') return null;
    var ops = jpPortatilDe(c.nuevoNombre || c.n);
    for(var i = 0; i < ops.length; i++){
      var nm = ops[i];
      if(usados[nm] || !PB.exLib(nm) || grupoDe(nm) !== c.g || !estacionOk(contra.nuevoNombre || contra.n, nm)) continue;
      return { c: c, a: nm };
    }
    return null;
  }
  function agruparHipertrofia(filas, av, genero){
    var cand = [], usados = {}, principal = -1;
    filas.forEach(function(f){ [].concat(f.ej, f.ea || []).forEach(function(n){ if(n) usados[n] = 1; }); });
    filas.forEach(function(f, ix){
      if(f.fin || f.ej == null) return;
      if(f.rol === 'F' && principal < 0){ principal = ix; return; }      /* el básico del día: series rectas */
      if(f.rol !== 'H' && f.rol !== 'A' && f.rol !== 'F') return;
      if(f.recto) return;      /* v98: la plantilla pide series rectas para este ejercicio (no se agrupa en biset) */
      var nombres = nombreDe(f, av), dosis = av ? f.a : f.i;
      if(nombres.length !== 1 || !dosis) return;
      var d = PB.partesDosis(dosis), g = grupoDe(nombres[0]);
      if(g === 'Core') return;
      cand.push({ ix: ix, f: f, d: d, n: nombres[0], g: g, pes: f.rol === 'F' || esBasicoPesado(f, d), usado: false });
    });
    /* sin rol F: el primer compuesto pesado hace de básico del día */
    if(principal < 0){ var p0 = cand.filter(function(c){ return c.pes; })[0]; if(p0) cand.splice(cand.indexOf(p0), 1); }
    var grupos = [];
    [0, 1].forEach(function(pasada){
      cand.forEach(function(x, k){
        if(x.usado) return;
        var mejor = null, mejorPts = 0, mejorCambio = null;
        for(var j = k + 1; j < cand.length; j++){
          var y = cand[j]; if(y.usado) continue;
          if(x.pes && y.pes) continue;
          if(pasada === 0 && INF[x.g] && INF[y.g] && x.f.rol !== 'A' && y.f.rol !== 'A') continue;      /* rumano + búlgara saturan: solo si no queda otra */
          var pts = afinidadAmplia(x.g, y.g); if(!pts) continue;
          var cambio = null;
          if(!estacionOk(x.n, y.n)){
            cambio = portatil(y, x, usados) || portatil(x, y, usados);
            if(!cambio){ var vy = variante(y, x, usados, genero), vx = vy ? null : variante(x, y, usados, genero); if(vy) cambio = { c: y, a: vy }; else if(vx) cambio = { c: x, a: vx }; else continue; }
          }
          pts = pts * 10 - (j - k) - (cambio ? 4 : 0);
          if(pts > mejorPts){ mejorPts = pts; mejor = y; mejorCambio = cambio; }
        }
        if(!mejor) return;
        x.usado = mejor.usado = true;
        if(mejorCambio){ usados[mejorCambio.a] = 1; mejorCambio.c.nuevoNombre = mejorCambio.a; }
        grupos.push(mejor.pes && !x.pes ? [mejor, x] : [x, mejor]);      /* el básico pesado va primero (A1) */
      });
    });
    /* impares: tercera estación de un biset compatible y sin básico pesado */
    cand.filter(function(c){ return !c.usado && !c.pes; }).forEach(function(z){
      var entra = function(gr, nm){ return gr.every(function(c){ return estacionOk(c.nuevoNombre || c.n, nm); }) && gr.filter(function(c){ var t0 = ''; try{ t0 = PB.EST.infoEj(c.nuevoNombre || c.n).t; }catch(e){} return t0 === 'M' || t0 === 'P'; }).length + (function(){ var t1 = ''; try{ t1 = PB.EST.infoEj(nm).t; }catch(e){} return (t1 === 'M' || t1 === 'P') ? 1 : 0; })() < 2; };
      var alts = (typeof jpPortatilDe === 'function' && !z.f.n) ? jpPortatilDe(z.n).filter(function(nm){ return PB.exLib(nm) && grupoDe(nm) === z.g && !usados[nm]; }) : [];
      var altPara = function(gr){ for(var i = 0; i < alts.length; i++) if(entra(gr, alts[i])) return alts[i]; return ''; };
      var ok = grupos.filter(function(gr){ return gr.length === 2 && !gr.some(function(c){ return c.pes; }) && gr.some(function(c){ return afinidadAmplia(c.g, z.g); }) && (entra(gr, z.n) || altPara(gr)); })
        .sort(function(p, q){ return Math.abs(p[0].ix - z.ix) - Math.abs(q[0].ix - z.ix); })[0];
      if(ok){ if(!entra(ok, z.n)){ var al = altPara(ok); z.nuevoNombre = al; usados[al] = 1; } ok.push(z); z.usado = true; }
    });
    /* un básico pesado que quedó sin pareja liviana encabeza (A1) un biset liviano compatible: triset con el descanso del básico */
    cand.filter(function(c){ return !c.usado && c.pes; }).forEach(function(z){
      var ok = grupos.filter(function(gr){ return gr.length === 2 && !gr.some(function(c){ return c.pes; }) && gr.every(function(c){ return estacionOk(c.nuevoNombre || c.n, z.n); }) && gr.some(function(c){ return afinidadAmplia(c.g, z.g); }); })
        .sort(function(p, q){ return Math.abs(p[0].ix - z.ix) - Math.abs(q[0].ix - z.ix); })[0];
      if(ok){ ok.unshift(z); z.usado = true; }
    });
    if(!grupos.length) return filas;
    var porIx = {}, quitar = {};
    grupos.forEach(function(gr){
      var pes = gr.some(function(c){ return c.pes; });
      function dosisGrupo(lv){
        var ds = gr.map(function(c){ return PB.partesDosis(lv === 'a' ? (c.f.a || c.f.i) : c.f.i); });
        var sl = ds.map(function(d){ return d.sets; }), mismas = sl.every(function(s){ return s === sl[0]; });
        var rs = ds.map(function(d){ return d.rest; }), rest = pes ? Math.min(180, Math.max.apply(null, rs)) : Math.max(60, Math.min(120, Math.round(rs.reduce(function(s, r){ return s + r; }, 0) / rs.length / 15) * 15));
        var t = ''; ds.forEach(function(d){ if(d.tec) t = d.tec; });
        return (mismas ? sl[0] : sl.join('/')) + 'x' + ds.map(function(d){ return d.reps[0]; }).join('/') + '|' + ds.map(function(d){ return d.rir[0]; }).join('/') + '|' + rest + (t ? '|' + t : '');
      }
      var o = { n: [].concat.apply([], gr.map(function(c){ return [].concat(c.f.n || []); })) };
      if(!o.n.length) delete o.n;
      if(gr.some(function(c){ return c.f.tp; })) o.tp = gr.map(function(c){ return (c.f.tp && c.f.tp[0]) || undefined; });
      var ej = gr.map(function(c){ return c.nuevoNombre || [].concat(c.f.ej)[0]; });
      if(gr.some(function(c){ return c.f.ea; })) o.ea = gr.map(function(c){ return c.nuevoNombre || [].concat(c.f.ea || c.f.ej)[0]; });
      var par = PB.R(gr.length >= 3 ? 'T' : 'B', ej, dosisGrupo('i'), dosisGrupo('a'), o);
      par.agrupada = true;
      var primero = Math.min.apply(null, gr.map(function(c){ return c.ix; }));
      porIx[primero] = par; gr.forEach(function(c){ if(c.ix !== primero) quitar[c.ix] = true; });
    });
    var out = [];
    filas.forEach(function(f, ix){ if(quitar[ix]) return; out.push(porIx[ix] || f); });
    return out;
  }
  PB.agruparHipertrofia = agruparHipertrofia;

  /* ---------- v97 · semana de Bodybuilding (jp26): core real dos veces por semana y finisher como máximo dos ----------
     · core: dos bloques obligatorios por semana en los dos días más livianos (separados al menos un día cuando se puede), con las familias «Por nivel» de v95 en su
       propio nivel y sin dos estaciones fijas en el mismo biset (por eso CO-FX y CO-RA van en nivel 2: en nivel 3 juntan la polea con la barra o las paralelas).
       Avanzado: anti-extensión CO-AE (varón) u oblicuos CO-OB (mujer) y anti-rotación CO-AR, en nivel 3. Intermedio: recto abdominal con polea CO-FX (varón) o CO-RA
       (mujer) en nivel 2 y un ejercicio medible (transporte de maleta en metros o plancha en segundos, sin tempo ni RIR). Los demás días no llevan core: así el
       volumen semanal de core queda en el rango del nivel (intermedio 4-11, avanzado 6-15).
     · finisher metabólico: dos días, de preferencia uno de torso y otro de pierna y sin core ese mismo día; los demás días no lo llevan.
     · el día 1 lleva un desafío medible en el básico y cada día una nota de densidad en el último biset. */
  function esJP26(tpl){ return /^jp26_/.test(String((tpl && tpl.id) || '')); }
  function filasBase(tpl, i){
    var D0 = D[tpl.dias[i]], av = tpl.niv === 'avanzado', k = tpl.g + tpl.f;
    return D0.filas.filter(function(r){ return !(r.soloA && !av) && !(r.soloI && av) && !(r.solo && r.solo.indexOf(k) < 0); });
  }
  function seriesBase(tpl, i){
    var av = tpl.niv === 'avanzado';
    return filasBase(tpl, i).reduce(function(a, r){
      if(r.fin || r.rol === 'C' || r.ej == null) return a;
      var d = PB.partesDosis(av ? (r.a || r.i) : r.i), ejs = [].concat(av && r.ea ? r.ea : r.ej);
      return a + ejs.reduce(function(x, e, k){ return x + (d.setsL[k] != null ? d.setsL[k] : d.sets); }, 0);
    }, 0);
  }
  function mejorPar(pares, pts){ var m = null, mp = -1e9; pares.forEach(function(p){ var v = pts(p); if(v > mp){ mp = v; m = p; } }); return m || []; }
  function pares(ix){ var a = [], b = []; ix.forEach(function(x, u){ ix.slice(u + 1).forEach(function(y){ (y - x >= 2 ? a : b).push([x, y]); }); }); return a.length ? a : b; }
  var SEMANA = {};
  function semanaJP(tpl){
    if(SEMANA[tpl.id]) return SEMANA[tpl.id];
    var n = tpl.dias.length, todos = [], s = [], up = [], conM = [], ax = [];
    var CATx = (PB.ELITE && PB.ELITE.CAT) || {};
    for(var i = 0; i < n; i++){
      todos.push(i); s.push(seriesBase(tpl, i)); up.push(/^(upper|push|pull)$/.test(D[tpl.dias[i]].wu));
      /* v98 · seguridad lumbar: el core (con la rueda o el crunch con carga) va de preferencia en los días sin sentadilla ni peso muerto con barra */
      ax.push(filasBase(tpl, i).some(function(r){ return r.rol === 'F' && [].concat(r.ej || []).some(function(e){ return CATx[e] && CATx[e].ax; }); }) ? 1 : 0);
      if(filasBase(tpl, i).some(function(r){ return r.fin && r.rol === 'M'; })) conM.push(i);
    }
    var core;
    if(tpl.core){ core = []; tpl.core.forEach(function(c, i){ if(c && i < n) core.push(i); }); }      /* v103: la plantilla dice qué días llevan core y con qué método */
    else {
      core = mejorPar(pares(todos), function(p){ return -(s[p[0]] + s[p[1]]) + (p[1] - p[0]) - (tpl.niv === 'avanzado' ? 6 : 3) * (ax[p[0]] + ax[p[1]]); }).slice();
      if(core.length === 2 && s[core[1]] < s[core[0]]) core.reverse();      /* el primer bloque de core (el más largo en intermedio) va al día más liviano */
    }
    var todosM = []; conM.forEach(function(x, u){ conM.slice(u + 1).forEach(function(y){ todosM.push([x, y]); }); });
    /* v98: en avanzado el cardio opcional evita los días con core (core + cardio en el mismo día pasaba los 90 minutos) */
    var pCore = tpl.niv === 'avanzado' ? 12 : 6;
    var met = conM.length <= 2 ? conM : mejorPar(todosM, function(p){ return (up[p[0]] !== up[p[1]] ? 10 : 0) + (p[1] - p[0]) - pCore * ((core.indexOf(p[0]) >= 0) + (core.indexOf(p[1]) >= 0)); });
    /* avanzado de 3 días: las sesiones ya rozan los 90 minutos, así que el finisher va solo en el día que no lleva core (uno por semana) */
    if(tpl.niv === 'avanzado' && n === 3){ var sinCore = met.filter(function(x){ return core.indexOf(x) < 0; }); if(sinCore.length) met = sinCore; }
    return (SEMANA[tpl.id] = { core: core, coreM: tpl.core || null, met: met, series: s });
  }
  /* bloque de core obligatorio número k (0 o 1) de la semana */
  var CORE_PROG = {
    maleta: 'Subí el peso de la mancuerna cuando las 3 vueltas salgan sin inclinarte hacia la carga; los metros no cambian.',
    plancha: 'Sumá 5 s por semana mientras la cadera no se hunda; cuando llegues a 45 s, pasá a la plancha con elevación de pierna.'
  };
  /* v102 · core de la semana: anti-extensión (CO-AE) en el primer bloque de los avanzados y de todas las mujeres (antes las mujeres hacían oblicuos o crunch y ninguna
     trabajaba anti-extensión) y, en el segundo, el Pallof en la polea junto al transporte de maleta (variante «maleta» de CO-AR: antes ninguna plantilla tenía carries).
     Mujeres: rueda de rodillas + dead bug (CO-AE L2) en los dos niveles; la rueda completa sigue restringida (ELITE.NO_FEM). Varón intermedio: CO-FX L2; varón avanzado: CO-AE L3. */
  /* v103 · un método de core distinto por día (lo elige la plantilla): C1/HC1 anti-rotación (Pallof + maleta), C2/HC2 anti-extensión con la rueda + crunch en polea,
     C3/HC3 densidad en EMOM, C4 crunch en máquina + Copenhagen (mujer). El intermedio hace 2 rondas y el EMOM de 6 minutos; el avanzado, 3 rondas y 9 minutos.
     Varón avanzado: rueda completa (CO-AE nivel 3); mujeres e intermedio: rueda de rodillas (nivel 2). */
  var EMOM = {
    f: [['Leñador en polea baja a alta', '8 por lado'], ['Crunch inverso', '10-12 con 1 segundo arriba'], ['Plancha lateral con elevación de cadera', '10 por lado']],
    m: [['Woodchopper en polea', '8 por lado'], ['Elevación de rodillas en paralelas', '10-12 con 3 segundos de bajada'], ['Transporte de bolsa en abrazo', '30 metros']]
  };
  function emomCore(tpl){
    var L = EMOM[tpl.g] || EMOM.m, lin = function(v){ return ['EMOM de ' + (v * 3) + ' minutos: ' + v + ' vueltas a estos 3 minutos.'].concat(L.map(function(x, k){ return 'Minuto ' + (k + 1) + ' · ' + PB.etiquetaEj(x[0]) + ': ' + x[1]; })); };
    var fem = tpl.g === 'f';
    return { tag: 'CORE', t: 'Core · Densidad en EMOM', i: { min: 6, l: lin(2) }, a: { min: 9, l: lin(3) },
      obj: 'Densidad con técnica: el reloj marca el trabajo y lo que sobra de cada minuto es tu descanso.',
      tips: ['POR QUÉ ESTA CANTIDAD DE SERIES: ' + (tpl.niv === 'avanzado' ? '3 vueltas (9 minutos)' : '2 vueltas (6 minutos)') + ' alcanzan para trabajar el core con densidad y llegar con técnica limpia al último minuto.',
        'EJECUCIÓN: arrancá cada ejercicio en el segundo 0 del minuto y descansá lo que sobre hasta el siguiente.',
        'CUIDADO: la técnica va primero. Si una vuelta se ensucia, bajá la placa o acortá la palanca, nunca el ritmo de la ejecución.',
        'PROGRESIÓN SEMANAL: Subí el peso del ' + (fem ? 'leñador' : 'woodchopper') + ' en S2 (o alargá la palanca) con las mismas repeticiones; en S3 sumá 1 segundo a la bajada de cada repetición. S4 es la descarga.'] };
  }
  function coreMetodo(tpl, cod){
    var av = tpl.niv === 'avanzado', fem = tpl.g === 'f', o = null;
    if(cod === 'C1' || cod === 'HC1') o = { co: 'CO-AR-01', nivel: av ? 3 : 2, variante: 'maleta' };
    else if(cod === 'C2' || cod === 'HC2') o = { co: 'CO-AE-01', nivel: av && !fem ? 3 : 2, variante: 'crunch' };
    else if(cod === 'C4') o = { co: 'CO-RA-01', nivel: 2, variante: av ? 'copen' : 'copenCorta' };
    else if(cod === 'C3' || cod === 'HC3') return PB.R('C', null, null, null, { fin: emomCore(tpl), emom: 1 });
    if(!o) return null;
    var r = { rol: 'C', ej: null, co: o.co, nivel: o.nivel, variante: o.variante };
    if(!av) r.rondas = 2;
    return r;
  }
  function coreFila(tpl, k){
    if(typeof k === 'string'){ var cm = coreMetodo(tpl, k); if(cm) return cm; k = 0; }
    var av = tpl.niv === 'avanzado', fem = tpl.g === 'f', fam = k === 1 ? 'CO-AR-01' : (av || fem ? 'CO-AE-01' : 'CO-FX-01');
    var nivel = av && !(fem && fam === 'CO-AE-01') ? 3 : 2, variante = k === 1 ? 'maleta' : '';      /* la rueda completa (CO-AE L3) no va en mujeres */
    var JB = window.JPBN, hay = function(id){ try{ return !!(JB && JB.familia(id) && JB.armar({ fam: id, nivel: nivel, variante: variante })); }catch(e){ return false; } };
    /* v98: el segundo día del intermedio también va con carga (anti-rotación en polea), no con una plancha por tiempo; en 2 rondas para que el core semanal quede en el rango del nivel */
    if(hay(fam)) return (!av && k === 1) ? { rol: 'C', ej: null, co: fam, nivel: 2, rondas: 2, variante: variante } : { rol: 'C', ej: null, co: fam, nivel: nivel, variante: variante };
    return tpl.g === 'f'
      ? PB.R('C', 'Plancha frontal', '3x30-45s||45', null, { ob: 1, prog: CORE_PROG.plancha })
      : PB.R('C', 'Transporte de maleta', '3x30 m por lado||60', null, { ob: 1, prog: CORE_PROG.maleta, h: 'Una mancuerna pesada a un costado y la otra mano libre. Caminá erguido 30 m sin inclinarte hacia la carga y cambiá de lado.', c: 'Hombros parejos: si el tronco se inclina, bajá el peso.' });
  }
  /* ---------- texto de una sesión (formato Redacción libre) y bloques reales ---------- */
  function filasDe(tpl, i){
    var av = tpl.niv === 'avanzado', base = filasBase(tpl, i);
    if(esJP26(tpl)){
      var W = semanaJP(tpl), kc = W.core.indexOf(i), out = [];
      base.forEach(function(r){
        if(r.fin && r.rol === 'M' && W.met.indexOf(i) < 0) return;
        if(r.rol === 'C'){ if(kc >= 0){ var cf = coreFila(tpl, W.coreM ? W.coreM[i] : kc); if(cf) out.push(cf); } return; }
        out.push(r);
      });
      base = out;
    }
    return agruparHipertrofia(base, av, tpl.g);
  }
  /* v97: el título del día no promete core el día que no lo lleva («…, Gemelos y Core» → «… y Gemelos», «… + Core» → «…») */
  function tituloDia(tpl, i){
    var t = D[tpl.dias[i]].title;
    if(!esJP26(tpl) || semanaJP(tpl).core.indexOf(i) >= 0) return t;
    var s = t.replace(/\s*\+\s*Core\s*$/i, '').replace(/ y Core(?= ·)/i, '');
    if(s === t && / y Core\s*$/i.test(t)){ s = t.replace(/ y Core\s*$/i, ''); var u = s.lastIndexOf(', '); if(u > s.indexOf('·')) s = s.slice(0, u) + ' y ' + s.slice(u + 2); }
    return s;
  }
  var OBJ_CO = {
    'CO-FX-01|2': 'Recto abdominal con carga en la polea y elevación de piernas en banco: una carga que se puede subir.',
    'CO-RA-01|2': 'Recto abdominal con carga en la polea y crunch inverso: el abdomen entero, con una carga que se sube.'
  };
  /* series reales de un bloque de core «Por nivel» (v98: con r.rondas, cada estación hace esa cantidad de rondas) */
  function seriesCO(r){
    try{
      if(r.rondas) return r.rondas * window.JPBN.ejercicios({ fam: r.co, nivel: r.nivel, variante: r.variante || '' }).length;
      return window.JPBN.totalSeries({ fam: r.co, nivel: r.nivel, variante: r.variante || '' });
    }catch(e){ return 0; }
  }
  function minCO(r){ var n = seriesCO(r); return n ? Math.max(6, Math.round(n / 2 * 2.5 + 2)) : 10; }
  function textoSesion(tpl, i){
    var D0 = D[tpl.dias[i]], av = tpl.niv === 'avanzado', jp = esJP26(tpl);
    var foco = jp ? String(D0.foco).replace(/\s*(?:El|La) [^.]*cierra el core\./g, '') : D0.foco;      /* v97: el core ya no va todos los días */
    var tit = tituloDia(tpl, i), T = ['=== DÍA ' + (i + 1) + ': ' + tit + ' ===', '[NOMBRE DEL DÍA] ' + tit, '[FOCO DEL COACH] ' + foco + tpl.suf];
    T.push(PB.textoWarmup(1, D0.wu, D0.label, jp && tpl.g === 'f'));
    var n = 2, primero = true, sets = 0, mins = (PB.WU_MIN && PB.WU_MIN[D0.wu]) || 10, filas = filasDe(tpl, i), ultMulti = -1;
    filas.forEach(function(r, k){ if((r.rol === 'B' || r.rol === 'T') && !r.fin) ultMulti = k; });
    filas.forEach(function(r, k){
      if(r.co){ mins += minCO(r); return; }      /* el bloque «Por nivel» lo inserta construirDias */
      var x = r;
      if(jp){
        x = Object.assign({}, r, { jp26: 1 });
        if(av) x.tope = 1;      /* v97: tope RIR 1 en los básicos */
        if(i === 0 && primero && r.rol === 'F') x.desafio = av ? 'av' : 'int';
        if(k === ultMulti) x.dens = 1;
      }
      var b = PB.textoBloque(n, x, tpl.niv, primero && r.rol === 'F');
      if(r.rol === 'F') primero = false;
      T.push(b.txt); n++; sets += b.sets; mins += b.mins;
    });
    return { txt: T.join('\n'), sets: sets, mins: mins };
  }
  /* bloque de core de las familias «Por nivel» (v95), con su texto tal cual lo arma JPBN */
  function bloqueCO(r){
    var B = null; try{ B = window.JPBN.armar({ fam: r.co, nivel: r.nivel, variante: r.variante || '' }); }catch(e){}
    if(!B || typeof newBlock !== 'function') return null;
    var nb = newBlock('list'), items = B.items.slice(), tips = B.tips, obj = (!r.variante && OBJ_CO[r.co + '|' + r.nivel]) || B.objective;      /* v103: las variantes traen su propio objetivo */
    /* v97 · core obligatorio del Banco: nombre con el inglés (como el resto de la plantilla), crunch en polea a RIR 1 y objetivo de hasta 110 letras */
    items = items.map(function(l, i){
      var m = /^([A-F]\d+\.\s*)(.+)$/.exec(l); if(m && !/\(/.test(m[2])) return m[1] + PB.etiquetaEj(m[2].trim());
      if(i > 0 && /Crunch en polea alta/.test(items[i - 1]) && /\|\s*RIR\s*[\d-]+/.test(l)) return l.replace(/RIR\s*[\d-]+/, 'RIR 1');
      return l;
    });
    if(items.some(function(l, i){ return i > 0 && /Crunch en polea alta/.test(items[i - 1]); })) tips = String(tips).split('\n').map(function(t){ return /^POR QUÉ/.test(t) ? t.replace(/RIR [2-3]\b/, 'RIR 1') : t; }).join('\n');
    if(obj.length > 110 && obj.indexOf(':') > 0) obj = obj.slice(0, obj.indexOf(':')) + '.';
    if(r.rondas){      /* v98: menos rondas en el segundo core del intermedio (la dosis y el «por qué» dicen lo mismo) */
      items = items.map(function(l){ return /^\d+x/.test(l) ? l.replace(/^\d+x/, r.rondas + 'x') : l; });
      tips = String(tips).split('\n').map(function(t){ return /^POR QUÉ ESTA CANTIDAD/.test(t) ? t.replace(/\b\d+ rondas\b/, r.rondas + ' rondas').replace(/las \d+ (salgan|lleguen)/g, 'las ' + r.rondas + ' $1') : t; }).join('\n');
    }
    var sube = [], todo = items.join(' ');      /* la pauta nombra solo lo que el bloque usa (JPTD marca un implemento que el bloque no tiene) */
    if(/Pallof|Crunch en polea|Leñador/.test(todo)) sube.push('una placa más en la polea');
    if(/Crunch en máquina/.test(todo)) sube.push('una placa más en la máquina');
    if(/Rueda abdominal/.test(todo)) sube.push('más recorrido en la rueda');
    if(/Transporte de maleta/.test(todo)) sube.push('2 kg más en la maleta');
    if(/Elevación de piernas|Crunch inverso|Dead bug/.test(todo)) sube.push('las piernas más estiradas');
    var lista = sube.length > 1 ? sube.slice(0, -1).join(', ') + ' o ' + sube[sube.length - 1] : (sube[0] || 'más carga o una palanca más larga');
    tips = String(tips) + '\nPROGRESIÓN SEMANAL: la dosis no cambia. S2 sube la carga o la palanca (' + lista + ') hasta quedar con 1 repetición menos en reserva; S3 suma 1 segundo a la bajada y recorta 15 s el descanso de la ronda. S4 es la descarga.';      /* v102: la escribe CoachBaseJP al asignar */
    nb.titulo = B.titulo + ' (' + minCO(r) + ' MIN)'; nb.category = 'accessory'; nb.modalidad = 'core'; nb.items = items; nb.tips = tips; nb.objective = obj; nb.sportsPizarra = true; nb.optional = false;
    return nb;
  }
  function construirDias(tpl){
    var dias = tpl.dias.map(function(id, i){
      var D0 = D[id], s = textoSesion(tpl, i);
      var r = parsearImportacion(s.txt, true), dia = r.dias[0];
      var d = newDay(i);
      d.id = 'dia' + (i + 1); d.short = 'DÍA ' + (i + 1); d.label = D0.label; d.title = tituloDia(tpl, i);
      var chips = D0.chips;
      if(esJP26(tpl) && semanaJP(tpl).met.indexOf(i) < 0) chips = chips.filter(function(c){ return !/cierre metab|cardio/i.test(c); });      /* v97: sin finisher ese día */
      if(esJP26(tpl) && semanaJP(tpl).met.indexOf(i) >= 0 && D0.v98) chips = chips.concat(['Cardio opcional']);
      d.metaChips = chips.concat(['🎚️ ' + tpl.nivLb, '⏱ ~' + (Math.round(s.mins / 5) * 5) + ' min']);
      d.focusTitle = 'Foco Técnico del Día'; d.focusText = dia.foco || (D0.foco + tpl.suf);
      d.bloques = dia.bloques.map(function(b){ return crearBloqueImportado(b, false); });
      if(esJP26(tpl)){
        /* v97: el core de la semana es obligatorio (también en la versión Estándar) y el bloque «Por nivel» entra donde iba el core del día */
        d.bloques.forEach(function(b){ if(b && (b.modalidad === 'core' || /^\s*core\b/i.test(b.titulo || ''))) b.optional = false; });
        var filas = filasDe(tpl, i), sinCO = filas.filter(function(r){ return !r.co; }).length, pos = 1;
        filas.forEach(function(r){
          if(!r.co){ pos++; return; }
          var nb = bloqueCO(r); if(!nb) return;
          if(d.bloques.length === 1 + sinCO) d.bloques.splice(pos, 0, nb);
          else { var fx = d.bloques.findIndex(function(b){ return b && b.optional; }); d.bloques.splice(fx < 0 ? d.bloques.length : fx, 0, nb); }
          pos++; sinCO++;
        });
      }
      return d;
    });
    try{ if(typeof jpSanearLogisticaDias === 'function') jpSanearLogisticaDias(dias, { id: tpl.id, sinBisets: true }); }catch(eSn){ console.warn('saneo logística', eSn); }
    return dias;
  }
  function metaDe(tpl){
    return { mesoDisc: 'hiper', mesoNivel: tpl.niv, mesoName: tpl.nombre, mesoObjetivo: 'Bodybuilding & Musculación — ' + tpl.gen + ' · ' + tpl.f + ' días · ' + tpl.nivLb, mesoTexto: tpl.resumen + ' ' + tpl.meso };
  }
  /* auditoría: series efectivas por grupo y por semana, RIR, minutos y bisets */
  function auditar(tpl){
    var porGrupo = {}, rirs = { cero: 0, total: 0 }, dias = [], av = tpl.niv === 'avanzado';
    tpl.dias.forEach(function(id, i){
      var s = textoSesion(tpl, i), sets = 0, nb = 0;
      filasDe(tpl, i).forEach(function(r){
        nb++;
        if(r.fin) return;      /* finisher / cardio: sin series de fuerza */
        if(r.co){ var nco = seriesCO(r); sets += nco; porGrupo['Abdomen/Core'] = (porGrupo['Abdomen/Core'] || 0) + nco; return; }
        var b = PB.textoBloque(2, r, tpl.niv, false); sets += b.sets;
        b.grupos.forEach(function(g){ var k = g.grupo + (g.grupo === 'Piernas/Glúteos' ? ' · ' + g.patron : ''); porGrupo[k] = (porGrupo[k] || 0) + g.sets; });
        var d = PB.partesDosis(av ? (r.a || r.i) : r.i);
        [].concat(av && r.ea ? r.ea : r.ej).forEach(function(e, k){ var rr = (d.rir[k] != null ? d.rir[k] : d.rir[d.rir.length - 1]); rirs.total += d.sets; if(parseInt(rr, 10) <= 1) rirs.cero += d.sets; });
      });
      dias.push({ dia: i + 1, titulo: D[id].title, series: sets, minutos: s.mins, bloques: nb });
    });
    return { porGrupo: porGrupo, rirCeroUno: rirs.total ? Math.round(rirs.cero / rirs.total * 100) : 0, dias: dias };
  }

  window.__jpPB.D = D; window.__jpPB.LISTA = LISTA; window.__jpPB.textoSesion = textoSesion; window.__jpPB.construirDias = construirDias;
  window.__jpPB.metaDe = metaDe; window.__jpPB.auditar = auditar; window.__jpPB.semanaJP = semanaJP; window.__jpPB.filasDe = filasDe; window.__jpPB.NIVELES = NIVELES; window.__jpPB.GEN = GEN;
})();

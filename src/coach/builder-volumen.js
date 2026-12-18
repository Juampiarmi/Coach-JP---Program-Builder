/* =========================================================
   v50 · VOLUMEN SEMANAL POR GRUPO MUSCULAR (Builder) — SOLO LECTURA
   Cuenta las series de los bloques de trabajo de la semana que el coach está editando (d.bloques de cada día no opcional; sin entrada en calor, movilidad,
   cardio ni finishers) y las compara con el rango del Banco (PB.ELITE.RANGOS por género, 70 % del rango para quien no es avanzado y pisos de 3 días), igual
   que el editor del Banco. El texto se lee con la misma regla que las filas de dosis del editor (jpDosisCanon: «A1. Nombre» + «3x10-12 | RIR 2»), así un
   bloque con notas, letras B / D o pirámides no se pierde; el grupo de cada ejercicio sale del catálogo del Banco y de la biblioteca (PB.EST.infoEj).
   Lo que no se reconoce se lista aparte (no se adivina). Indicador en la mesa («VOLUMEN · 2 bajos»), detalle en «Plan» y Ctrl+K. No escribe nada.
   API: window.JPVol = { calcular, ejerciciosDeBloque, abrir, cerrar, pintarChip }.
========================================================= */
(function(){
  'use strict';
  if(window.JPVol) return;
  var D = document;
  function S_(){ try{ return window.eval('S'); }catch(e){ return null; } }
  function PB(){ return window.__jpPB || null; }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function plano(s){ return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function dosis(t){ try{ return typeof window.jpDosisCanon === 'function' ? (window.jpDosisCanon(t) || {}) : {}; }catch(e){ return {}; } }
  var RX_RESTO = /^(?:rest|descanso|pausa)\b/i, RX_META = /^(?:tempo|rir|rpe|nota|notas|obs|tip|tips|cue|clave)\b/i, RX_PRE = /^\s*[A-F]?\d{1,2}[.)]\s+/i;
  var RX_NO_TRABAJO = /calentamiento|entrada en calor|activaci[oó]n|movilidad|vuelta a la calma|cool[\s-]?down|cardio|finisher|metab[oó]lico|rodaje|intervalos|\bemom\b|\bamrap\b|\bhiit\b|zona\s*2/i;
  /* bloque de trabajo: texto libre (Pizarra), no entrada en calor, movilidad, cardio ni finisher */
  function esTrabajo(b){
    if(!b || b.tipo !== 'list' || !Array.isArray(b.items)) return false;
    if(b.modalidad === 'calentamiento' || b.modalidad === 'metcon' || b.category === 'warmup' || /^(metcon|cardio|endurance|mobility|cooldown)$/i.test(b.category || '')) return false;
    return !RX_NO_TRABAJO.test(String(b.titulo || ''));
  }
  /* «Fuerza principal – Hip thrust con barra» → «Hip thrust con barra» (para un bloque de un solo ejercicio cuyo nombre está solo en el título) */
  function nombreDeTitulo(t){ var p = String(t || '').split(/\s[–-]\s/); return plano(p.length > 1 ? p[p.length - 1] : '').replace(/\s*\(\s*\d+\s*MIN\s*\)\s*$/i, ''); }
  function limpiarNombre(t){ return plano(String(t || '').replace(RX_PRE, '').replace(/\s*\([^)]*\)\s*$/, '')); }
  /* ejercicios y series de un bloque, con la misma lectura que las filas de dosis del editor */
  function ejerciciosDeBloque(b){
    var out = [], nombre = '', cur = null;      /* cur = el ejercicio de la última línea de nombre: una segunda línea de dosis (back-off) le suma series */
    /* v83 · formatos libres: cada ronda o escalón es una serie; los trabajos contra reloj (AMRAP, For Time, intervalos) no cuentan como hipertrofia */
    var fl = b && typeof jpFormatoBloque === 'function' ? jpFormatoBloque((b.items || []).map(String), b.titulo) : null;
    if(fl && fl.libre){
      fl.secciones.forEach(function(s){
        if(/^(?:amrap|fortime|chipper|onoff|tabata|continuo)$/.test(s.fmt)) return;
        var ej = s.filas.filter(function(x){ return x.k === 'ej' && x.nombre && !/^(?:metros|cal)$/.test(x.tipo); }), n = parseInt(s.rondas && s.rondas.v, 10) || 0;
        if(s.fmt === 'emom' && s.min) n = Math.max(1, Math.floor(parseInt(s.min.v, 10) * 60 / (s.cada || 60) / Math.max(1, s.filas.length)));
        ej.forEach(function(x){ var t = n || (s.esquema ? s.esquema.v.split(/[-–—\/]/).length : x.tipo === 'escalera' ? x.cant.v.split(/[-–—\/]/).length : 1), k = limpiarNombre(x.nombre.v), y = out.filter(function(z){ return z.nombre === k; })[0]; t *= parseInt(x.sets && x.sets.v, 10) || 1; if(y) y.sets += t; else out.push({ nombre: k, sets: t }); });
      });
      return out;
    }
    (b && b.items || []).forEach(function(l){
      var t = plano(l); if(!t || RX_RESTO.test(t)) return;
      var d = dosis(t);
      if(d.sets && d.reps){
        var n = nombre || nombreDeTitulo(b.titulo), s = parseInt(d.sets, 10) || 0;
        if(!n || !(s > 0)) return;
        if(!cur){ cur = { nombre: n, sets: 0 }; out.push(cur); }
        cur.sets += s;
        return;
      }
      if(!RX_META.test(t) && /[A-Za-zÁÉÍÓÚáéíóúñÑ]{3}/.test(t)){ nombre = limpiarNombre(t); cur = null; }
    });
    return out;
  }
  function grupoDe(nombre){ try{ var P = PB(); return (P && P.EST && typeof P.EST.infoEj === 'function' && (P.EST.infoEj(nombre) || {}).g) || ''; }catch(e){ return ''; } }
  function esAvanzado(niv){ try{ var P = PB(); if(P && P.EST && typeof P.EST.esAvanzado === 'function') return P.EST.esAvanzado(niv); }catch(e){} return /avanz|compet|elite|élite|alto/i.test(String(niv || '')); }

  /* ---------- cálculo puro: plan del Builder + alumno → filas por grupo ---------- */
  function calcular(plan, ath){
    var P = PB(), E = P && P.ELITE; if(!E || !E.RANGOS) return null;
    var cuenta = function(d){ return d && !d.optional && (d.bloques || []).length; };
    var dias = ((plan && plan.dias) || []).filter(cuenta);
    var genero = String((ath && ath.genero) || '').toLowerCase() === 'f' ? 'F' : 'M';
    var niv = (ath && ath.nivel) || (plan && plan.meta && plan.meta.mesoNivel) || '', av = esAvanzado(niv), fac = av ? 1 : 0.7;
    var R = Object.assign({}, E.RANGOS[genero]); if(dias.length <= 3 && E.RANGOS3 && E.RANGOS3[genero]) Object.assign(R, E.RANGOS3[genero]);
    var tot = {}, porDia = {}, sin = [], vistosSin = {}, contadas = 0;
    ((plan && plan.dias) || []).forEach(function(d, di){      /* di = número real del día en el plan (D1, D2…), aunque haya días opcionales o vacíos */
      if(!cuenta(d)) return;
      (d.bloques || []).forEach(function(b){
        if(!esTrabajo(b)) return;
        ejerciciosDeBloque(b).forEach(function(e){
          var g = grupoDe(e.nombre);
          if(!g){ var k = e.nombre.toLowerCase(); if(!vistosSin[k]){ vistosSin[k] = 1; sin.push(e.nombre); } return; }
          tot[g] = (tot[g] || 0) + e.sets; contadas += e.sets;
          var pd = porDia[g] = porDia[g] || {}; pd[di] = (pd[di] || 0) + e.sets;
        });
      });
    });
    var filas = Object.keys(R).map(function(g){
      var lo = Math.round(R[g][0] * fac), hi = Math.round(R[g][1] * fac), v = tot[g] || 0;
      return { g: g, v: v, lo: lo, hi: hi, est: v < lo ? 'lo' : (v > hi ? 'hi' : 'ok'), dias: porDia[g] || {} };
    });
    Object.keys(tot).forEach(function(g){ if(!R[g]) filas.push({ g: g, v: tot[g], lo: null, hi: null, est: 'na', dias: porDia[g] || {} }); });
    return { filas: filas, sinGrupo: sin, contadas: contadas, dias: dias.length, genero: genero, nivel: niv, avanzado: av,
      bajos: filas.filter(function(f){ return f.est === 'lo'; }).length, altos: filas.filter(function(f){ return f.est === 'hi'; }).length };
  }

  /* «alumna intermedia · 70 % del rango», «alumno avanzado» */
  function perfilTxt(r){
    var f = r.genero === 'F', n = String(r.nivel || '').toLowerCase();
    if(r.avanzado) return (f ? 'alumna avanzada' : 'alumno avanzado');
    var nv = /princ|inic|novat/.test(n) ? (f ? 'principiante' : 'principiante') : (f ? 'intermedia' : 'intermedio');
    return (f ? 'alumna ' : 'alumno ') + nv + ' · 70 % del rango';
  }
  /* series por día y grupo ({ díaDelPlan: { grupo: series } }) para los rótulos de las pestañas de día */
  function porDia(r){ var out = []; (r.filas || []).forEach(function(f){ Object.keys(f.dias).forEach(function(di){ (out[di] = out[di] || {})[f.g] = f.dias[di]; }); }); return out; }

  /* ---------- datos reales ---------- */
  function activo(){
    var S = S_(); if(!S || !S.activeId) return null;
    var ath = (S.athletes || []).filter(function(a){ return a.id === S.activeId; })[0], p = null;
    try{ p = typeof window.plan === 'function' ? window.plan(S.activeId) : null; }catch(e){}
    return ath && p ? { ath: ath, plan: p } : null;
  }
  function aplica(){ var d = ''; try{ d = String(window.COACH_DISCIPLINA || ''); }catch(e){} return d !== 'crossfit'; }
  function semanaTxt(){ var on = D.querySelector('#jpbMesa .jpm-s.on'); return on ? plano(on.textContent) : ''; }
  function resumenTxt(r){ return !r.bajos && !r.altos ? 'en rango' : [r.bajos ? r.bajos + (r.bajos === 1 ? ' bajo' : ' bajos') : '', r.altos ? r.altos + (r.altos === 1 ? ' alto' : ' altos') : ''].filter(Boolean).join(' · '); }
  function pintarChip(bar){
    bar = bar || D.getElementById('jpbMesa'); var ch = bar && bar.querySelector('.jpm-vol'); if(!ch) return;
    var a = aplica() && activo(), r = a ? calcular(a.plan, a.ath) : null;
    if(!r || !r.contadas){ ch.hidden = true; return; }
    /* compacto (la mesa entra en una sola línea a 1440 px): solo el ícono de barras (cian = todo en rango) y una insignia naranja con cuántos grupos quedan fuera; el resumen completo va en el título */
    var n = r.bajos + r.altos, txt = 'Volumen semanal por músculo: ' + resumenTxt(r) + ' (' + r.contadas + ' series)';
    var h = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20V11M10 20V5M16 20v-7M22 20H2"/></svg>' + (n ? '<b>' + n + '</b>' : '');      /* la insignia flota: no ocupa lugar en la fila */
    if(ch.__h !== h){ ch.__h = h; ch.innerHTML = h; }
    ch.title = txt; ch.setAttribute('aria-label', txt);
    ch.classList.toggle('fuera', n > 0); ch.hidden = false;
  }

  /* ---------- detalle ---------- */
  var EST = { lo: ['BAJO', 'or'], hi: ['ALTO', 'or'], ok: ['EN RANGO', 'cy'], na: ['SIN RANGO', 'mu'] };
  function filaHtml(f, max){
    var e = EST[f.est], pct = function(v){ return Math.max(0, Math.min(100, v / max * 100)); };
    var dias = Object.keys(f.dias).sort(function(a, b){ return a - b; }).map(function(k){ return 'D' + (+k + 1) + ' ' + f.dias[k]; }).join(' · ');
    var falta = f.est === 'lo' ? 'faltan ' + (f.lo - f.v) : (f.est === 'hi' ? 'sobran ' + (f.v - f.hi) : '');
    return '<div class="jpvo-r ' + f.est + '"><div class="jpvo-n"><b>' + esc(f.g) + '</b><small>' + esc(dias || 'sin series esta semana') + '</small></div>' +
      '<div class="jpvo-bar" aria-hidden="true">' + (f.lo != null ? '<i class="rg" style="left:' + pct(f.lo) + '%;width:' + Math.max(1, pct(f.hi) - pct(f.lo)) + '%"></i>' : '') + '<i class="v" style="width:' + pct(f.v) + '%"></i></div>' +
      '<div class="jpvo-v"><b>' + f.v + '</b><small>' + (f.lo != null ? f.lo + '–' + f.hi : '—') + '</small></div>' +
      '<span class="jpc-st ' + e[1] + '" title="' + esc(falta) + '">' + e[0] + (falta ? ' · ' + esc(falta.replace(/^(\w)/, function(m){ return m.toUpperCase(); })) : '') + '</span></div>';
  }
  function pintar(ov){
    var a = activo(), r = a && calcular(a.plan, a.ath), nom = a ? plano((a.ath.nombre || '') + ' ' + (a.ath.apellido || '')) : '';
    var h = '<div class="jpc-h"><div><small>Volumen semanal por músculo' + (semanaTxt() ? ' · ' + esc(semanaTxt()) : '') + '</small><b>' + esc(nom || 'Sin alumno activo') + '</b>' +
      (r ? '<em>' + r.contadas + ' series de trabajo en ' + r.dias + (r.dias === 1 ? ' día' : ' días') + ' · rangos del Banco para ' + esc(perfilTxt(r)) + (r.dias <= 3 ? ' · plan de ' + r.dias + ' días' : '') + '</em>' : '') +
      '</div><button type="button" class="jpc-x" data-jpvo="cerrar" aria-label="Cerrar">&times;</button></div>';
    if(!r || !r.contadas){
      h += '<p class="jpc-vacio">' + (r ? 'Esta semana todavía no tiene bloques de trabajo con series (las entradas en calor y el cardio no cuentan).' : 'Elegí un alumno con un plan para ver su volumen.') + '</p>';
    } else {
      var orden = { lo: 0, hi: 1, ok: 2, na: 3 }, filas = r.filas.slice().sort(function(x, y){ return (orden[x.est] - orden[y.est]) || (y.v - x.v); });
      var max = Math.max(10, Math.max.apply(null, r.filas.map(function(f){ return Math.max(f.v, f.hi || 0) * 1.15; })));
      h += '<div class="jpvo-ley"><span><i class="rg"></i>rango recomendado</span><span><i class="v"></i>series de la semana</span></div>';
      h += '<div class="jpvo-l">' + filas.map(function(f){ return filaHtml(f, max); }).join('') + '</div>';
      if(r.sinGrupo.length) h += '<p class="jpc-aviso jpvo-sin"><b>No cuento</b> (no los encuentro en la biblioteca ni en el catálogo del Banco): ' + esc(r.sinGrupo.slice(0, 12).join(', ')) + (r.sinGrupo.length > 12 ? '…' : '') + '</p>';
      h += '<p class="jpvo-nota">Cuenta las series de los bloques de trabajo de la semana que estás editando (sin entrada en calor, movilidad ni cardio); cada ejercicio suma a su grupo principal. Solo lectura.</p>';
    }
    ov.innerHTML = '<div class="jpc jpvo" role="dialog" aria-modal="true" aria-label="Volumen semanal por músculo">' + h + '</div>';
  }
  function cerrar(){ var ov = D.getElementById('jpVolOv'); if(ov) ov.remove(); }
  function abrir(){
    cerrar();
    var ov = D.createElement('div'); ov.id = 'jpVolOv'; ov.className = 'jpc-ov'; D.body.appendChild(ov); pintar(ov);
    ov.addEventListener('click', function(e){ if(e.target === ov || (e.target.closest && e.target.closest('[data-jpvo="cerrar"]'))) cerrar(); });
    return ov;
  }
  D.addEventListener('keydown', function(e){ if(e.key === 'Escape' && D.getElementById('jpVolOv')) cerrar(); });
  /* «Ver detalle» del panel de volumen del Builder (renderVolumen) */
  D.addEventListener('click', function(e){ var t = e.target; if(t && t.closest && t.closest('[data-jpvol="abrir"]')){ e.preventDefault(); abrir(); } });
  /* en vivo: al escribir en un bloque, el indicador (y el detalle abierto) se recalculan con una pausa corta */
  var pend = 0;
  D.addEventListener('input', function(e){
    var t = e.target; if(!t || !t.matches || !t.matches('#dayPanel textarea[data-bf="items"], #dayPanel input[data-bf="titulo"]')) return;
    clearTimeout(pend); pend = setTimeout(function(){ pintarChip(); var ov = D.getElementById('jpVolOv'); if(ov) pintar(ov); }, 450);
  });
  if(window.JPP && typeof window.JPP.sumarComandos === 'function'){
    window.JPP.sumarComandos(function(){ return [{ g: 'Acción', t: 'Volumen semanal por músculo (series vs rango recomendado)', run: abrir }]; });
  }
  window.JPVol = { calcular: calcular, perfilTxt: perfilTxt, porDia: porDia, ejerciciosDeBloque: ejerciciosDeBloque, esTrabajo: esTrabajo, abrir: abrir, cerrar: cerrar, pintarChip: pintarChip };
  try{ pintarChip(); }catch(e){}
})();

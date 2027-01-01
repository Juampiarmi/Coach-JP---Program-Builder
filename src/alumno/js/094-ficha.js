/* =========================================================
   VISTA «TABLA» de la sesión del alumno (v110: es la vista del día, sin selector; Imprimir como ícono discreto)
   La tabla muestra el día entero como planilla: bloques numerados y columnas fijas para toda la sesión
   (SETS · REPS · CARGA / % · PAUSA), alineadas exactas bajo su rótulo; la que un bloque no usa queda en blanco, sin rótulo.
     · Solo presentación: se arma leyendo las tarjetas ya pintadas (mismo nombre corto, misma semana, mismos
       cambios «solo por hoy», kg/lbs). No escribe en el plan, ni en lo registrado, ni en ninguna clave.
     · Lo interactivo sigue en las tarjetas: tocar el nombre abre su tarjeta (registro, RIR); el video, el descanso
       y «Iniciar WOD» usan los botones de la tarjeta (mismo reproductor, mismo reloj). Los tips de coaching de cada
       ejercicio se abren en un panel (se leen de las pautas de la tarjeta, sin copiarlos a ningún lado).
     · «Imprimir» arma una hoja A4 clara, sin botones, para imprimir o guardar en PDF.
     · v110: la sesión se ve siempre en tabla. Tocar un ejercicio abre su tarjeta (registro de carga / RIR) y «Volver a la tabla»
       regresa a esa fila; al cambiar de día se vuelve a la tabla. El video muestra su miniatura (jpMiniatura, el mismo lector
       de las tarjetas) con un play sutil, y sin miniatura queda el ícono de línea. Nada se guarda.
   API: window.jpFicha = { modo(), poner(modo), filas(dayView), imprimir(), vista(), cerrarVista(), pintar(), tocar(id), irA(id), volver(), tips(id), cerrarTips(), sinCorte(html), cargaDelNombre(nombre) }
========================================================= */
(function(){
  'use strict';
  var D = document, MODO = 'ficha', ultDv = null, UNIDAD = '.jp-sb-ex, .jp-sb-subex-resumen', pend = 0, volverA = null;
  function $$(s, r){ return Array.prototype.slice.call((r || D).querySelectorAll(s)); }
  function plano(el){ return String(el ? el.textContent : '').replace(/\s+/g, ' ').trim(); }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function propio(u, sel){ return $$(sel, u).filter(function(x){ return x.closest(UNIDAD) === u; })[0] || null; }
  function cap(s){ s = String(s || '').trim(); return s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : ''; }
  function seg(n){ n = parseInt(n, 10); if(!(n > 0)) return ''; if(n < 60) return n + ' s'; var m = Math.floor(n / 60), s = n % 60; return m + ':' + (s < 10 ? '0' : '') + s; }      /* m:ss, como un reloj */
  function low(t){ return String(t || '').toLowerCase().replace(/[:·\s]+/g, ' ').trim(); }
  function dvActiva(){ return D.querySelector('.day-view.active'); }

  /* ---------- lectura de las tarjetas ---------- */
  function filaSB(u, b){
    var head = u.querySelector(':scope > .jp-sb-ex-head, :scope > .jp-sb-subex-head'), tit = head && head.querySelector('.jp-sb-ex-nombre, .jp-sb-subex-tit');
    var c = tit ? tit.cloneNode(true) : null, en = c && c.querySelector('.jp-nom-en'); if(en) en.remove();
    var nombre = c ? plano(c) : '', corto = tit && tit.getAttribute('data-corto');
    var vn = propio(u, '.jp-vn'), vr = propio(u, '.jp-vr'), vls = $$('.jp-vl', u).filter(function(x){ return x.closest(UNIDAD) === u; });
    var uni = plano(vls[vls.length - 1]).toLowerCase(), reps = plano(vr);
    var pir = propio(u, '.jp-db-pir'); if(pir && pir.getAttribute('data-pir')) reps = pir.getAttribute('data-pir');
    if(reps && uni && !/rep/.test(uni)) reps += ' ' + (/seg/.test(uni) ? 's' : uni);
    var sets = plano(vn);
    if(!sets){ var bs = u.closest('.jp-sb-biset'), r = bs && /(\d+(?:\s*[-–]\s*\d+)?)\s*rondas?/i.exec(plano(bs.firstElementChild) || plano(bs)); if(r) sets = r[1].replace(/\s+/g, ''); }
    var cg = propio(u, '.jp-db-carga b'), rir = propio(u, '.jp-db-rir b'), chip = propio(u, '.jp-ec-chip'), tempo = propio(u, '.jp-db-tempo b');
    var carga = plano(cg) || (rir ? 'RIR ' + plano(rir) : '') || plano(chip);
    var rest = propio(u, '[data-rest-go]'), nop = propio(u, '.jp-db-nopause'), pausa = rest ? seg(rest.getAttribute('data-rest-go')) : '';
    if(!pausa && nop) pausa = 'sin pausa';
    if(!pausa && u.matches('.jp-sb-subex-resumen')){ var sig = u.parentElement && u.parentElement.nextElementSibling; if(sig && /sin pausa/i.test(plano(sig))) pausa = 'sin pausa'; }
    var vid = propio(u, '.jp-ux-vid[data-yt]'), reg = propio(u, '.jp-tb-abrir em');
    var f = { tipo: 'ej', cod: plano(head && head.querySelector('.jp-sb-ex-id, .jp-sb-letra')), nombre: corto || nombre, completo: nombre, sub: tempo ? 'Tempo ' + plano(tempo) : '',
      sets: sets, reps: reps, carga: carga, pausa: pausa, restBtn: rest, vidBtn: vid, reg: plano(reg).replace(/\s*series?$/i, ''), el: u };
    if(!reps && u.closest('section.jp-fl')){ cantFL(propio(u, '.jp-fl-q'), f); detFL(propio(u, '.jp-fl-det'), f); }      /* v112: ejercicio de un formato libre (cantidad y carga en el tablero .jp-fl) */
    if(!f.reps){ var cx = cadenaDe(nombre); if(cx && cx.contados && !esWod(u)){ f.reps = cx.contados.reps; f.nombre = f.completo = cx.contados.nombre; if(cx.carga && !f.carga) f.carga = cx.carga; } }      /* v118: «2 Snatch Balance + 1 Overhead Squat» cada 90 s: REPS 2+1 */
    if(!f.reps && (cfDisc() || canonico(b))) cantNombre(f);      /* v121 */
    return sepCue(f);
  }
  /* v121 · fuera de Bodybuilding, una distancia, unas calorías o un tiempo pegados al nombre («30m Farmer carry», «Row 350m», «12 cal Echo bike») son la
     cantidad del renglón (REPS / TIEMPO); solo con unidad, para no confundir «C2 Bike» o «T2B» */
  var RX_CANT_INI = /^(\d+(?:[.,]\d+)?)\s*(m|mts|km|cal|s|seg|min)\s+([A-Za-zÁÉÍÓÚÑáéíóúñ].*)$/i, RX_CANT_FIN = /^(.*[A-Za-zÁÉÍÓÚÑáéíóúñ)])\s+(\d+(?:[.,]\d+)?)\s*(m|mts|km|cal|s|seg|min)$/i;
  function cantNombre(f){
    var n = String(f.nombre || ''), m = RX_CANT_INI.exec(n), x = m ? { v: m[1], u: m[2], n: m[3] } : ((m = RX_CANT_FIN.exec(n)) ? { v: m[2], u: m[3], n: m[1] } : null);
    if(!x) return f;
    f.reps = x.v + ' ' + x.u.toLowerCase().replace(/^seg$/, 's').replace(/^mts$/, 'm'); f.nombre = x.n.trim(); f.completo = f.completo === n ? f.nombre : f.completo;
    return f;
  }
  /* v110: una indicación pegada al nombre con guion («Elevación lateral posterior … - Meñique arriba») va al subtítulo: el nombre queda corto */
  function sepCue(f){
    var m = /^(.{4,}?)\s+[-–—]\s+([A-Za-zÁÉÍÓÚÑáéíóúñ][^0-9]{2,44})$/.exec(String(f.nombre || '')); if(!m) return f;
    var cue = m[2].trim(); cue = cue.charAt(0).toUpperCase() + cue.slice(1);
    f.nombre = m[1].trim(); f.sub = f.sub ? cue + ' · ' + f.sub : cue;
    return f;
  }
  var RX_X = /^(.*?)\s+[x×]\s+(.+)$/i;
  /* v120 · la cantidad de un tramo es un número suelto («20», «100m», «10/7 cal», «30s») o «Max reps»: un dígito dentro de una palabra («T2B», «C2 Bike») no es una cantidad */
  var RX_CANT = /(?:^|[\s(])(?:[x×]?\d+(?:[.,\/]\d+)*[a-z"']{0,4}|max)(?=[\s,)]|$)/i;
  /* v118 · cadena de movimientos: dos o más tramos separados por « + » con su propia cantidad. contados = todos los tramos empiezan con un entero */
  function cadenaDe(t){
    var at = /^(.*?\S)\s*@\s*(.+)$/.exec(t), base = (at ? at[1] : t).replace(/^(?:ronda|round)\s*\d+\s*:\s*/i, '').trim(), tr = base.split(/\s+\+\s+/);
    if(tr.length < 2 || !tr.every(function(x){ return /[A-Za-zÁÉÍÓÚáéíóúñ]{2,}/.test(x); }) || tr.filter(function(x){ return RX_CANT.test(x); }).length < 2) return null;
    var r = { texto: base, carga: at ? at[2].trim() : '', contados: null };
    if(tr.every(function(x){ return /^\d{1,2}\s+[A-Za-zÁÉÍÓÚáéíóúñ]/.test(x); })) r.contados = { reps: tr.map(function(x){ return parseInt(x, 10); }).join('+'), nombre: tr.map(function(x){ return x.replace(/^\d{1,2}\s+/, ''); }).join(' + ') };
    return r;
  }
  /* el renglón está dentro de un trabajo contra reloj o por rondas (AMRAP, For Time, intervalos, escalera, warm up por rondas): ahí los tramos son trabajo, no un complejo */
  function esWod(el){
    var sec = el && el.closest ? el.closest('section.jp-fl') : null, fm = sec ? sec.getAttribute('data-fmt') : '';
    if(sec){      /* v121b: en un bloque de fuerza «3 sets:» / «4 series:» son series de un levantamiento, no las rondas de un WOD */
      var bk = el.closest('.block'); if(fm === 'rondas' && bk && /cat-strength/.test(bk.className) && setsEscritos(bk)) return false;
      return !/^(?:every|emom|lista)?$/.test(fm || '');
    }
    var b = el && el.closest ? el.closest('.block') : null; if(!b) return false;
    if(/cat-(?:warmup|metcon|accessory)/.test(b.className)) return true;
    return /\b(?:amrap|for\s*time|rft|chipper|rounds?|rondas?|on\s*\/|work|intervalos?|tabata|escalera|ladder)\b/i.test(plano(b.querySelector('.jp-cf-fmtbadge')) + ' ' + plano(b.querySelector('.jp-ux-cab')) + ' ' + plano(b.querySelector('.jp-cf-header')));
  }
  function filaTexto(el, nombreTxt){
    var t = String(nombreTxt != null ? nombreTxt : plano(el)).replace(/\s*🔍\s*$/, '').replace(/^\/\/\s*/, '').replace(/(\d)(reps?|cal|kg|mts?)\b/gi, '$1 $2').replace(/([A-Za-zÁÉÍÓÚáéíóúñ])\(/g, '$1 (').replace(/(\S)@/g, '$1 @').trim(), f = { tipo: 'ej', cod: '', nombre: t, sub: '', sets: '', reps: '', carga: '', pausa: '', el: el };
    /* v117: «5x3 Back Squat @ 80%», «Back Squat 5x3 @ 80%» y el complejo «5x(1+1) Hang Power Snatch + Overhead Squat»: series, reps y carga van a sus columnas */
    var sxr = /^(\d{1,2})\s*[x×]\s*(\(\s*\d{1,2}(?:\s*\+\s*\d{1,2})+\s*\)|\d+(?:\s*[-–]\s*\d+)?(?:\s*(?:s|seg|m|cal)\b)?)\s+([A-Za-zÁÉÍÓÚÑáéíóúñ].*)$/i.exec(t);
    if(!sxr){ var sxq = /^([A-Za-zÁÉÍÓÚÑáéíóúñ].*?)\s+(\d{1,2})\s*[x×]\s*(\(\s*\d{1,2}(?:\s*\+\s*\d{1,2})+\s*\)|\d+(?:\s*[-–]\s*\d+)?)(\s*@.*)?$/i.exec(t); if(sxq) sxr = [sxq[0], sxq[2], sxq[3], sxq[1] + (sxq[4] || '')]; }
    if(sxr){ f.sets = sxr[1]; f.reps = sxr[2].replace(/[()\s]/g, ''); f.nombre = sxr[3].trim(); var at0 = /^(.*?\S)\s*@\s*(.+)$/.exec(f.nombre); if(at0){ f.nombre = at0[1]; f.carga = at0[2]; } }
    /* v118 · cadena con « + » y cantidades propias («20 Hollow rocks + 10 V-ups», «Ski erg 100m + 10 Plank down ups»): una sola fila legible, sin despegar
       la primera cantidad a REPS. En un bloque de fuerza que no es WOD (Every, «15 min:», series) con todos los tramos contados («2 Snatch Balance + 1 Overhead Squat»)
       es un complejo de barra: REPS «2+1» y el nombre de los movimientos */
    var cad = sxr ? null : cadenaDe(t);
    if(cad){
      f.nombre = cad.texto; if(cad.carga) f.carga = cad.carga;
      if(cad.contados && !esWod(el)){ f.reps = cad.contados.reps; f.nombre = cad.contados.nombre; }
      f.cadena = true; f.completo = f.nombre; var rp0 = /^(?:ronda|round)\s*(\d+)\s*:/i.exec(t); if(rp0 && !f.cod) f.cod = 'Ronda ' + rp0[1];
      if(window.jpEC && typeof window.jpEC.corto === 'function' && !/\s\+\s/.test(f.nombre)){ try{ f.nombre = window.jpEC.corto(f.nombre) || f.nombre; }catch(e){} }
      var vid0 = el.querySelector('.jp-ux-vid[data-yt], [data-yt]'); if(vid0) f.vidBtn = vid0;
      return sepCue(f);
    }
    var m = sxr ? null : RX_X.exec(t); if(m && m[2].length < 40){ f.nombre = m[1]; f.reps = m[2]; }
    var q = /^(\d+(?:[.,]\d+)?(?:[\/–-]\d+(?:[.,]\d+)?)?\s*(?:cal|m|mts|reps?|s|seg|min)?)\s+([A-Za-zÁÉÍÓÚÑáéíóúñ].*)$/i.exec(f.nombre);
    if(!f.reps && q){ f.reps = q[1]; f.nombre = q[2]; }
    var at = /^(.*?)\s*@\s*(.+)$/.exec(f.reps || ''); if(at){ f.reps = at[1]; f.carga = at[2]; }
    var lado = /^(.*?\d.*?)\s*(?:por|c\/|cada)\s*lado$/i.exec(String(f.reps || '')); if(lado){ f.reps = lado[1]; f.sub = 'Por lado'; }      /* v112: «10-12 reps por lado» */
    f.reps = String(f.reps || '').replace(/^(\d+(?:\s*[-–]\s*\d+)?)\s*reps?$/i, '$1');
    var par = /^(.*?\d.*?)\s*\(([^)]{3,})\)\s*$/.exec(f.reps); if(par){ f.reps = par[1]; f.sub = cap(par[2]); }
    f.reps = f.reps.replace(/(\d)\s*segundos?\b/gi, '$1 s').replace(/(\d)\s*minutos?\b/gi, '$1 min');
    if(/^(de|del)\s+\S/i.test(f.nombre)){ f.nombre = f.nombre.replace(/^(de|del)\s+/i, ''); f.nombre = f.nombre.charAt(0).toUpperCase() + f.nombre.slice(1); }
    if(/^[A-ZÁÉÍÓÚÑ0-9 ,.()\/'&-]{6,}$/.test(f.nombre)) f.nombre = cap(f.nombre);
    f.completo = f.nombre; f.nombre = f.nombre.replace(/\s*\(([A-Z][A-Za-z0-9' \/&-]+)\)\s*$/, '');      /* el inglés entre paréntesis queda en la tarjeta; una aclaración en español («(agarre cerrado)») se conserva */
    if(window.jpEC && typeof window.jpEC.corto === 'function'){ try{ f.nombre = window.jpEC.corto(f.nombre) || f.nombre; }catch(e){} }      /* mismo nombre corto que las tarjetas */
    var vid = el.querySelector('.jp-ux-vid[data-yt], [data-yt]'); if(vid) f.vidBtn = vid;
    return sepCue(f);
  }
  /* v121 · la cabecera de la tarjeta CrossFit trae el formato y el descanso en dos piezas («EVERY 90S X 5 SETS» + «DESCANSO 1:30»): se leen separadas */
  function uxCab(b){ var c = b.querySelector('.jp-ux-cab'); if(!c) return ''; var p = $$(':scope > *', c).map(plano).filter(Boolean); return p.length > 1 ? p.join(' · ') : plano(c); }
  /* v121 · rondas de la cabecera: «2 rondas aumentando la intensidad» o «Every 90s x 5 sets» también son la columna SETS (nunca «5 rounds for time») */
  var RX_RONDAS_COLA = /^(\d+(?:\s*[-–]\s*\d+)?)\s*(?:sets?|series|rounds?|rondas?|vueltas?)(?:\s+(?!(?:for|of|de|del|x|por|para|en)\b)([A-Za-zÁÉÍÓÚÑáéíóúñ][^\d:]{1,40}?))?\s*:?$/i;
  var RX_CADA_SETS = /^((?:every|cada|e)\s*\d+(?::\d{2})?\s*(?:s|seg\w*|sec\w*|min\w*|'|")?)\s*[x×]\s*(\d+(?:\s*[-–]\s*\d+)?)\s*(?:sets?|series|rounds?|rondas?)$/i;
  function setsCab(t){ t = String(t || '').split(' · ')[0].trim().replace(RX_TIPO, ''); var c = RX_CADA_SETS.exec(t), m = c || RX_RONDAS_COLA.exec(t); return m ? (c ? m[2] : m[1]).replace(/\s+/g, '') : ''; }
  function rondasFmt(h, ej){
    var p0 = String(h.fmt || '').split(' · '), sc = RX_CADA_SETS.exec(p0[0]), rc = !sc && RX_RONDAS_COLA.exec(p0[0]), nS = sc ? sc[2] : rc ? rc[1] : '';
    if(nS && ej.length && ej.every(function(f){ return f.sets === nS.replace(/\s+/g, ''); })){ p0[0] = sc ? sc[1] : rc[2] ? cap(rc[2]) : ''; h.fmt = p0.filter(Boolean).join(' · '); }
  }
  function filasCF(b){
    var out = [], cab = uxCab(b), sets = (/^(\d+(?:\s*[-–]\s*\d+)?)\s*(?:sets?|series|rounds?|rondas?)$/i.exec(cab) || [])[1] || '';
    if(!sets && (cfDisc() || canonico(b))) sets = setsCab(cab);
    $$('.jp-cf-rows > .jp-cf-row', b).forEach(function(r){
      var rest = r.querySelector('.jp-cf-rest[data-rest-sec]');
      if(rest){ if(out.length && !out[out.length - 1].pausa){ out[out.length - 1].pausa = seg(rest.getAttribute('data-rest-sec')); out[out.length - 1].restBtn = rest; } else out.push({ tipo: 'pausa', nombre: 'Pausa', pausa: seg(rest.getAttribute('data-rest-sec')), restBtn: rest, el: r }); return; }
      if(r.matches('.jp-cf-micro-row')){ out.push({ tipo: 'nota', texto: plano(r), el: r }); return; }
      var rb = r.matches('.jp-cf-restbar') && /^(?:rest|descanso|pausa)\s*:?\s*(\d[\d:]*(?:\s*[-–]\s*\d[\d:]*)?\s*(?:s|seg|sec|min)?)\s*$/i.exec(plano(r));      /* v121: «Rest: 1:30» al cierre es la pausa, no un ejercicio */
      if(rb){ if(out.length && out[out.length - 1].tipo === 'ej' && !out[out.length - 1].pausa) out[out.length - 1].pausa = rb[1]; else out.push({ tipo: 'pausa', nombre: 'Pausa', pausa: rb[1], el: r }); return; }
      if(r.matches('.jp-cf-interval')){ var rn0 = r.querySelector('.jp-cf-rn'), rnC = rn0 ? rn0.cloneNode(true) : null; if(rnC) $$('.jp-cf-rv', rnC).forEach(function(z){ z.remove(); }); out.push({ tipo: 'sub', texto: [plano(rnC), plano(r.querySelector('.jp-cf-rv'))].filter(Boolean).join(' · '), el: r }); return; }      /* v118: la consigna de intervalos es la cabecera de la parte, no un ejercicio («x 5 rounds2min ON») */
      /* v117: la cabecera «3 Rounds» que la tarjeta ya muestra arriba va a la columna SETS (no es un ejercicio); «[ MIN 2 ] 10 Toes to Bar» es la estación 2 */
      if(r.matches('.jp-cf-header')){ var mh = /^\W*(\d+(?:\s*[-–]\s*\d+)?)\s*(?:sets?|series|rounds?|rondas?)\b\s*:?\s*$/i.exec(plano(r)); if(mh){ if(!sets) sets = mh[1].replace(/\s+/g, ''); return; } if(r.matches('.jp-ux-oculto')){ var to = plano(r); if(/:\s*$/.test(to) && to.length < 60) out.push({ tipo: 'sub', texto: to.replace(/:\s*$/, ''), oculto: true, el: r }); return; } }      /* v119: el encabezado oculto de la 1.ª parte cuenta para el AMRAP doble */
      var mn = r.querySelector('.jp-cf-min'), est = mn ? (/(\d+(?:\s*[-–]\s*\d+)?)/.exec(plano(mn)) || [])[1] : '';
      var t = plano(r).replace(/\bINICIAR REST.*$/i, '').trim(); if(!t) return;
      var ms0 = !mn && /^(\d+(?:\s*[-–]\s*\d+)?)\s*(?:sets?|series|rounds?|rondas?)\s*:?$/i.exec(t); if(ms0){ if(!sets) sets = ms0[1].replace(/\s+/g, ''); return; }      /* v120: «2 Rounds» suelto es la cantidad de rondas, no un ejercicio */
      if(/:\s*$/.test(t) && t.length < 60){ out.push({ tipo: 'sub', texto: t.replace(/:\s*$/, ''), el: r }); return; }
      if(mn) t = t.replace(plano(mn), '').trim();
      var f = filaTexto(r, t);
      if(est){ f.cod = (mn.classList.contains('jp-cf-rd') ? 'Ronda ' : 'MIN ') + est.replace(/\s+/g, ''); }      /* v118: «[ RONDA 3 ]» sigue siendo Ronda 3 */
      if(!f.reps && !f.carga && !f.cadena && t.length > 38 && !/\d/.test(t.slice(0, 4))){ out.push({ tipo: 'nota', texto: t, el: r }); return; }      /* v118: una cadena «Ronda 2: 30s L-sit hold + 15 GHD sit-ups» es una fila, no una nota */
      if(!f.reps && (cfDisc() || canonico(b))) cantNombre(f);      /* v121: «Row 350m» */
      if(cfDisc() || canonico(b)) ladoNombre(f);
      if(sets && !f.sets && !/^ronda\s*\d/i.test(f.cod || '')) f.sets = sets.replace(/\s+/g, ''); out.push(f);
    });
    notasCF(b, out);
    return out;
  }
  /* v115: las notas del coach de un bloque CrossFit viven en el desplegable del foquito de la tarjeta (.jp-cf-nota); en la tabla van al
     foquito de su ejercicio (por código A1 o por nombre) y las del bloque entero al foquito de la cabecera, como en Bodybuilding */
  function notasCF(b, out){
    var ns = $$('.jp-cf-nota', b).map(function(n){ return { lb: n.getAttribute('data-nota-lb') || '', tx: plano(n.querySelector('p')) }; }).filter(function(n){ return n.tx; });
    if(!ns.length) return;
    var ejs = out.filter(function(f){ return f.tipo === 'ej'; });
    ns.forEach(function(n){
      var dest = null;
      if(n.lb){
        var cod = (/^([A-F]\d{1,2})\s*\u00b7/.exec(n.lb) || [])[1], nm = nrm(n.lb.replace(/^[A-F]\d{1,2}\s*\u00b7\s*/, '').replace(/\u2026$/, ''));
        dest = (cod && ejs.filter(function(f){ return String(f.cod || '').toUpperCase() === cod; })[0]) ||
          ejs.filter(function(f){ var x = nrm(f.completo || f.nombre); return x && nm && (x === nm || x.indexOf(nm) >= 0 || nm.indexOf(x) >= 0); })[0] || null;
      }
      if(!dest && ejs.length === 1) dest = ejs[0];
      if(dest) (dest.notasCF = dest.notasCF || []).push(n.tx); else (out.tipsB = out.tipsB || []).push(n.tx);
    });
  }
  /* v110: circuitos con el formato de sesión importada (EMOM, «Every 3:00 x 3 sets», core y estabilidad): renglones .ex-row / .ex-name,
     estación .core-est (01, 02…) y descansos en .circuit-note. Antes la tabla los dejaba en «Abrí el detalle para ver este bloque». */
  var RX_SETS = /^x?\s*(\d+(?:\s*[-–]\s*\d+)?)\s*(?:sets?|series|rounds?|rondas?)\s*:?$/i;
  function filasCircuito(b){
    var out = [], sets = '';
    $$('.ex-row, .circuit-note', b).forEach(function(r){
      if(r.matches('.circuit-note')){
        var t = plano(r).replace(/^[—–-]+\s*|\s*[—–-]+$/g, '').trim(); if(!t) return;
        var mp = /^(?:rest|descanso|pausa)\s+(\d+:\d{2}|\d+\s*(?:s|seg|segundos?|min|minutos?)\b)/i.exec(t);
        if(mp){ var p = mp[1].replace(/\s*(?:seg|segundos?)$/i, ' s').replace(/\s*minutos?$/i, ' min');
          var ult = out[out.length - 1]; if(ult && ult.tipo === 'ej' && !ult.pausa) ult.pausa = p; else out.push({ tipo: 'pausa', nombre: 'Pausa', pausa: p, el: r }); return; }
        if(!out.some(function(x){ return x.tipo === 'sub' && x.texto === t; })) out.push({ tipo: 'sub', texto: t, el: r }); return;
      }
      var nm = r.querySelector('.ex-name'); if(!nm) return;
      var c = nm.cloneNode(true); $$('a, .video-link, .mag, .jp-emo, button', c).forEach(function(z){ z.remove(); });
      var dt = r.querySelector('.ex-detail'), tx = (plano(c) + (dt ? ' ' + plano(dt) : '')).replace(/\(\s+/g, '(').trim(); if(!tx) return;      /* el formato viejo parte el renglón en nombre + detalle */
      var ms = RX_SETS.exec(tx) || /^(?:quality\s+)?(?:sets?|series|rounds?|rondas?)\s*:\s*(\d+(?:\s*[-–]\s*\d+)?)$/i.exec(tx); if(ms){ sets = ms[1].replace(/\s+/g, ''); return; }      /* «x 5 Sets», «2-3 Sets:», «Quality Rounds: 4» van a la columna SETS */
      if(/^time\s*cap\b/i.test(tx) && /time\s*cap/i.test(plano(b.querySelector('.block-header .block-subtitle')))) return;      /* el time cap ya está arriba */
      if(/:\s*$/.test(tx) && tx.length < 60){ out.push({ tipo: 'sub', texto: tx.replace(/:\s*$/, ''), el: r }); return; }
      var f = filaTexto(r, tx);
      if(dt && /^\d+(?:[.,]\d+)?(?:\s*[-–\/]\s*\d+)?(?:\s*(?:reps?|cal|m|mts|s|seg|min))?$/i.test(plano(dt)) && !f.reps){ f = filaTexto(r, plano(c)); f.reps = plano(dt).replace(/^(\d+(?:\s*[-–]\s*\d+)?)\s*reps?$/i, '$1'); }      /* «GHD sit ups» + detalle «15» */
      var at = /^(.*?\S)\s*@\s*(.+)$/.exec(f.nombre);
      if(at && !f.carga && at[1].split('(').length === at[1].split(')').length){ f.nombre = at[1]; f.carga = at[2]; }      /* «Power cleans @ RPE 7.5» (no la @ de una aclaración entre paréntesis) */
      var pp = /^(.*\S)\s*\(([^()]{11,})\)\s*$/.exec(f.nombre); if(pp){ f.nombre = pp[1]; var ac = pp[2].trim(); ac = ac.charAt(0).toUpperCase() + ac.slice(1); f.sub = f.sub ? ac + ' · ' + f.sub : ac; }      /* aclaración larga → subtítulo */
      f.cod = plano(r.querySelector('.core-est')); out.push(f);
    });
    if(sets) out.forEach(function(f){ if(f.tipo === 'ej' && !f.sets) f.sets = sets; });
    return out;
  }
  /* v112: trabajos especiales escritos en formato libre (EMOM, AMRAP, «Every 2:00 x 5», rondas con descanso 1:1 / 2:1, intervalos, circuitos y core):
     el tablero .jp-fl de 008-1 trae cada dato en su lugar (.jp-fl-q cantidad + unidad, .jp-fl-det carga / por lado, .jp-fl-d datos de la cabecera,
     .jp-fl-rest descanso). Se leen por separado, así nunca se pegan «12reps», «Descanso1:1» ni el inglés al nombre; el registro del WOD,
     «Cambiar», el reloj y los videos no entran como renglones. */
  var RX_LADO = /^(?:por|c\/|cada)\s*lado$|^por\s+(?:pierna|brazo)$/i;
  function hijosTxt(el, sel){ return el ? $$(sel, el).map(plano).filter(Boolean) : []; }
  function cantFL(q, f){
    if(!q) return;
    var fallo = q.querySelector('.jp-fl-f'); if(fallo){ f.reps = plano(fallo); return; }
    var v = plano(q.querySelector('b')), u = plano(q.querySelector('small')).toLowerCase(), acu = /acumul/i.test(plano(q.querySelector('em')));
    var sx = /^(\d+(?:\s*[-–]\s*\d+)?)\s*[×x]\s*(.+)$/.exec(v); if(sx){ if(!f.sets) f.sets = sx[1].replace(/\s+/g, ''); v = sx[2]; }
    f.reps = v + (u && !/^reps?$/.test(u) ? (/reps por ronda/.test(u) ? '' : ' ' + u) : '');
    if(/reps por ronda/.test(u) && /\+/.test(v)) f.sub = f.sub ? f.sub + ' · por ronda' : 'Por ronda';
    if(acu) f.sub = f.sub ? 'Acumulá · ' + f.sub : 'Acumulá';
  }
  function detFL(det, f){
    if(!det) return;
    var kg = [], sub = [];
    $$(':scope > span', det).forEach(function(s){ var t = plano(s); if(!t) return; if(s.matches('.jp-fl-kg, .jp-fl-esf') || /\d\s*(?:kg|lbs?|%)\b|^(?:rpe|rir)\b|@/i.test(t)) kg.push(t); else if(RX_LADO.test(t)) sub.unshift('Por lado'); else if(low(t) !== low(f.completo || f.nombre)) sub.push(t.charAt(0).toUpperCase() + t.slice(1)); });
    if(kg.length && !f.carga) f.carga = kg.join(' · ');
    if(sub.length){ var s = sub.join(' · '); f.sub = f.sub ? s + ' · ' + f.sub : s; }
  }
  /* cabecera compacta de una parte: el formato con su duración o rondas («EMOM 9 min», «Cada 2:00 · 5 series», «Intervalos 40 s / 20 s · 6 min»)
     y aparte los datos cortos (descanso 1:1 / 2:1, tope, objetivo, ritmo) como fichas debajo */
  function cabFL(sec){
    var h = sec.querySelector(':scope > .jp-fl-h'), o = { fmt: '', meta: [] }; if(!h) return o;
    var t = plano(h.querySelector('.jp-fl-ht > b')), sub = plano(h.querySelector('.jp-fl-ht > span')), p = t ? [t] : [], tr = '', pa = '';
    $$('.jp-fl-ds > .jp-fl-d', sec).forEach(function(d){
      var k = plano(d.querySelector('small')).toLowerCase(), v = plano(d.querySelector('b')); if(!v) return;
      if(k === 'series' || k === 'rondas') p.push(v + ' ' + k);
      else if(k === 'trabajo') tr = v; else if(k === 'pausa') pa = v;
      else if(k === 'total') p.push(v);
      else if(k === 'descanso') o.meta.push(['Descanso', v.replace(/\s*·.*$/, '')]);
      else if(k === 'tope') o.meta.push(['Tope', v]);
      else if(/objetivo/.test(k)) o.meta.push(['Objetivo', v]);
      else if(k === 'ritmo') o.meta.push(['Ritmo', v]);
    });
    if(tr || pa){ var tp = (tr || '–') + ' / ' + (pa || '–'); if(t) p[0] = t + ' ' + tp; else p.unshift(tp); }
    var esq = hijosTxt(sec.querySelector(':scope > .jp-fl-esq'), 'b'); if(esq.length) p.push(esq.join('-'));
    if(sub && !p.some(function(x){ return low(x) === low(sub); })) o.meta.push(['', sub]);
    o.fmt = p.join(' · ');
    return o;
  }
  function textosFL(sec, out){
    $$(':scope > .jp-fl-tx', sec).forEach(function(x){
      var tit = plano(x.querySelector(':scope > b')), ps = hijosTxt(x, ':scope > p'); if(!ps.length) return;
      out.push({ tipo: 'nota', texto: (tit ? tit + ': ' : '') + ps.join(' '), el: x });
    });
  }
  function filasFL(b){
    var out = [], secs = $$('section.jp-fl', b).filter(function(s){ return !s.parentElement.closest('section.jp-fl'); }), cabs = [];
    $$('section.jp-fl, .jp-fl-puente', b).forEach(function(s){
      if(s.matches('.jp-fl-puente')){ var bt = s.querySelector('[data-rest-go]'); out.push({ tipo: 'pausa', nombre: 'Pausa', pausa: seg(s.getAttribute('data-rest-sec')) || plano(s.querySelector('b')), restBtn: bt, el: s }); return; }
      if(secs.indexOf(s) < 0) return;
      var co = cabFL(s), cab = co.fmt, desde = out.length, sets = '';
      cabs.push(cab); if(secs.length > 1 && cab) out.push({ tipo: 'sub', texto: cab, el: s });
      if(co.meta.length) out.push({ tipo: 'meta', datos: co.meta, el: s });
      var ms = /^(\d+(?:\s*[-–]\s*\d+)?)\s*(?:rondas?|series|sets?)\b/i.exec(cab) || /·\s*(\d+(?:\s*[-–]\s*\d+)?)\s*(?:series|rondas)\b/i.exec(cab); if(ms) sets = ms[1].replace(/\s+/g, '');
      $$('.jp-sb-ex, .jp-sb-subex-resumen, ol.jp-fl-l > li.jp-fl-r', s).forEach(function(u){
        if(u.closest('section.jp-fl') !== s) return;
        if(u.matches('li')){
          if(u.matches('.jp-fl-r0')){ var tp = plano(u.querySelector('.jp-fl-n > span')).replace(/^descanso\s*/i, ''); out.push({ tipo: 'pausa', nombre: 'Pausa', pausa: tp || 'descanso', cod: plano(u.querySelector(':scope > em')), el: u }); return; }
          var sp = u.querySelector('.jp-fl-n > span'); if(!sp) return;
          var c = sp.cloneNode(true); $$('.jp-nom-en, button, a', c).forEach(function(z){ z.remove(); });
          var f = filaTexto(u, plano(c)); f.reps = ''; f.carga = f.carga || '';
          f.cod = plano(u.querySelector(':scope > em')); cantFL(u.querySelector(':scope > .jp-fl-q'), f); detFL(u.querySelector('.jp-fl-n > .jp-fl-det'), f);
          if(!f.reps && !u.querySelector(':scope > .jp-fl-q')){ var g = filaTexto(u, plano(c)); if(g.reps){ f.nombre = g.nombre; f.reps = g.reps; } }
          out.push(f); return;
        }
        out.push(filaSB(u, b));
      });
      var ejs = out.slice(desde).filter(function(f){ return f.tipo === 'ej'; });
      if(sets) ejs.forEach(function(f){ if(!f.sets && !/^ronda\s*\d/i.test(f.cod || '')) f.sets = sets; });      /* v118: «Ronda 3: …» ya es UNA ronda: no lleva las 5 series del bloque */
      var rs = s.querySelector(':scope > .jp-fl-rest[data-rest-sec]');
      if(rs && ejs.length){ var ul = ejs[ejs.length - 1]; ul.pausa = seg(rs.getAttribute('data-rest-sec')); ul.restBtn = rs.querySelector('[data-rest-go]') || null; }
      var pz = s.querySelector(':scope > .jp-fl-pausa'), mp = pz && /^descanso de (.+?) después de cada ejercicio$/i.exec(plano(pz));
      if(mp) ejs.forEach(function(f){ if(!f.pausa) f.pausa = mp[1]; }); else if(pz) out.push({ tipo: 'nota', texto: plano(pz), el: pz });
      var cg = $$(':scope > .jp-fl-cargas > span', s).map(function(x){ return plano(x.querySelector('small')) + ' ' + plano(x.querySelector('b')); }).filter(function(t){ return t.trim(); });
      if(cg.length) out.push({ tipo: 'nota', texto: 'Carga por ronda: ' + cg.join(' · '), el: s });
      textosFL(s, out);
    });
    out.fmtFL = secs.length === 1 ? cabs[0] : '';
    return out;
  }
  /* v120 · «2 Rounds» suelto en una entrada en calor CrossFit / canónica es la cantidad de rondas de lo que sigue (SETS), no un ejercicio «Rounds» */
  function rondasWU(b, out){
    if(!(cfDisc() || canonico(b))) return out;
    var sets = '';
    out = out.filter(function(f){
      if(f.tipo === 'ej' && /^(?:sets?|series|rounds?|rondas?)$/i.test(String(f.nombre || '').trim()) && /^\d+(?:\s*[-–]\s*\d+)?$/.test(String(f.reps || '').trim())){ sets = f.reps.replace(/\s+/g, ''); return false; }
      if(f.tipo === 'ej' && sets && !f.sets) f.sets = sets;
      return true;
    });
    /* v121 · Warm up compacto: «Row 350m» lleva su cantidad, «(por brazo)» es Por lado, las rondas de la cabecera («2 rondas aumentando la intensidad»)
       van a SETS y la pausa entre rondas («Rest 60s») es el descanso del bloque, no una nota */
    var sc = sets ? '' : setsCab(uxCab(b)) || setsCab(plano(b.querySelector('.jp-cf-fmtbadge')).replace(/^\[\s*|\s*\]$/g, '')) || setsCab(plano(b.querySelector('.jp-cf-rows > .jp-cf-header')));
    out.forEach(function(f){ if(f.tipo !== 'ej') return; if(!f.reps || /^(?:MOB|ACT|CAL)$/i.test(f.reps)){ f.reps = ''; cantNombre(f); } ladoNombre(f); if(sc && !f.sets) f.sets = sc; });
    var rs = !out.some(function(f){ return f.pausa; }) && $$('.jp-cf-rest[data-rest-sec]', b);
    if(rs && rs.length === 1) out.push({ tipo: 'pausa', nombre: 'Pausa', pausa: seg(rs[0].getAttribute('data-rest-sec')), restBtn: rs[0], el: rs[0] });
    return out;
  }
  /* v121 · lista simple (Warm up de Sports) en formato canónico o CrossFit: «2 rondas aumentando la intensidad:» es la cantidad de rondas (columna SETS) y su
     aclaración va a la cabecera; la cantidad de la pastilla («Row» + «350m») es REPS / TIEMPO; «(por brazo)» se lee «Por lado»; «30s» se escribe «30 s» */
  var RX_LADO_FIN = /\s*\(?\b(?:por|c\/|cada)\s*(?:lado|brazo|pierna)\b\)?\s*$/i;
  function ladoNombre(f){ var m = RX_LADO_FIN.exec(String(f.nombre || '')); if(m && m.index > 2){ f.nombre = f.nombre.replace(RX_LADO_FIN, ''); f.sub = f.sub || 'Por lado'; } return f; }
  function planoCanon(b, out){
    if(!(cfDisc() || canonico(b))) return out;
    var sets = '', cab = '';
    out = out.filter(function(f){
      var m = f.tipo === 'ej' && !f.carga && /^\d+(?:\s*[-–]\s*\d+)?$/.test(String(f.reps || '').trim()) && /^(?:sets?|series|rounds?|rondas?|vueltas?)\b\s*(.*?)\s*:?\s*$/i.exec(String(f.completo || f.nombre || '').trim());
      if(m && !sets){ sets = String(f.reps).replace(/\s+/g, ''); cab = m[1]; return false; }
      return true;
    });
    out.forEach(function(f){
      if(f.tipo !== 'ej') return;
      if(!f.reps && f.pill && /^\d/.test(f.pill)) f.reps = f.pill;
      if(!f.reps) cantNombre(f);
      if(sets && !f.sets) f.sets = sets;
      ladoNombre(f);
      f.reps = String(f.reps || '').replace(/^(\d+(?:[.,]\d+)?(?:\s*[-–\/]\s*\d+)?)(s|m|km|min)$/i, '$1 $2');
    });
    /* la pausa entre rondas («Rest 60s», último renglón del bloque en el plan) que la lista simple no dibuja: va al cierre, como en CrossFit */
    var dat = datosBloque(b), its = dat && Array.isArray(dat.items) ? dat.items.map(function(l){ return String(l || '').trim(); }).filter(Boolean) : [], rl = /^(?:rest|descanso|pausa)\s*:?\s*(\d+(?::\d{2})?\s*(?:s|seg|sec|min)?)$/i.exec(its[its.length - 1] || '');
    if(rl && out.some(function(f){ return f.tipo === 'ej'; }) && !out.some(function(f){ return f.pausa; }) && segDe(rl[1])) out.push({ tipo: 'pausa', nombre: 'Pausa', pausa: seg(segDe(rl[1])), restSeg: segDe(rl[1]), el: b });      /* v121: con su reloj de descanso, como en CrossFit */
    if(cab) out.cab = cap(cab);
    return out;
  }
  function filasBloque(b){
    if(b.querySelector('section.jp-fl')) return filasFL(b);
    var u = $$(UNIDAD, b);
    if(u.length) return u.map(function(x){ return filaSB(x, b); });
    var pl = $$('.jp-sb-plain-nombre', b);
    if(pl.length) return planoCanon(b, pl.map(function(x){ var row = x.closest('.jp-sb-plain') || x, pill = row.querySelector('.jp-sb-plain-pill'), f = filaTexto(row, plano(x)); if(!f.carga && pill && /^@/.test(plano(pill))) f.carga = plano(pill).replace(/^@\s*/, ''); else if(pill) f.pill = plano(pill); return f; }));      /* v118: la carga de la pastilla («@ 80% max hoy») va a CARGA / % */
    var wu = $$('.wu-list > .wu-item, .wu-list > .wu-fase', b);
    if(wu.length) return rondasWU(b, wu.map(function(x){
      if(x.matches('.wu-fase')) return { tipo: 'sub', texto: plano(x), el: x };
      var c = x.cloneNode(true); $$('.wu-tag, .wu-badge, [class*="badge"], button', c).forEach(function(z){ z.remove(); });
      var dz = x.querySelector('.wu-dose'), nm = x.querySelector('.wu-name');
      if(dz && nm && /^(de|del|con|en|a)\s/i.test(plano(nm))) return filaTexto(x, plano(dz) + ' ' + plano(nm));
      if(dz && nm && /^\d+\s*s$/i.test(plano(dz)) && /\son\s*:/i.test(plano(nm))) return filaTexto(x, plano(nm).replace(/\s+on\s*:\s*/i, ' ' + plano(dz) + ' on / '));      /* «5 min» + «de práctica de …» es una sola frase */
      if(dz && nm){ var g = filaTexto(x, plano(nm)); if(!/^(MOB|ACT|CAL)$/i.test(plano(dz))){ if(g.reps && g.reps !== plano(nm)) g.nombre = plano(nm); g.reps = plano(dz).replace(/(\d)\s*segundos?\b/gi, '$1 s').replace(/(\d)\s*minutos?\b/gi, '$1 min'); } return g; }
      return filaTexto(x, plano(c));
    }));
    var cf = filasCF(b); if(cf.length) return cf;
    if(b.querySelector('.ex-row .ex-name')) return filasCircuito(b);
    return filasLibres(b);
  }
  /* v111: cualquier otro formato (core, cardio, EMOM o circuito armado a mano): se lee el texto del bloque renglón por renglón,
     sin el encabezado ni los botones, para que la Tabla lo muestre abierto. Lo que trae un número va como ejercicio; el resto, como pauta. */
  var FUERA_LIBRE = '.block-header, .jp-sb-head, .jp-sb-tag, .jp-sb-title, .jp-cf-head, .jp-cf-tag, .jp-cf-title, .jp-ux-cab, .jp-done-wrap, .jp-done-btn, .jp-done-line, .block-check, .jp-tb, .jp-qc, .jp-ex-box, .jp-pautas, .jp-cf-notas, .circuit-note, details, button, a, input, select, textarea, label, script, style, svg, [hidden], [aria-hidden="true"], .blk-tag, .jp-cont-reg, .jp-sb-biset-reg, .wf-sheet-drawer, .block-notes, .jp-blk-pos, .jp-nom-en, .jp-ux-vid';
  var BLOQUES_TXT = /^(DIV|P|LI|SECTION|ARTICLE|UL|OL|H[1-6]|HEADER|FOOTER|TABLE|TR|TD|BLOCKQUOTE)$/;
  function filasLibres(b){
    var c = b.cloneNode(true), out = [], vistos = {};
    $$(FUERA_LIBRE, c).forEach(function(z){ if(z.parentNode) z.parentNode.removeChild(z); });
    $$('*', c).forEach(function(e){ e.parentNode.insertBefore(D.createTextNode(' '), e.nextSibling); });      /* v112: «12» + «reps» en elementos separados no se pegan («12reps», «Descanso1:1») */
    $$('*', c).forEach(function(e){
      if(!BLOQUES_TXT.test(e.tagName) || out.length >= 14) return;
      if(Array.prototype.some.call(e.children, function(k){ return BLOQUES_TXT.test(k.tagName); })) return;      /* solo hojas: un renglón por elemento */
      var t = plano(e).replace(/\s*🔍\s*$/, '').replace(/^\/\/\s*/, '').trim(); if(t.length < 3 || vistos[t.toLowerCase()]) return; vistos[t.toLowerCase()] = 1;
      if(/^(iniciar|completar|ver video|video|registrar)\b/i.test(t)) return;
      if(/:\s*$/.test(t) && t.length < 60){ out.push({ tipo: 'sub', texto: t.replace(/:\s*$/, ''), el: e }); return; }
      if(!/\d/.test(t) || t.length > 90){ out.push({ tipo: 'nota', texto: t, el: e }); return; }
      out.push(filaTexto(e, t));
    });
    return out;
  }
  function cabeceraBloque(b, i){
    var tit = b.querySelector('.jp-sb-title, .jp-cf-title'), cat = plano(b.querySelector('.jp-sb-tag .jp-cat') || b.querySelector('.jp-cf-tag')).replace(/^\[\s*|\s*\]\s*.*$/g, '').replace(/^crossfit\s*·\s*/i, '');
    var min = (/(\d+)\s*MIN/i.exec(plano(b.querySelector('.jp-sb-tmin, .jp-block-emphasis'))) || [])[1] || (/\((\d+)\s*MIN\)/i.exec(plano(b.querySelector('.block-header-text'))) || [])[1] || '';
    var fmt = plano(b.querySelector('.jp-cf-fmtbadge')).replace(/^\[\s*|\s*\]$/g, '') || uxCab(b);
    var bis = b.querySelector('.jp-sb-biset'), bisTx = bis ? (/(Biset|Triset|Triserie|Superserie|Circuito)[^·]*·\s*\d+(?:\s*[-–]\s*\d+)?\s*rondas?/i.exec(plano(bis)) || [''])[0] : '';
    var modB = plano(b.querySelector('.jp-sb-tag .jp-sb-mod'));      /* v113: badge de modalidad del importador («Circuito», «Intervalos») */
    if(modB){ if(bisTx) var lbM = /^(?:emom|amrap|hiit)$/i.test(modB) ? modB.toUpperCase() : cap(modB); if(bisTx) bisTx = bisTx.replace(/^(?:Biset|Triset|Triserie|Superserie|Circuito)/i, lbM); else if(!fmt) fmt = lbM; }
    var lbl = !tit && b.querySelector('.block-header .block-label');
    if(lbl){
      if(!fmt) fmt = plano(b.querySelector('.block-header .block-subtitle'));
      var foc = plano(b.querySelector('.blk-tag .bt-main b')); if(!cat && foc && !/\bestacion(es)?\b/i.test(foc)) cat = cap(foc);
    }
    var notas = $$(b.querySelector('.ex-row .ex-name') ? '.jp-cf-notas' : '.jp-cf-notas, .circuit-note', b).map(function(n){ return plano(n).replace(/^\[\s*NOTAS\s*\]\s*/i, ''); }).filter(function(t){ return t && t.length > 3; });
    var cl = /cat-warmup/.test(b.className) ? 'wu' : /cat-metcon/.test(b.className) ? 'mc' : /cat-accessory/.test(b.className) ? 'ac' : 'st';
    var reloj = $$('button', b).filter(function(x){ return /^\s*INICIAR\s+(WOD|EMOM|TIMER|RELOJ|AMRAP)/i.test(plano(x)); })[0] || null;
    var titulo = (plano(tit) || (lbl ? plano(lbl).replace(/^Bloque\s+[A-Z0-9]{1,2}\s*[·:–—-]\s*/i, '') : '') || plano(b.querySelector('.block-header-text')).replace(/\s*\(\d+\s*MIN\)\s*▾?$/i, '').replace(/▾$/, ''))
      .replace(/^(?:Fuerza principal|Fuerza|Hipertrofia|Accesorios?|Core|Entrada en calor|Activaci[oó]n)\s*[–—:-]\s*/i, '').replace(/^(?:Biset|Triserie|Circuito)\s*[·:–-]?\s*/i, '');
    if(!titulo) titulo = plano(tit) || cat;      /* v112: un bloque titulado solo «Circuito» no queda sin título */
    var foco = '';
    if(/\s\+\s/.test(titulo)){      /* «Remo … + Elevaciones …»: los ejercicios ya son los renglones; el título es el foco del objetivo («trabajo de espalda y hombro lateral») */
      var ob = $$('.jp-ex-box', b).map(plano).filter(function(t){ return /^objetivo/i.test(t); })[0] || '';
      var mf = /\b(?:trabajo|[ée]nfasis|foco|est[ií]mulo)\s+(?:de|en|para)\s+(?:el |la |los |las )?([a-záéíóúñ ,]+?(?:\s+y\s+[a-záéíóúñ ]+?)?)(?=\s+(?:en|con|para|sin|a)\s|[.,;:]|$)/i.exec(ob.replace(/^objetivo del bloque\s*/i, ''));
      if(mf && mf[1].length >= 4 && mf[1].length <= 40) foco = cap(mf[1]);
      if(foco) titulo = foco; else if(cat){ titulo = cat; cat = ''; }
    }
    var fx = bisTx || fmt; if(min && new RegExp('\\b' + min + '\\s*MIN', 'i').test(fx)) min = '';
    return { n: i + 1, titulo: titulo, cat: cat, min: min, fmt: fx, notas: notas, cl: cl, reloj: reloj, foco: !!foco, hecho: /\b(block-done|done|completed|jp-hecho)\b/.test(b.className), el: b };
  }
  /* tips de coaching de un ejercicio: los de su estación (A1, A2…) o, si el bloque tiene un solo ejercicio, los del bloque */
  function tipsDe(f, b, unico){
    var out = [];
    var roots = f.cod ? $$('.jp-pauta-ex', b).filter(function(x){ return plano(x.querySelector('.jp-pauta-ex-id')) === f.cod; }) : [];
    function leer(r){ leerTips(r, out); }
    roots.forEach(function(x){ leer(x.querySelector('.jp-ex-tips-b') || x); });
    if(!out.length && unico) leer(b.querySelector('.jp-sb-pauta-txt'));
    if(!out.length && unico && (cfDisc() || canonico(b))) leerAccCF(b, out);      /* v121 */
    var vistos = {};
    return out.filter(function(t){ var k = low(t.lb + t.tx); if(!t.tx || vistos[k]) return false; vistos[k] = 1; return true; });
  }
  function leerTips(r, out){
    if(!r) return;
    $$('.jp-tip-it', r).forEach(function(it){ var lb = plano(it.querySelector('b')); out.push({ lb: lb, tx: plano(it).slice(lb.length).trim() }); });
    $$('.jp-tip-det', r).forEach(function(d){ var tx = d.querySelector(':scope > .jp-tip-tx'); if(!tx || tx.querySelector('.jp-tip-it')) return; out.push({ lb: plano(d.querySelector(':scope > summary b')), tx: plano(tx) }); });
  }
  /* v123 · tips por ejercicio escritos en los datos del bloque (los que adjunta el catálogo del Builder o escribe el coach): «A2 · EJECUCIÓN: …» es del
     2.º ejercicio del bloque; en un bloque de un solo ejercicio, «EJECUCIÓN: …» / «CUIDADO: …» son de ese. Regla por posición y rótulo, igual en Sports
     y en CrossFit (el tablero CrossFit no los reparte por ejercicio). Lo que ya tiene su ejercicio no se repite ni queda en las notas del bloque */
  var RX_TIP_EST = /^A(\d{1,2})\s*[\u00b7.:)\-]\s*([A-Z\u00c1\u00c9\u00cd\u00d3\u00da\u00d1][A-Z\u00c1\u00c9\u00cd\u00d3\u00da\u00d1 \/-]{1,30}?)\s*:\s*(.+)$/;
  var RX_TIP_LB = /^(EJECUCI[\u00d3O]N|CUIDADO(?:\s*\/\s*ERROR\s+COM[\u00daU]N)?|SET-?UP|CUE EFICIENTE|T[\u00c9E]CNICA)\s*:\s*(.+)$/i;
  function tipsDatos(b, h, ej){
    var x = datosBloque(b), t = x ? [x.tips, (cfDisc() || canonico(b)) && x.cierre && x.cierre.tips].filter(function(v){ return typeof v === 'string' && v.trim(); }).join('\n') : ''; if(!t || !ej.length) return;      /* CrossFit: los tips del bloque viajan en cierre.tips */
    var puesto = {}, notasB = [];
    t.split(/\r?\n/).forEach(function(l){
      l = String(l || '').trim(); if(!l || RX_SOLO_DESC.test(l)) return;      /* un descanso suelto («Rest 2:00») no es un tip */
      var m = RX_TIP_EST.exec(l), f = null, lb = '', tx = '';
      if(m){ f = ej[parseInt(m[1], 10) - 1] || null; lb = m[2]; tx = m[3]; }
      else if(ej.length === 1){ var m2 = RX_TIP_LB.exec(l); if(m2){ f = ej[0]; lb = m2[1]; tx = m2[2]; } }
      tx = String(tx || '').trim();
      /* una nota sin rótulo en un bloque de varios ejercicios es del bloque: va al foquito de la cabecera si todavía no está */
      if(!m && !f && ej.length > 1 && !RX_TIP_LB.test(l)){ notasB.push(l); return; }
      /* un solo ejercicio: la nota sin rótulo es suya (el tablero de Sports la perdía al lado de EJECUCIÓN / CUIDADO) */
      if(!m && !f && ej.length === 1){ var kl = low(l); if(kl && !(ej[0].tips || []).some(function(o){ var q = low(o.tx); return q && (q === kl || q.indexOf(kl) >= 0 || kl.indexOf(q) >= 0); })) (ej[0].tips = ej[0].tips || []).unshift({ lb: 'Nota', tx: l }); return; }
      if(!f || !tx) return;
      var k = low(tx); puesto[k] = 1;
      if((f.tips || []).some(function(o){ return low(o.tx) === k; })) return;
      (f.tips = f.tips || []).push({ lb: String(lb).trim().toUpperCase(), tx: tx });
    });
    if(h.tipsB && h.tipsB.length) h.tipsB = h.tipsB.filter(function(o){ return !puesto[low(o.tx)]; });
    return notasB;
  }
  /* las notas del bloque que el tablero no mostró (se suman al final, sin repetir lo que ya está) */
  function notasFaltantes(h, ns){
    (ns || []).forEach(function(l){ var k = low(l); if(!k || (h.tipsB || []).some(function(o){ var q = low(o.tx); return q && (q === k || q.indexOf(k) >= 0 || k.indexOf(q) >= 0); })) return; (h.tipsB = h.tipsB || []).push({ lb: '', tx: l }); });
  }
  /* v122 · la pauta de un bloque con varios ejercicios (o de una parte del Warm up) no es de ningún renglón: va al foquito de la cabecera del bloque.
     Solo lo que el coach escribió (tips de la tarjeta o del desplegable CrossFit); lo que ya tiene un renglón no se repite */
  function tipsBloque(b, h, ej){
    var out = [], ya = {};
    ej.forEach(function(f){ (f.tips || []).forEach(function(t){ ya[low(t.tx)] = 1; }); });
    (h.tipsB || []).forEach(function(t){ ya[low(t.tx)] = 1; });
    leerTips(b.querySelector('.jp-sb-pauta-txt'), out);
    if(cfDisc() || canonico(b)) leerAccCF(b, out, true);
    [h.titulo, h.fmt, h.cat].forEach(function(x){ if(x) ya[low(x)] = 1; });
    return out.filter(function(t){ var k = low(t.tx); if(!t.tx || ya[k]) return false; ya[k] = 1; return true; });
  }
  /* v121 · CrossFit / canónico: el tablero guarda las pautas del bloque en su desplegable (.jp-cf-acc): nota técnica, foco del estímulo, pacing, escalado.
     Las notas del coach por ejercicio ya las reparte notasCF (v115). Un renglón que solo repite un descanso («Rest 1:30») no es un tip de coaching */
  var RX_SOLO_DESC = /^(?:rest|descanso|pausa|recuperaci[oó]n)\s*:?\s*\d[\d:.,]*(?:\s*[-–]\s*\d[\d:.,]*)?\s*(?:s|seg\w*|sec\w*|min\w*|'|")?\s*\.?$/i;
  function leerAccCF(b, out, multi){
    $$('.jp-cf-acc > .jp-cf-accrow:not(.jp-cf-notas-acc)', b).forEach(function(r){
      var lb = plano(r.querySelector('.lb')), tx = $$('p', r).map(function(p){ return Array.prototype.map.call(p.childNodes, function(n){ return String(n.textContent || '').trim(); }).filter(Boolean).join(' '); }).filter(Boolean).join(' ').replace(/\s+/g, ' ').trim();
      if(!tx || RX_SOLO_DESC.test(tx)) return;
      if(multi && /foco\s+del\s+bloque/i.test(lb)) return;      /* v122: el subtítulo del bloque no es una pauta del coach */
      out.push({ lb: /t[eé]cnica/i.test(lb) ? 'Nota' : /est[ií]mulo|foco/i.test(lb) ? 'Foco' : /pacing/i.test(lb) ? 'Pacing' : /escalado/i.test(lb) ? 'Escalado' : '', tx: tx });
    });
  }
  var COLS = [['sets', 'SETS'], ['reps', 'REPS / TIEMPO'], ['carga', 'CARGA / %'], ['pausa', 'PAUSA']];
  function cfDisc(){ return !!window.COACH_DISCIPLINA && window.COACH_DISCIPLINA !== 'sports'; }
  /* v120 · los datos del bloque (por su data-block-id) y la marca del importador canónico de v118: alguna semana en false (sin programar) */
  function datosBloque(b){
    var id = b && b.getAttribute ? b.getAttribute('data-block-id') : ''; if(!id) return null;
    try{ var ds = typeof DAYS !== 'undefined' ? DAYS : []; for(var i = 0; i < ds.length; i++){ var bs = (ds[i] && ds[i].blocks) || []; for(var j = 0; j < bs.length; j++) if(bs[j] && bs[j].id === id) return bs[j]; } }catch(e){}
    return null;
  }
  function canonico(b){ var x = datosBloque(b); return !!(x && Array.isArray(x.weekItems) && x.weekItems.indexOf(false) >= 0); }
  function setsEscritos(b){ var x = datosBloque(b); return !!(x && Array.isArray(x.items) && x.items.some(function(l){ return /^\s*\d+(?:\s*[-–]\s*\d+)?\s*(?:sets?|series)\b[^:]{0,40}:\s*$/i.test(String(l || '')); })); }
  function escritoCF(b){ return typeof jpBloqueEscritoCF === 'function' && jpBloqueEscritoCF(datosBloque(b)); }
  var RX_TIEMPO = /\b(?:cada|every|e\d*mom|amrap|for\s*time|intervalos?|intervals?|tabata|rft|chipper)\b/i;      /* formatos con reloj: no son Bodybuilding */
  /* v119 · «DB Snatch @ 22,5 kg» -> nombre «DB Snatch» + carga «22,5 kg» (solo una carga con unidad al final del nombre) */
  /* v121 · también rangos y pares: «@ 75-90%», «@ 45-50 kg», «@ 2x15-20 kg» (dos mancuernas de 15 a 20 kg) */
  var RX_CARGA_FIN = /\s*@\s*((?:\d+\s*[x×]\s*)?\d+(?:[.,]\d+)?(?:\s*[-–\/]\s*\d+(?:[.,]\d+)?)?\s*(?:kg|lbs?|%)(?:\s*(?:rm|max(?:\s+hoy)?))?)\s*$/i;
  /* v120 · también una carga descriptiva corta al final («@ heavy load», «@ moderada»): hasta 3 palabras sin números; el asterisco de una llamada al pie se quita */
  var RX_CARGA_TX = /\s*@\s*([A-Za-zÁÉÍÓÚÑáéíóúñ][A-Za-zÁÉÍÓÚÑáéíóúñ'-]*(?:\s+[A-Za-zÁÉÍÓÚÑáéíóúñ'-]+){0,2})\s*\**\s*$/;
  function cargaDelNombre(n){
    n = String(n || ''); var m = RX_CARGA_FIN.exec(n) || RX_CARGA_TX.exec(n);
    return m && m.index > 0 ? { nombre: n.slice(0, m.index).trim(), carga: m[1].replace(/\s+/g, ' ').trim() } : { nombre: n, carga: '' };
  }
  /* v119 · consigna del bloque. Una nota que es solo el renglón del esquema («For Time 21-15-9:») sube al encabezado (regla: corta, sin
     oraciones, termina en «:»), y una escalera de 3 o más números («21-15-9», «10-8-6-4») sale del rótulo chico a una pastilla junto al título */
  var RX_ESQ = /(?:^|[\s·])(\d+(?:\s*[-–]\s*\d+){2,})(?=$|[\s·:])/;
  function esquemaBloque(h){
    h.notas = h.notas.filter(function(t){
      if(!/:\s*$/.test(t) || t.length > 40 || /[.;!?]/.test(t)) return true;
      var e = t.replace(/:\s*$/, '').trim(), f = String(h.fmt || '');
      if(nrm(f).indexOf(nrm(e)) < 0) h.fmt = f && e.toLowerCase().indexOf(f.toLowerCase()) === 0 ? f + ' · ' + e.slice(f.length).trim() : (f ? f + ' · ' + e : e);
      return false;
    });
    var m = RX_ESQ.exec(h.fmt || '');
    if(m){ h.esq = m[1].replace(/\s*[-–]\s*/g, '-'); h.fmt = h.fmt.replace(m[1], '').split('·').map(function(x){ return x.trim(); }).filter(Boolean).join(' · '); }
    /* v120 · el tipo de agrupamiento («Superset 4 rounds», la ficha «Superset» del formato libre) va en su pastilla junto al título; las rondas quedan en el rótulo */
    var mt = RX_TIPO.exec(h.fmt || '');
    if(mt){ h.tipoEsq = tipoEsq(mt[1]); h.fmt = h.fmt.slice(mt[0].length).replace(/^[\s·:–-]+/, '').trim(); }
    h.filas = h.filas.filter(function(f){
      if(f.tipo !== 'meta' || f.datos.length !== 1 || f.datos[0][0]) return true;
      var mm = RX_TIPO.exec(f.datos[0][1]); if(!mm || f.datos[0][1].slice(mm[0].length).trim()) return true;
      if(!h.tipoEsq) h.tipoEsq = tipoEsq(mm[1]); return false;
    });
  }
  var RX_TIPO = /^(super\s*-?\s*sets?|superseries?|bi-?sets?|tri-?sets?|tri-?series?|giant\s*sets?|circuitos?|circuits?)\b\s*/i;
  function tipoEsq(t){ var k = String(t).toLowerCase().replace(/[\s-]+/g, ''); return /^super/.test(k) ? 'Superset' : /^bi/.test(k) ? 'Biset' : /^tri/.test(k) ? 'Triset' : /^giant/.test(k) ? 'Giant set' : 'Circuito'; }
  /* v119 · una carga con su unidad («@ 22,5 kg», «43/29 kg», «60%») no se corta en dos renglones (sobre el texto ya escapado; el texto no cambia) */
  var RX_NW = /(^|[^\w.,\/])((?:@\s?)?\d+(?:[.,]\d+)?(?:\s?\/\s?\d+(?:[.,]\d+)?)?\s?(?:kg|lbs?|cal|km|m|%))(?![a-zA-Z])/g;
  function sinCorte(html){ return String(html).replace(RX_NW, '$1<span class="jp-fx-nw">$2</span>'); }
  function nrm(t){ return low(t).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); }
  /* v110: el registro de cada ejercicio (las tarjetas .jp-qc del mismo bloque, en orden; si no coinciden en cantidad, por nombre) */
  function enlazarRegistro(h, regs){
    var cards = regs.filter(function(e){ return h.el.contains(e.card); }), ej = h.filas.filter(function(f){ return f.tipo === 'ej'; });
    if(!cards.length || !ej.length) return;
    if(cards.length === ej.length){ ej.forEach(function(f, k){ f.regK = cards[k].k; }); return; }
    ej.forEach(function(f){ var n = nrm(f.completo || f.nombre), c = cards.filter(function(e){ var m = nrm(e.nombre); return m && (m === n || n.indexOf(m) === 0 || m.indexOf(n) === 0); })[0]; if(c) f.regK = c.k; });
  }
  /* v110: bloques seguidos sin etiquetas repetidas: la categoría igual a la del bloque anterior no se repite; si el título también
     quedaría igual, el segundo lleva sus ejercicios («Cruce polea alta + Press francés») para distinguirlos */
  function sinRepetir(M){
    var cats = M.map(function(h){ return h.cat; });      /* se compara con la categoría original del anterior (no con la ya quitada) */
    for(var k = 1; k < M.length; k++){
      var a = M[k - 1], h = M[k];
      if(low(h.titulo) === low(a.titulo) && low(h.fmt) === low(a.fmt)){
        var ns = h.filas.filter(function(f){ return f.tipo === 'ej'; }).map(function(f){ return f.nombre; }), jn = ns.join(' + ');
        if(h.cat && low(h.cat) !== low(h.titulo)){ h.titulo = h.cat; h.cat = ''; }      /* el foco («Core y estabilidad») pasa a título */
        else if(ns.length >= 2 && ns.length <= 3 && jn.length <= 48) h.titulo = jn;
      }
      if(!h.mx && h.cat && low(h.cat) === low(cats[k - 1]) && h.titulo && low(h.titulo) !== low(h.cat)) h.cat = '';      /* v121: fuera de Bodybuilding cada bloque lleva su categoría (Snatch y Back squat, los dos FUERZA) */
    }
    return M;
  }
  function filas(dv){
    dv = dv || dvActiva(); if(!dv) return [];
    var regs = []; try{ regs = window.jpRegDia && dvActiva() === dv ? window.jpRegDia.modelo() : []; }catch(eR){}
    return agrupar(sinRepetir($$('.blocks-stack > .block', dv).map(function(b, i){
      var h = cabeceraBloque(b, i); h.filas = filasBloque(b); h.tipsB = (h.filas.tipsB || []).map(function(t){ return { lb: '', tx: t }; });      /* v115 */
      if(h.filas.cab && !h.fmt) h.fmt = h.filas.cab;      /* v121: la aclaración de las rondas del Warm up («Aumentando la intensidad») */
      if(h.filas.fmtFL != null && h.cat && nrm(h.cat) === nrm(h.titulo)) h.cat = '';      /* «Core» arriba y «Core» de título: una vez */
      if(h.filas.fmtFL){ h.fmt = h.filas.fmtFL; if(h.min && new RegExp('\\b' + h.min + '\\s*min', 'i').test(h.fmt)) h.min = '';
        var ser = /\s*·\s*(\d+(?:-\d+)?)\s*(?:series|rondas)$/i.exec(h.fmt), ejF = h.filas.filter(function(f){ return f.tipo === 'ej'; });
        if(ser && ejF.length && ejF.every(function(f){ return f.sets === ser[1]; })) h.fmt = h.fmt.slice(0, ser.index);      /* las series ya están en SETS */
        if(/\d+:\d\d|\d\s*(?:min|s)\b/.test(h.fmt)) h.min = '';      /* el formato ya dice cuánto dura */
        var tl = nrm(h.titulo); if(tl && h.fmt && (nrm(h.fmt).indexOf(tl) === 0 || (tl === nrm(h.cat) && !/^\d+(?:-\d+)?\s*(?:series|rondas?|sets?)$/i.test(h.fmt)))){ h.titulo = h.fmt; h.fmt = ''; } }      /* «EMOM» + «EMOM 9 min»: el título ya es el formato */      /* v112: cabecera compacta del formato libre */
      var ej = h.filas.filter(function(f){ return f.tipo === 'ej'; });
      h.canon = canonico(b) || escritoCF(b);      /* v121b: un bloque viejo escrito en notación CrossFit se lee igual que uno canónico */
      if(cfDisc() || h.canon) ej.forEach(function(f){ if(f.carga) return; var c = cargaDelNombre(f.nombre); if(c.carga){ f.completo = f.completo || f.nombre; f.nombre = c.nombre; f.carga = c.carga; } });      /* v119 */
      /* v121b · «5 Deadlifts @ 70-75%»: la cantidad que encabeza el renglón va a REPS (la carga ya está en su columna); una cadena con « + » ya tiene sus reps */
      if(cfDisc() || h.canon) ej.forEach(function(f){ if(f.reps || f.cadena) return; var mq = /^(\d{1,3}(?:\s*[-–]\s*\d{1,3})?)\s+([A-Za-zÁÉÍÓÚÑáéíóúñ][^+]*)$/.exec(String(f.nombre || '')); if(mq){ f.reps = mq[1]; f.nombre = mq[2].trim(); } });
      /* v113: un superset de zona media (A1 / A2 / A3) sigue el criterio de los bisets: naranja, igual que en la tarjeta; el core en serie recta sigue cian */
      if(h.cl === 'ac' && ej.filter(function(f){ return /^[A-F]\d+$/i.test(f.cod || ''); }).length >= 2) h.cl = 'st';
      /* «C1 · Prone Barbell Row» con un solo ejercicio del mismo nombre: el código pasa al renglón y el título queda en la categoría */
      var mt = /^([A-Z]\d?)\s*·\s*(.+)$/.exec(h.titulo);
      if(mt && ej.length === 1 && !ej[0].cod){ var x = low(ej[0].completo || ej[0].nombre), y = low(mt[2]); if(x.indexOf(y) >= 0 || y.indexOf(x) >= 0){ ej[0].cod = mt[1]; h.titulo = h.cat || mt[2]; h.cat = ''; } }
      /* «6 SETS», «3-5 ROUNDS» o «3 rondas» ya están en la columna SETS: no se repiten arriba */
      var mm = /^(\d+(?:\s*[-–]\s*\d+)?)\s*(?:sets?|series|rounds?|rondas?)$/i.exec(h.fmt);
      if(mm && ej.length && ej.every(function(f){ return f.sets === mm[1].replace(/\s+/g, ''); })) h.fmt = '';
      var mb = /^(Biset|Triserie|Circuito)\s*·\s*(\d+(?:\s*[-–]\s*\d+)?)\s*rondas?$/i.exec(h.fmt);
      if(mb && ej.length && ej.every(function(f){ return f.sets === mb[2].replace(/\s+/g, ''); })) h.fmt = mb[1];
      if(h.filas.some(function(f){ return f.pausa; })) h.notas = h.notas.filter(function(t){ return !/^rest\s+[\d:]+\s*(s|seg|min)?\b/i.test(t); });
      /* subtítulos que repiten el formato («AMRAP 30 minutos» bajo «AMRAP 30 MIN») */
      var fm = low(h.fmt).replace(/minutos?/g, 'min'), esFm = function(f){ if(f.tipo !== 'sub' || !fm) return false; var k = low(f.texto).replace(/minutos?/g, 'min'); return k === fm || k.indexOf(fm) === 0 || fm.indexOf(k) === 0; };
      var partes = h.filas.filter(esFm).length >= 2; if(partes){ h.fmt = ''; fm = ''; }
      h.filas = h.filas.filter(function(f){ return !f.oculto || partes; });      /* v119: el mismo formato en 2 o más partes («AMRAP 10 min» + «AMRAP 10 min») va en cada parte, igual en Sports y CrossFit */
      h.filas = h.filas.filter(function(f){ if(f.tipo !== 'sub' || !fm) return true; var k = low(f.texto).replace(/minutos?/g, 'min'); return !(k === fm || k.indexOf(fm) === 0 || fm.indexOf(k) === 0); });
      var ya = h.filas.filter(function(f){ return f.tipo === 'sub' || f.tipo === 'nota'; }).map(function(f){ return low(f.texto); }).concat([low(h.fmt), low(h.titulo)]);
      h.notas = h.notas.filter(function(t){ var k = low(t); return k && !ya.some(function(y){ return y && (y === k || y.indexOf(k) >= 0 || k.indexOf(y) >= 0 && y.length > 8); }); });
      ej.forEach(function(f){ f.tips = tipsDe(f, b, ej.length === 1).concat((f.notasCF || []).map(function(t){ return { lb: 'Nota del coach', tx: t }; })); });
      /* v121 · fuera de Bodybuilding, la PAUSA igual al intervalo del encabezado («Cada 1:30», «Every 2:00») no se repite en la fila: el reloj del bloque ya la marca */
      if(cfDisc() || h.canon){ var ev = /\b(?:cada|every|e)\s*(\d{1,2}:\d{2}|\d+\s*(?:s|seg\w*|sec\w*|min\w*|'|"))/i.exec(h.fmt || ''), evS = ev ? segDe(ev[1]) : 0;
        var pzs = h.filas.filter(function(f){ return (f.tipo === 'ej' || f.tipo === 'pausa') && f.pausa; });
        if(evS && pzs.length && pzs.every(function(f){ return segDe(f.pausa) === evS; })){ ej.forEach(function(f){ if(f.pausa){ f.pausaCada = f.pausa; f.pausa = ''; } }); h.filas = h.filas.filter(function(f){ return f.tipo !== 'pausa'; }); }
        /* el «DESCANSO 1:30» de la cabecera y la nota «Rest 1:30» que repiten el intervalo */
        if(evS) h.fmt = String(h.fmt).split(' · ').filter(function(p, i){ var d = /^(?:descanso|rest|pausa)\s*:?\s*(.+)$/i.exec(p.trim()); return !(i && d && segDe(d[1]) === evS); }).join(' · ');
        if(evS) h.notas = h.notas.filter(function(t){ var d = /^(?:rest|descanso|pausa)\s*:?\s*([\d:]+\s*(?:s|seg|min)?)\s*$/i.exec(String(t).trim()); return !(d && segDe(d[1]) === evS); });
        /* «x 5 sets» y «2 rondas …» ya están en la columna SETS: arriba queda el intervalo o la aclaración */
        rondasFmt(h, ej); }
      h.cols = COLS.filter(function(c){ return ej.some(function(f){ return f[c[0]]; }); }).map(function(c){ return c[0]; });
      h.linea = !h.cols.length || (h.cols.length === 1 && h.cols[0] === 'reps');      /* activación y listas: nombre y reps en un renglón */
      /* v119 · Tabla limpia fuera de Bodybuilding: en CrossFit todos los bloques; en Sports solo los que no van por series (AMRAP, For Time,
         EMOM, metcon con carga, tiempo o pausa). Los bloques por series de Sports (fuerza, hipertrofia, bisets) quedan con su encabezado de columnas. */
      /* v120 · también en Sports: los bloques pegados en formato canónico (CrossFit / híbrido: el importador deja sus semanas sin programar en false,
         cosa que un plan de Bodybuilding nunca tiene) y los bloques por rondas («Ronda 1 … Ronda 5»), que no existen en Bodybuilding */
      var porRonda = ej.length >= 2 && ej.every(function(f){ return /^ronda\s*\d/i.test(f.cod || ''); });
      h.mx = !!ej.length && (cfDisc() || h.canon || porRonda || (!h.linea && (h.cols.indexOf('sets') < 0 || RX_TIEMPO.test(h.fmt || ''))));
      if(h.mx) ej.forEach(function(f){      /* mismo rótulo en Sports y CrossFit: «MIN 1» = «Min 1», «12 Cal» = «12 cal» */
        if(f.cod) f.cod = String(f.cod).replace(/^([A-Za-zÁÉÍÓÚáéíóúÑñ]{3,})(\s*\d+)$/, function(_, a, n){ return cap(a) + n; });
        if(f.reps) f.reps = String(f.reps).replace(/(\d)\s*(k?cal)\b/gi, function(_, d, u){ return d + ' ' + u.toLowerCase(); });
      });
      /* v121 · un solo ejercicio en el bloque (o en la parte): sin la numeración «01»; el nombre queda alineado con la pastilla de la parte */
      if(h.mx && ej.length === 1 && /^0*1$/.test(String(ej[0].cod || ''))){ ej[0].codUno = ej[0].cod; ej[0].cod = ''; }
      h.sep = h.mx && h.cols.indexOf('sets') < 0;      /* sin series, la pausa es descanso entre partes: va como separador, fuera de las filas */
      /* v122 · Warm up por series con dos o más ejercicios: (a) una cadena con todos sus tramos contados va a REPS («5+5») cuando las otras filas
         tienen su cantidad en REPS; si el tablero ya separó la primera cantidad («5» + «Hip hinge + 5 Hang…»), se rearma igual.
         (b) Un descanso solo en el último ejercicio es el de la ronda: va a su renglón «Pausa» con su reloj (como el Warm up canónico) y las filas quedan con las mismas columnas */
      if(h.mx && h.cl === 'wu' && ej.length >= 2 && h.cols.indexOf('sets') >= 0){
        if(ej.some(function(f){ return f.reps && !f.cadena; })) ej.forEach(function(f){
          var cx = !f.reps && f.cadena ? cadenaDe(f.nombre) : (/^\d{1,2}$/.test(String(f.reps || '')) && /\s\+\s+\d{1,2}\s+[A-Za-zÁÉÍÓÚÑáéíóúñ]/.test(f.nombre || '') ? cadenaDe(f.reps + ' ' + f.nombre) : null);
          if(cx && cx.contados){ f.reps = cx.contados.reps; f.nombre = cx.contados.nombre; f.completo = f.completo || f.nombre; }
        });
      }
      /* v123 · (b) vale también para el bloque de un solo ejercicio con series (no solo el Warm up; los circuitos quedan igual): el descanso del último ejercicio (o del
         único) va a su renglón «Pausa» con su reloj al pie; las métricas (SETS · REPS · CARGA) quedan en una fila sin partirse en el celular */
      if(h.mx && !h.linea && ej.length && (h.cl === 'wu' || ej.length === 1) && h.cols.indexOf('sets') >= 0){
        var pzE = ej.filter(function(f){ return f.pausa; }), fu = pzE[0];
        if(pzE.length === 1 && fu === ej[ej.length - 1] && !/sin pausa/i.test(fu.pausa)){
          h.filas.splice(h.filas.indexOf(fu) + 1, 0, { tipo: 'pausa', nombre: 'Pausa', pausa: fu.pausa, restBtn: fu.restBtn, restSeg: fu.restSeg, el: fu.el });
          fu.pausa = ''; fu.restBtn = null; fu.restSeg = 0; h.cols = h.cols.filter(function(k){ return k !== 'pausa'; });
        }
      }
      var notasD = h.mx ? tipsDatos(b, h, ej) : [];      /* v123 */
      if(h.mx && ej.length > 1){ h.tipsB = h.tipsB.concat(tipsBloque(b, h, ej)); notasFaltantes(h, notasD); }      /* v122 */
      if(h.mx) esquemaBloque(h);
      if(h.mx && (cfDisc() || h.canon)) rondasFmt(h, ej);      /* v121: también la nota «2 rondas …:» que esquemaBloque sube al encabezado */
      h.conVid = ej.some(function(f){ return f.vidBtn; });
      enlazarRegistro(h, regs);
      return h;
    })));
  }
  /* v120 · trabajo en partes («Push and pull · parte 1» + «· parte 2»): una sola unidad numerada; cada bloque guarda su parte (jpPartes, mismo criterio que el
     contador de bloques y la placa «02 / 04»). Los bloques sin título de Pizarra / tablero (Bodybuilding) nunca se agrupan */
  function agrupar(M){
    var P = window.jpPartes; if(!P || !M.length) return M;
    P.grupos(M.map(function(h){ return P.titulo(h.el); })).forEach(function(g, k){
      for(var x = g.ini; x <= g.fin; x++){ M[x].n = k + 1; if(g.base) M[x].grp = { base: g.base, et: g.partes[x - g.ini].et, pos: x - g.ini, total: g.fin - g.ini + 1, ini: g.ini, tipo: g.tipo || 'parte' }; }
    });
    return M;
  }

  /* ---------- pintado ---------- */
  var IC = {
    play: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5.5v13l10.5-6.5z"/></svg>',
    tip: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2v.2h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3z"/></svg>',
    reloj: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7.5"/><path d="M12 9.5V13l2.4 1.6M9.5 2.8h5"/></svg>',
    imp: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 9V3.5h10V9M7 17.5H4.5V10h15v7.5H17M7 14h10v6.5H7z"/></svg>'
  };
  function pausaHtml(f, id){
    if((f.restBtn || f.restSeg) && /\d/.test(f.pausa)) return '<button type="button" class="jp-fx-rest" data-fxrest="' + id + '" aria-label="Iniciar descanso de ' + esc(f.pausa) + '"><span>' + IC.reloj + '<b>' + esc(f.pausa.replace(/\s*s$/, '')) + '</b>' + (/\d\s*s$/.test(f.pausa) ? '<i>s</i>' : '') + '</span></button>';
    if(/sin pausa/i.test(f.pausa)) return '<span class="jp-fx-sp">sin pausa</span>';
    return esc(f.pausa);
  }
  function pausaLimpia(f, id){      /* v119: misma acción que el botón de descanso, sin la caja táctica */
    if(f.restBtn && /\d/.test(f.pausa)) return '<button type="button" class="jp-fx-pz" data-fxrest="' + id + '" aria-label="Iniciar descanso de ' + esc(f.pausa) + '">' + IC.reloj + '<b>' + esc(f.pausa) + '</b></button>';
    if(/sin pausa/i.test(f.pausa)) return '<span class="jp-fx-sp">sin pausa</span>';
    return esc(f.pausa);
  }
  function separador(f, id, fin){      /* v119: descanso entre partes (o al cierre del bloque) como renglón divisor */
    var tx = '<i>Descanso</i><b>' + esc(f.pausa) + '</b>', con = (f.restBtn || f.restSeg) && /\d/.test(f.pausa);
    return '<div class="jp-fx-sep' + (fin ? ' jp-fx-sep-fin' : '') + '"><span class="jp-fx-sep-l" aria-hidden="true"></span>' +
      (con ? '<button type="button" class="jp-fx-sepb" data-fxrest="' + id + '" aria-label="Iniciar descanso de ' + esc(f.pausa) + '">' + IC.reloj + tx + '</button>' : '<span class="jp-fx-sepb">' + tx + '</span>') +
      '<span class="jp-fx-sep-l" aria-hidden="true"></span></div>';
  }
  function celdaMx(f, k, id, h){      /* v119: solo el valor que hay, con su micro-etiqueta encima */
    var v = k === 'pausa' ? pausaLimpia(f, id) : esc(f[k]), lb = k === 'reps' && !h.conT ? 'REPS' : COLS.filter(function(c){ return c[0] === k; })[0][1];
    if(k === 'carga' && String(f[k]).length <= 18) v = '<span class="jp-fx-nw">' + v + '</span>';      /* v120: una carga corta («heavy load», «80% max hoy») en un renglón */
    return '<span class="jp-fx-c jp-fx-' + k + '" data-col="' + k + '"><small class="jp-fx-ml" aria-hidden="true">' + lb + '</small>' + v + '</span>';
  }
  function celda(f, k, id){
    var v = k === 'pausa' ? pausaHtml(f, id) : esc(f[k]);
    return '<span class="jp-fx-c jp-fx-' + k + (k === 'reps' && String(f[k] || '').length > 6 ? ' jp-fx-largo' : '') + '" data-col="' + k + '">' + (f[k] ? v : '<i aria-hidden="true">–</i>') + '</span>';
  }
  function tipBtn(f, id){ return '<button type="button" class="jp-fx-ic jp-fx-tip" data-fxtip="' + id + '" aria-label="Tips de coaching de ' + esc(f.nombre) + '" aria-haspopup="dialog">' + IC.tip + '</button>'; }
  /* v122 · notas del bloque (o de la parte) en la cabecera: un foquito propio a la derecha del título */
  function tipCab(h, bi){ return h.mx && h.tipsB && h.tipsB.length ? '<button type="button" class="jp-fx-ic jp-fx-tip jp-fx-tip-cab" data-fxtip="' + bi + ':b" aria-label="Notas del coach de ' + esc(h.grp ? h.grp.et : h.titulo) + '" aria-haspopup="dialog">' + IC.tip + '</button>' : ''; }
  function tipIn(f, id){ return f.tips && f.tips.length ? '<span class="jp-fx-tipin">' + tipBtn(f, id) + '</span>' : ''; }
  /* v123 · pestaña «Videos» al pie del bloque (o del trabajo en partes): las miniaturas oscuras de cada ejercicio con video, plegada por defecto.
     Tocar una abre el mismo reproductor que la tarjeta. El cuerpo del bloque queda con todo su ancho para el nombre y las métricas */
  var VTAB = {};
  function videosHtml(bis){
    var it = [], vistos = {};
    bis.forEach(function(bi){ var h = MODELO[bi]; if(!h || !h.mx) return; h.filas.forEach(function(f, fi){
      if(f.tipo !== 'ej' || !f.vidBtn) return; var yt = f.vidBtn.getAttribute('data-yt') || '', k = yt + '|' + low(f.nombre); if(vistos[k]) return; vistos[k] = 1;
      it.push({ f: f, id: bi + ':' + fi, yt: yt }); }); });
    if(!it.length) return '';
    var ab = !!VTAB[bis[0]];
    return '<details class="jp-fx-vtab" data-fxvtab="' + bis[0] + '"' + (ab ? ' open' : '') + '><summary><span class="jp-fx-vtab-lb">' + IC.play + '<b>Videos</b></span><em>' + it.length + '</em><i class="jp-fx-vtab-ch" aria-hidden="true"></i></summary>' +
      '<div class="jp-fx-vgrid">' + it.map(function(x){
        return '<button type="button" class="jp-fx-vit" data-fxvid="' + x.id + '" aria-label="Ver el video de ' + esc(x.f.nombre) + '"><span class="jp-fx-vbox">' + (x.yt ? '<span class="jp-fx-vth" data-yt="' + esc(x.yt) + '" aria-hidden="true"></span>' : '') + IC.play + '</span>' +
          '<span class="jp-fx-vnm">' + (x.f.cod ? '<b>' + esc(x.f.cod) + '</b>' : '') + '<span>' + esc(x.f.nombre) + '</span></span></button>';
      }).join('') + '</div></details>';
  }
  function filaHtml(f, h, bi, fi){
    if(f.tipo === 'sub') return '<div class="jp-fx-sub">' + esc(f.texto) + '</div>';
    if(f.tipo === 'nota') return '<div class="jp-fx-sub jp-fx-sub-n">' + esc(f.texto) + '</div>';
    if(f.tipo === 'meta') return '<div class="jp-fx-meta">' + f.datos.map(function(x){ return '<span>' + (x[0] ? '<small>' + esc(x[0]) + '</small> ' : '') + '<b>' + esc(x[1]) + '</b></span>'; }).join('') + '</div>';      /* v112: descanso 1:1, tope, objetivo */
    var id = bi + ':' + fi, fin = !h.filas.slice(fi + 1).some(function(x){ return x.tipo === 'ej'; }) && !(h.grp && h.grp.pos < h.grp.total - 1);      /* v120: al final de una parte que no es la última, el descanso es la transición a la parte siguiente */
    if(f.tipo === 'pausa' && h.sep) return separador(f, id, fin);
    if(f.tipo === 'pausa') return '<div class="jp-fx-row jp-fx-row-l" data-fxrow="' + id + '"><span class="jp-fx-ej jp-fx-ej-p">Pausa</span><span class="jp-fx-c jp-fx-pausa">' + pausaHtml(f, id) + '</span></div>';
    /* v123 · en la Tabla limpia (.jp-fx-mx) el video no va en el renglón: todos los del bloque van a la pestaña «Videos» del pie (videosHtml) */
    var vidFila = !h.mx, mini = vidFila && h.cl === 'wu' && !h.linea && !!f.vidBtn, soloVid = mini && !f.regK && !(f.tips && f.tips.length);      /* v121 */
    var acc = (f.tips && f.tips.length ? tipBtn(f, id) : '') + (!vidFila ? '' :
      soloVid ? '' : mini ? '<button type="button" class="jp-fx-ic jp-fx-vid jp-fx-vid-mini" data-fxvid="' + id + '" aria-label="Ver el video de ' + esc(f.nombre) + '">' + IC.play + '</button>' : f.vidBtn ? '<button type="button" class="jp-fx-ic jp-fx-vid" data-fxvid="' + id + '" aria-label="Ver el video de ' + esc(f.nombre) + '">' + (f.vidBtn.getAttribute('data-yt') ? '<span class="jp-fx-vth" data-yt="' + esc(f.vidBtn.getAttribute('data-yt')) + '" aria-hidden="true"></span>' : '') + IC.play + '</button>' : (h.conVid ? '<span class="jp-fx-ic jp-fx-ic-no" aria-hidden="true"></span>' : ''));
    /* v110: tocar el nombre ya no pasa a las tarjetas (el formato anterior): abre el registro de ese ejercicio encima de la tabla; sin registro, sus tips o su video */
    var accion = f.regK ? 'Registrar ' : (f.tips && f.tips.length ? 'Tips de coaching de ' : (f.vidBtn ? 'Ver el video de ' : ''));
    var adentro = (f.cod ? '<b class="jp-fx-cod">' + esc(f.cod) + '</b>' : '') + '<span class="jp-fx-nom">' + (h.mx ? sinCorte(esc(f.nombre)) : esc(f.nombre)) + (soloVid ? '<i class="jp-fx-play-in" aria-hidden="true">' + IC.play + '</i>' : '') + (f.sub ? '<small>' + esc(f.sub) + '</small>' : '') + '</span>';
    var nom = accion ? '<button type="button" class="jp-fx-ej" data-fxir="' + id + '" title="' + esc(f.completo || f.nombre) + '" aria-label="' + accion + esc(f.nombre) + '"' + (f.regK ? ' aria-haspopup="dialog"' : '') + '>' + adentro + '</button>'
      : '<span class="jp-fx-ej jp-fx-ej-sin" title="' + esc(f.completo || f.nombre) + '">' + adentro + '</span>';
    var reg = f.reg && !/^0\//.test(f.reg) ? '<em class="jp-fx-reg" title="Series registradas">' + esc(f.reg) + '</em>' : '';
    if(h.mx && !h.linea){
      var ks = h.cols.filter(function(k){ return f[k] && !(k === 'pausa' && h.sep); });
      /* v123 · el foquito va pegado al nombre (solo si el ejercicio tiene tip propio: sin tip no queda hueco ni botón); el renglón no lleva video */
      return '<div class="jp-fx-row" data-fxrow="' + id + '"><div class="jp-fx-top">' + nom + tipIn(f, id) + reg + '</div>' +
        (ks.length ? '<div class="jp-fx-vals">' + ks.map(function(k){ return celdaMx(f, k, id, h); }).join('') + '</div>' : '') + '</div>' +
        (h.sep && f.pausa ? separador(f, id, fin) : '');
    }
    if(h.linea && h.mx) return '<div class="jp-fx-row jp-fx-row-l" data-fxrow="' + id + '"><span class="jp-fx-ejw">' + nom + tipIn(f, id) + '</span>' + (f.reps ? '<span class="jp-fx-c jp-fx-reps" data-col="reps">' + sinCorte(esc(f.reps)) + '</span>' : '<span></span>') + '<span class="jp-fx-acc"></span></div>' + (h.sep && f.pausa ? separador(f, id, fin) : '');      /* v120: sin «–» en una fila sin cantidad («Ronda 1: 20 Box jump overs + Max reps T2B» se lee entera) */
    if(h.linea) return '<div class="jp-fx-row jp-fx-row-l" data-fxrow="' + id + '">' + nom + (h.cols.length ? celda(f, 'reps', id) : '<span></span>') + '<span class="jp-fx-acc">' + acc + '</span></div>';
    return '<div class="jp-fx-row" data-fxrow="' + id + '"><div class="jp-fx-top">' + nom + reg + '<span class="jp-fx-acc">' + acc + '</span></div>' +
      '<div class="jp-fx-vals">' + COLS.map(function(c){ return h.cols.indexOf(c[0]) >= 0 ? celda(f, c[0], id) : '<span class="jp-fx-gap" aria-hidden="true"></span>'; }).join('') + '</div></div>';
  }
  function cabHtml(h, bi, imp){
    /* v120 · bloque limpio: arriba solo la categoría; tiempos y consigna en cajas debajo del título; INICIAR va al pie (botonPie) */
    if(h.mx && !imp) return '<div class="jp-fx-bh"><b class="jp-fx-n">' + h.n + '</b><span class="jp-fx-bt">' + (h.cat ? '<small>' + esc(h.cat) + '</small>' : '') + '<span>' + esc(h.titulo) + '</span></span>' + cajasConTip(h, h.cabSinTip ? '' : tipCab(h, bi)) + '</div>';      /* v121: las cajas del formato, al eje izquierdo del bloque */
    var arriba = [h.cat, h.fmt, imp && h.esq ? h.esq : '', h.min ? h.min + ' min' : ''].filter(Boolean).join(' · ');      /* v119: en papel la consigna sigue en el rótulo */
    return '<div class="jp-fx-bh"><b class="jp-fx-n">' + h.n + '</b><span class="jp-fx-bt">' + (arriba ? '<small>' + esc(arriba) + '</small>' : '') + '<span>' + esc(imp && h.tipoEsq ? h.titulo + ' · ' + h.tipoEsq : h.titulo) + '</span>' + (imp ? '' : pastillas(h)) + '</span>' +
      (h.reloj && !imp ? botonReloj(h, bi) : '') + '</div>';
  }
  /* v120 · pastillas vidriadas de la consigna: el tipo («Superset») y el esquema («21-15-9») */
  function pastillas(h){
    var p = (h.tipoEsq ? '<em class="jp-fx-esq jp-fx-tipo">' + esc(h.tipoEsq) + '</em>' : '') + (h.esq ? '<em class="jp-fx-esq">' + esc(h.esq) + '</em>' : '');
    return h.tipoEsq && h.esq ? '<span class="jp-fx-pills">' + p + '</span>' : p;
  }
  /* ---------- v120 · reloj del bloque al pie (bloques limpios y trabajos en partes) ----------
     Un solo INICIAR al final. En un trabajo en partes lanza la cola encadenada del timer: el trabajo de cada parte y el descanso de transición escrito entre
     ellas («5 min ON · 3 min REST · 5 min ON»), con el modo intervalos por tramos del motor (016). Todo sale de la estructura: la configuración del reloj de
     cada parte (data-wodcfg) o, sin botón, la consigna «N work / N rest × N» del bloque; el descanso, del renglón de pausa de la parte. */
  var GO = {};
  function segDe(t){
    t = String(t || '').trim(); var m = /(\d+):(\d{2})/.exec(t); if(m) return +m[1] * 60 + +m[2];
    if((m = /(\d+(?:[.,]\d+)?)\s*(?:min|m\b|')/i.exec(t))) return Math.round(parseFloat(m[1].replace(',', '.')) * 60);
    m = /(\d+)\s*(?:s\b|seg|")?/i.exec(t); return m ? +m[1] : 0;
  }
  function cfgBoton(h){ try{ var a = h.reloj && h.reloj.getAttribute('data-wodcfg'); return a ? JSON.parse(decodeURIComponent(a)) : null; }catch(e){ return null; } }
  var RX_ONOFF = /(\d+(?:[.,]\d+)?\s*(?:min|m|s|seg|"|')?)\s*(?:work|on|trabajo)\s*[\/,·|]\s*(\d+(?:[.,]\d+)?\s*(?:min|m|s|seg|"|')?)\s*(?:rest|off|descanso|pausa)\b/i;
  function cfgTexto(h){
    var tx = plano(h.el), m = RX_ONOFF.exec(tx); if(!m) return null;
    var w = segDe(m[1]), r = segDe(m[2]), cola = tx.slice(m.index + m[0].length, m.index + m[0].length + 40);
    var mr = /^\s*[x×]\s*(\d+)/i.exec(cola) || /(\d+)\s*(?:rounds?|rondas?|sets?|series)\b/i.exec(cola) || /(?:rounds?|rondas?)\s*(\d+)/i.exec(h.fmt || '');
    var porRonda = h.filas.filter(function(f){ return f.tipo === 'ej'; }), n = mr ? +mr[1] : (porRonda.length > 1 && porRonda.every(function(f){ return /^ronda\s*\d/i.test(f.cod || ''); }) ? porRonda.length : 0);
    return w > 0 && n > 0 ? { modo: 'intervalos', work: w, rest: r, rondas: n } : null;
  }
  function cfgDe(h){ return cfgBoton(h) || (h.mx ? cfgTexto(h) : null); }
  function trabajoDe(c){ return !c ? 0 : c.modo === 'amrap' ? (+c.total || 0) * 60 : (c.modo === 'fortime' && c.cap) ? Math.round(c.cap * 60) : 0; }      /* un tramo = un trabajo continuo */
  function descansoParte(h){ var fs = h.filas.filter(function(f){ return f.pausa && /\d/.test(f.pausa); }), f = fs[fs.length - 1]; if(!f) return 0; var s = f.restBtn && (f.restBtn.getAttribute('data-rest-sec') || ((f.restBtn.querySelector('[data-rest-sec]') || {}).getAttribute ? f.restBtn.querySelector('[data-rest-sec]').getAttribute('data-rest-sec') : '')); return +s || segDe(f.pausa); }
  function tSec(x){ return x % 60 === 0 ? (x / 60) + ' min' : Math.floor(x / 60) + ':' + ('0' + x % 60).slice(-2); }
  function secuencia(hs){
    var tr = hs.map(function(h, k){ return { w: trabajoDe(cfgDe(h)), r: k < hs.length - 1 ? descansoParte(h) : 0 }; });
    return tr.every(function(t){ return t.w > 0; }) ? { modo: 'intervalos', tramos: tr } : null;
  }
  function resumenCfg(c){
    if(!c) return '';
    if(c.tramos) return c.tramos.map(function(t){ return tSec(t.w) + ' ON' + (t.r ? ' · ' + tSec(t.r) + ' REST' : ''); }).join(' · ');
    if(c.modo === 'intervalos' || c.modo === 'tabata') return tSec(c.work) + ' ON · ' + tSec(c.rest) + ' REST × ' + c.rondas;
    if(c.modo === 'amrap') return 'AMRAP ' + c.total + ' min';
    if(c.modo === 'emom') return 'EMOM ' + c.rondas + ' × ' + tSec(c.intervalo || 60);
    if(c.modo === 'fortime') return c.cap ? 'For Time · tope ' + c.cap + ' min' : 'For Time';
    return '';
  }
  /* bis: los índices del modelo de la unidad (uno, o las partes). Devuelve el botón del pie o '' si no hay reloj */
  function botonPie(bis){
    var hs = bis.map(function(bi){ return MODELO[bi]; }), h0 = hs[0], c = null, bi = bis[0];
    if(hs.length > 1){ c = secuencia(hs); if(!c){ var k = hs.map(function(h){ return !!h.reloj; }).indexOf(true); if(k < 0) return ''; bi = bis[k]; c = cfgBoton(hs[k]); } }      /* partes sin un trabajo continuo (EMOM, intervalos): arranca el reloj de la primera */
    else c = cfgDe(h0);
    if(!c && !h0.reloj) return '';
    GO[bis[0]] = { c: c, bi: bi };
    var rs = resumenCfg(c), nom = hs.length > 1 ? h0.grp.base : h0.titulo;
    return '<div class="jp-fx-pie"><button type="button" class="jp-fx-reloj jp-fx-go" data-fxgo="' + bis[0] + '" aria-label="Iniciar el reloj de ' + esc(nom) + (rs ? ': ' + esc(rs) : '') + '">' + IC.play + '<span>Iniciar</span></button></div>';      /* una línea: la cola se lee en la cabecera (grupo) o en sus cajas (bloque) */
  }
  /* tocar el INICIAR del pie: con el botón de la tarjeta pasa por su manejador de siempre (mismo reproductor, mismo registro del WOD) con la cola de la Tabla */
  function irGo(key){
    var g = GO[key]; if(!g) return;
    var h = MODELO && MODELO[g.bi], rb = h && h.reloj;
    if(rb){ var a = rb.getAttribute('data-wodcfg'); if(g.c && a !== null) rb.setAttribute('data-wodcfg', encodeURIComponent(JSON.stringify(g.c))); try{ rb.click(); } finally { if(a !== null) rb.setAttribute('data-wodcfg', a); } return; }
    if(g.c && window.CoachWodTimer && typeof window.CoachWodTimer.configurar === 'function') window.CoachWodTimer.configurar(g.c);
  }
  /* cabecera limpia: los tiempos y la consigna del formato en cajas tácticas debajo del título */
  function tChip(p){ var t = /\d\s*(?:min|s|seg)\b|\d:\d{2}/i.test(p); return '<span class="jp-fx-tc' + (t ? ' jp-fx-tc-t' : '') + '">' + (t ? IC.reloj : '') + '<b>' + esc(p) + '</b></span>'; }
  /* v121 · criterio de idioma del intervalo: la Tabla lo dice siempre en castellano y en formato reloj, venga como venga del plan
     («Every 90s» = «E90s» = «Cada 90 s» -> «Cada 1:30»; «Every 2 min» -> «Cada 2:00»; el resto de la caja queda: «Every 5:00 × 4» -> «Cada 5:00 × 4»).
     EMOM / E2MOM no se tocan: son el nombre del formato. Sin unidad ni reloj («Every 90») no se adivina */
  var RX_CADA = /^(?:every|cada|e(?=\d))\s*(\d+(?:[.,]\d+)?(?::\d{2})?)(?:\s*(segundos?|seconds?|secs?|seg|s|"|minutos?|minutes?|mins?|m|'))?(?=$|\s|[×x·])/i;
  function cadaEs(p){
    return String(p || '').replace(RX_CADA, function(m0, n, u){
      u = u || ''; var sg = /:/.test(n) ? segDe(n) : /^(?:min|m|')/i.test(u) ? Math.round(parseFloat(n.replace(',', '.')) * 60) : u ? +n : 0;
      return sg > 0 ? 'Cada ' + Math.floor(sg / 60) + ':' + ('0' + sg % 60).slice(-2) : m0;
    });
  }
  function cadaFmt(t){ return String(t || '').split(' · ').map(cadaEs).join(' · '); }
  /* v122 · el foquito del bloque va al final de la fila de cajas (como en la sub-cabecera de una parte): el título conserva su ancho; sin cajas, junto al título */
  function cajasConTip(h, tc){ return chipsHtml(h, tc) || tc; }
  function chipsHtml(h, extra){
    /* «RONDAS 5» se lee «5 RONDAS», igual en CrossFit y en Sports */
    var ps = String(h.fmt || '').split(/\s+·\s+/).filter(Boolean).map(function(p){ return cadaEs(p.replace(/^(rondas?|rounds?|vueltas?)\s+(\d+)$/i, '$2 $1')); });
    /* consigna on/off escrita en el bloque («2 min work / 2 min rest x 5») y no en su formato: la misma caja INTERVALOS que arma Sports */
    var cf = cfgDe(h);
    if(cf && cf.modo === 'intervalos' && !cf.tramos && !ps.some(function(p){ return /intervalo|interval|\bon\b|work|trabajo/i.test(p); })) ps.unshift('Intervalos ' + tSec(cf.work) + (cf.rest ? ' / ' + tSec(cf.rest) : ''));
    if(h.min && !ps.some(function(p){ return new RegExp('\\b' + h.min + '\\s*min', 'i').test(p); })) ps.push(h.min + ' min');
    var c = ps.map(tChip).join('');
    var p = pastillas(h);
    return c || p ? '<span class="jp-fx-tcs">' + c + p + (extra || '') + '</span>' : '';
  }
  function botonReloj(h, bi){ return '<button type="button" class="jp-fx-reloj" data-fxreloj="' + bi + '" aria-label="' + esc(plano(h.reloj).replace(/^\s*INICIAR\s+/i, 'Iniciar el reloj del ').replace(/\s*\d+\s*min.*$/i, '')) + '">' + IC.play + '<span>Iniciar</span></button>'; }
  function conTiempo(h){ return h.filas.some(function(f){ return f.tipo === 'ej' && /\d\s*(s|seg|segundos?|min|minutos?|m|mts|km|cal)\b|["']/i.test(f.reps || ''); }); }
  function cuerpoHtml(h, bi, filasH){
    var ej = h.filas.some(function(f){ return f.tipo === 'ej'; });
    var lb = !h.linea && ej && !h.mx ? '<div class="jp-fx-lb jp-fx-vals" aria-hidden="true">' + COLS.map(function(c){ var k = c[0]; return h.cols.indexOf(k) < 0 ? '<span class="jp-fx-gap"></span>' : '<span data-col="' + k + '">' + (k === 'reps' && !conTiempo(h) ? 'REPS' : c[1]) + '</span>'; }).join('') + '</div>' : '';
    /* el encabezado de columnas va pegado al primer ejercicio (nunca solo, arriba de un subtítulo) */
    var cuerpo = '', puesto = !lb;
    h.filas.forEach(function(f, fi){ if(filasH && filasH.indexOf(fi) < 0) return; if(!puesto && f.tipo === 'ej'){ cuerpo += lb; puesto = true; } cuerpo += filaHtml(f, h, bi, fi); });
    /* v115: notas del coach de todo el bloque (CrossFit): un renglón al pie con el mismo foquito que abre los tips */
    if(h.tipsB && h.tipsB.length && (!h.mx || h.notabFila)) cuerpo += '<div class="jp-fx-row jp-fx-row-l jp-fx-notab"><button type="button" class="jp-fx-ej jp-fx-ej-p" data-fxtip="' + bi + ':b" aria-haspopup="dialog">Notas del coach</button><span class="jp-fx-acc"><button type="button" class="jp-fx-ic jp-fx-tip" data-fxtip="' + bi + ':b" aria-label="Notas del coach del bloque ' + esc(h.titulo) + '" aria-haspopup="dialog">' + IC.tip + '</button></span></div>';
    return (h.filas.length ? cuerpo : (h.notas.length ? '' : '<div class="jp-fx-sub jp-fx-sub-n jp-fx-vacio">El coach no cargó ejercicios en este bloque.</div>')) +      /* v111: sin cartel bloqueado; solo si el origen no trae nada */
      h.notas.map(function(t){ return '<p class="jp-fx-nota"><b>Nota</b>' + esc(t) + '</p>'; }).join('');
  }
  function bloqueHtml(h, bi){
    h.conT = conTiempo(h);
    return '<section class="jp-fx-blk jp-fx-' + h.cl + (h.hecho ? ' jp-fx-hecho' : '') + (h.linea ? ' jp-fx-linea' : '') + (h.mx ? ' jp-fx-mx' : '') + '" data-fxbi="' + bi + '">' + cabHtml(h, bi) + cuerpoHtml(h, bi) + (h.mx ? botonPie([bi]) + videosHtml([bi]) : '') + '</section>';
  }
  /* v120 · un trabajo en partes: una sola sección con el número, la categoría y el nombre del trabajo, y cada parte con su pastilla («Parte 1»), su formato
     («5 min AMRAP»); el descanso de transición queda una vez, entre las partes, y un solo INICIAR al pie lanza la cola encadenada */
  function grupoHtml(bis){
    var hs = bis.map(function(bi){ return MODELO[bi]; }), h0 = hs[0];
    var cl = 'jp-fx-blk jp-fx-grp jp-fx-' + h0.cl + (hs.every(function(h){ return h.hecho; }) ? ' jp-fx-hecho' : '') + (hs.some(function(h){ return h.mx; }) ? ' jp-fx-mx' : '');
    var arriba = [h0.cat, hs.length + ' partes'].filter(Boolean).join(' · '), sq = secuencia(hs);      /* la cola encadenada, en una caja cian bajo el título */
    var html = '<section class="' + cl + '" data-fxbi="' + bis[0] + '"><div class="jp-fx-bh"><b class="jp-fx-n">' + h0.n + '</b><span class="jp-fx-bt"><small>' + esc(arriba) + '</small><span>' + esc(h0.grp.base) + '</span>' +
      '</span>' + (sq ? '<span class="jp-fx-tcs">' + tChip(resumenCfg(sq)) + '</span>' : '') + '</div>';
    hs.forEach(function(h, k){
      var bi = bis[k]; h.conT = conTiempo(h);
      /* el formato de la parte: el de la cabecera del bloque o su primer subtítulo antes del primer ejercicio («5 MIN AMRAP»), que entonces no se repite abajo */
      var fis = h.filas.map(function(f, fi){ return fi; }), pf = h.fmt || '', s0 = h.filas.filter(function(f){ return f.tipo === 'sub' || f.tipo === 'ej'; })[0];
      if(s0 && s0.tipo === 'sub'){ var i0 = h.filas.indexOf(s0); if(!pf || nrm(s0.texto).indexOf(nrm(pf)) >= 0){ pf = s0.texto; fis.splice(fis.indexOf(i0), 1); } }
      pf = [pf, h.min && !/\bmin\b/i.test(pf) ? h.min + ' min' : ''].filter(Boolean).join(' · ');
      if(h.mx) pf = cadaFmt(pf);      /* v121 */
      /* v120 · sub-cabecera: la parte y la pauta de trabajo (chip con reloj cian), alineadas con los ejercicios */
      html += '<div class="jp-fx-parte' + (h.mx ? ' jp-fx-mx' : '') + (h.linea ? ' jp-fx-linea' : '') + '" data-fxparte="' + bi + '"><div class="jp-fx-ph"><span class="jp-fx-phl"><em class="jp-fx-esq jp-fx-pp">' + esc(h.grp.et) + '</em>' +
        (pf ? '<span class="jp-fx-pf">' + IC.reloj + '<b>' + esc(pf) + '</b></span>' : '') + pastillas(h) + '</span>' + tipCab(h, bi) + '</div>' + cuerpoHtml(h, bi, fis) + '</div>';
    });
    return html + botonPie(bis) + videosHtml(bis) + '</section>';      /* un solo INICIAR al pie: la cola encadenada de las partes. v123: y una sola pestaña de videos */
  }
  /* v121 · superset encadenado: el formateador partió un superset en bloques seguidos («Lower accessory» + «· superset 2») y entre ellos no hay descanso
     (ningún renglón de pausa antes del último) o la nota del coach dice que se pasa sin pausa. Es UN bloque: una cabecera, los ejercicios seguidos y
     numerados 01, 02…, y el descanso del último al cierre. Las partes con descanso propio (Push and pull, Snatch) siguen como PARTE N. */
  var RX_SIN_PAUSA = /\bsin\s+(?:pausa|descanso)\b|\bwithout\s+rest\b|\bno\s+rest\b|\bdirecto\s+(?:al|a\s+la|a)\b|\bstraight\s+(?:into|to)\b/i;
  function textoTips(h){ return [].concat(h.notas || [], (h.tipsB || []).map(function(t){ return t.tx; }), h.filas.reduce(function(a, f){ return a.concat((f.tips || []).map(function(t){ return t.tx; }), f.tipo === 'nota' || f.tipo === 'sub' ? [f.texto] : []); }, [])).join(' '); }
  function conPausa(h){ return h.filas.some(function(f){ return f.tipo === 'pausa' || (f.tipo === 'ej' && /\d/.test(f.pausa || '')); }); }
  function encadenado(bis){
    var hs = bis.map(function(bi){ return MODELO[bi]; }), ant = hs.slice(0, -1);
    if(!hs[0].grp || hs[0].grp.tipo !== 'superset' || !hs.every(function(h){ return h.mx; })) return false;
    return ant.every(function(h){ return !conPausa(h); }) || ant.some(function(h){ return RX_SIN_PAUSA.test(textoTips(h)); });
  }
  function cadenaHtml(bis){
    var hs = bis.map(function(bi){ return MODELO[bi]; }), h0 = hs[0], ejs = [];
    hs.forEach(function(h){ h.filas.forEach(function(f){ if(f.tipo === 'ej') ejs.push(f); }); });
    var rondas = ejs.map(function(f){ return f.sets; }).filter(Boolean)[0]; if(rondas) ejs.forEach(function(f){ if(!f.sets) f.sets = rondas; });      /* las rondas del superset valen para todos sus ejercicios */
    var cols = COLS.map(function(c){ return c[0]; }).filter(function(k){ return hs.some(function(h){ return h.cols.indexOf(k) >= 0; }); });
    if(ejs.length >= 2 && ejs.every(function(f){ return /^\d*$/.test(f.codUno || f.cod || ''); })) ejs.forEach(function(f, i){ f.cod = (i < 9 ? '0' : '') + (i + 1); });      /* numeración seguida, como un solo superset */
    var conT = hs.some(conTiempo);
    var cab = Object.create(h0); cab.cabSinTip = true; cab.titulo = h0.grp.base; cab.tipoEsq = h0.tipoEsq || hs.map(function(h){ return h.tipoEsq; }).filter(Boolean)[0] || '';
    var html = '<section class="jp-fx-blk jp-fx-' + h0.cl + ' jp-fx-mx jp-fx-cadena' + (hs.every(function(h){ return h.hecho; }) ? ' jp-fx-hecho' : '') + '" data-fxbi="' + bis[0] + '">' + cabHtml(cab, bis[0]);
    hs.forEach(function(h, k){
      var v = Object.create(h); v.cols = cols; v.linea = false; v.conT = conT; v.notabFila = true;      /* v122: en la cadena, las notas de cada eslabón siguen al pie del suyo */ if(k < hs.length - 1) v.grp = { pos: 0, total: 2 }; else v.grp = null;
      html += '<div class="jp-fx-eslabon" data-fxparte="' + bis[k] + '">' + cuerpoHtml(v, bis[k]) + '</div>';
    });
    return html + botonPie(bis) + videosHtml(bis) + '</section>';
  }
  /* hoja impresa: siempre las cuatro columnas, un solo encabezado arriba */
  function bloqueImp(h, bi){
    var filasI = h.filas.map(function(f){
      if(f.tipo === 'meta') return '<div class="jp-fxp-sub jp-fxp-sub-n">' + esc(f.datos.map(function(x){ return (x[0] ? x[0] + ' ' : '') + x[1]; }).join(' · ')) + '</div>';
      if(f.tipo === 'sub' || f.tipo === 'nota') return '<div class="jp-fxp-sub' + (f.tipo === 'nota' ? ' jp-fxp-sub-n' : '') + '">' + esc(f.texto) + '</div>';
      var c = function(v){ return '<span>' + (v ? esc(v) : '–') + '</span>'; };
      return '<div class="jp-fxp-row"><span class="jp-fxp-ej">' + (f.cod ? '<b>' + esc(f.cod) + '</b>' : '') + esc(f.tipo === 'pausa' ? 'Pausa' : f.nombre) + (f.sub ? '<small>' + esc(f.sub) + '</small>' : '') + '</span>' +
        c(f.sets) + c(f.reps) + c(f.carga) + c(f.pausa) + '</div>' +
        (f.notasCF || []).map(function(t){ return '<div class="jp-fxp-sub jp-fxp-sub-n">' + esc(t) + '</div>'; }).join('');      /* v115: en papel no hay foquito: la nota va debajo */
    }).join('');
    return '<section class="jp-fxp-blk jp-fx-' + h.cl + '">' + cabHtml(h, bi, true) + filasI + (h.tipsB || []).map(function(t){ return '<p class="jp-fxp-nota"><b>Nota</b> ' + esc(t.tx) + '</p>'; }).join('') + h.notas.map(function(t){ return '<p class="jp-fxp-nota"><b>Nota</b> ' + esc(t) + '</p>'; }).join('') + '</section>';
  }
  var MODELO = null;
  function barraHtml(){
    return '<div class="jp-fx-bar"' + (MODO === 'ficha' ? '' : ' hidden') + '><button type="button" class="jp-fx-print" data-fximp="1" aria-label="Imprimir o guardar en PDF" title="Imprimir o guardar en PDF">' + IC.imp + '</button></div>';
  }
  function pintar(){
    pend = 0;
    var dv = dvActiva(); if(!dv) return;
    var stack = dv.querySelector('.blocks-stack'); if(!stack) return;
    if(ultDv && ultDv !== dv && MODO !== 'ficha'){ MODO = 'ficha'; var vb = D.getElementById('jpFxVolver'); if(vb) vb.hidden = true; }      /* otro día: de nuevo la tabla */
    ultDv = dv;
    var bar = dv.querySelector(':scope .jp-fx-bar'), fx = dv.querySelector(':scope .jp-fx'), bh = barraHtml();
    if(!bar){ bar = D.createElement('div'); stack.parentNode.insertBefore(bar, stack); }
    if(bar.getAttribute('data-fxsig') !== bh){ bar.outerHTML = bh; bar = dv.querySelector('.jp-fx-bar'); bar.setAttribute('data-fxsig', bh); }      /* solo se rehace si cambió */
    D.documentElement.classList.toggle('jp-fx-on', MODO === 'ficha');
    if(MODO !== 'ficha'){ if(fx) fx.remove(); MODELO = null; D.body.classList.remove('jp-dia-mx'); return; }
    MODELO = filas(dv); GO = {};
    D.body.classList.toggle('jp-dia-mx', MODELO.some(function(h){ return h.mx; }));      /* v121: barra del día sin filtraciones (solo fuera de Bodybuilding) */
    var partes = unidades(MODELO).map(function(u){ return u.length > 1 ? (encadenado(u) ? cadenaHtml(u) : grupoHtml(u)) : bloqueHtml(MODELO[u[0]], u[0]); }), html = '<div class="jp-fx" aria-label="Sesión en tabla">' + partes.join('') + '</div>';
    if(fx && fx.__fxHtml === html) return;
    var mini = function(r){ if(r && window.jpMiniatura) $$('.jp-fx-vth[data-yt]', r).forEach(function(th){ try{ window.jpMiniatura(th, th.getAttribute('data-yt')); }catch(e){} }); };      /* misma miniatura que la tarjeta; si no carga, queda el ícono */
    var secs = fx ? $$(':scope > .jp-fx-blk', fx) : [];
    if(fx && fx.__fxPartes && fx.__fxPartes.length === partes.length && secs.length === partes.length){
      /* v110: registrar una serie o tocar A1/A2 cambia un dato: se rehace solo ese bloque y el resto de la tabla queda intacto */
      var act = D.activeElement, aSel = null; if(act && fx.contains(act)){ ['data-fxir', 'data-fxrest', 'data-fxtip', 'data-fxvid', 'data-fxreloj'].forEach(function(k){ if(!aSel && act.hasAttribute(k)) aSel = '[' + k + '="' + act.getAttribute(k) + '"]'; }); }
      partes.forEach(function(p, k){ if(fx.__fxPartes[k] === p) return; var tmp = D.createElement('div'); tmp.innerHTML = p; var nu = tmp.firstElementChild; secs[k].replaceWith(nu); mini(nu); });
      if(aSel && !fx.contains(D.activeElement)){ var vuelta = fx.querySelector(aSel); if(vuelta) vuelta.focus({ preventScroll: true }); }
    } else {
      if(fx) fx.outerHTML = html; else bar.insertAdjacentHTML('afterend', html);
      fx = dv.querySelector(':scope .jp-fx'); mini(fx);
    }
    if(fx){ fx.__fxHtml = html; fx.__fxPartes = partes; }
    if(window.jpFabRevisar) setTimeout(window.jpFabRevisar, 0);      /* el botón flotante se corre si quedaría encima de un chip o un ícono de la tabla */
  }
  /* v120 · índices del modelo agrupados por unidad: [[0], [1, 2], [3]] (las partes de un mismo trabajo van juntas) */
  function unidades(M){
    var out = [];
    M.forEach(function(h, bi){ if(h.grp && h.grp.pos > 0 && out.length && mismoGrupo(M, out[out.length - 1][0], h)) out[out.length - 1].push(bi); else out.push([bi]); });
    return out;
  }
  function mismoGrupo(M, bi0, h){ var a = M[bi0]; return !!(a && a.grp && a.grp.ini === h.grp.ini); }
  /* v120 · lo que sigue después de un descanso, en el orden real del día: el próximo ejercicio del mismo bloque (la parte siguiente de un AMRAP doble),
     la parte siguiente del trabajo o el bloque siguiente que se ve. el = el botón de descanso tocado (o su tarjeta). → { texto, bi, fi } */
  function visible(el){ try{ return !!el && getComputedStyle(el).display !== 'none'; }catch(e){ return true; } }
  function nombreFila(f){
    var r = f.reps ? String(f.reps) : '', n = f.nombre || f.texto || '';
    return (f.cod && /^(?:ronda|min)\b/i.test(f.cod) ? f.cod + ' · ' : '') + n + (r ? ' · ' + r + (/^\d+(?:\s*[-–]\s*\d+)?$/.test(r) ? ' reps' : '') : '');
  }
  function siguienteDe(b, el){
    var dv = dvActiva(); if(!dv || !b) return null;
    var M = filas(dv), k = -1; M.some(function(h, i){ if(h.el === b){ k = i; return true; } return false; }); if(k < 0) return null;
    var h = M[k], fi = -1;
    h.filas.forEach(function(f, i){ var rb = f.restBtn; if(rb && el && (rb === el || rb.contains(el) || el.contains(rb))) fi = i; });
    if(fi >= 0){
      var sub = '', resto = h.filas.slice(fi + 1);
      for(var x = 0; x < resto.length; x++){ var f = resto[x]; if(f.tipo === 'sub') sub = f.texto; if(f.tipo === 'ej') return { texto: [sub, nombreFila(f)].filter(Boolean).join(' · '), bi: k, fi: fi + 1 + x }; }
    }
    for(var j = k + 1; j < M.length; j++){
      var n = M[j]; if(!visible(n.el)) continue;
      var e1 = n.filas.filter(function(f){ return f.tipo === 'ej'; })[0], misma = n.grp && h.grp && n.grp.ini === h.grp.ini;
      var pref = n.grp ? (misma ? n.grp.et : n.grp.base + ' · ' + n.grp.et) : n.titulo;
      var fm = n.fmt || ((n.filas.filter(function(f){ return f.tipo === 'sub' || f.tipo === 'ej'; })[0] || {}).tipo === 'sub' ? n.filas.filter(function(f){ return f.tipo === 'sub'; })[0].texto : '');
      return { texto: [pref, fm, e1 ? nombreFila(e1) : ''].filter(Boolean).join(' · '), bi: j, fi: e1 ? n.filas.indexOf(e1) : -1 };
    }
    return { texto: 'Cierre del día: FINALIZAR DÍA Y ENVIAR REPORTE', bi: -1, fi: -1 };
  }
  /* al terminar (o saltar) ese descanso, la Tabla muestra lo que sigue y lo marca con el acento oro un momento */
  function irSiguiente(s){
    if(!s || s.bi < 0 || MODO !== 'ficha') return false;
    var dv = dvActiva(), fx = dv && dv.querySelector('.jp-fx'); if(!fx) return false;
    var dest = (s.fi >= 0 && fx.querySelector('[data-fxrow="' + s.bi + ':' + s.fi + '"]')) || fx.querySelector('[data-fxparte="' + s.bi + '"]') || fx.querySelector('[data-fxbi="' + s.bi + '"]');
    if(!dest) return false;
    var ancla = dest.closest('[data-fxparte]') || dest.closest('.jp-fx-blk') || dest;
    try{ ancla.scrollIntoView({ block: 'start', behavior: 'smooth' }); }catch(e){ ancla.scrollIntoView(); }
    if(dest.classList.contains('jp-fx-row')){ dest.classList.add('jp-fx-foco'); setTimeout(function(){ dest.classList.remove('jp-fx-foco'); }, 2400); }
    return true;
  }
  function pedir(){ if(pend) return; pend = setTimeout(pintar, 120); }
  function poner(m){
    MODO = m === 'ficha' ? 'ficha' : 'tarjetas'; pintar(); if(window.jpFabRevisar) setTimeout(window.jpFabRevisar, 0);
    var dv = dvActiva(), bar = dv && dv.querySelector('.jp-fx-bar'); if(bar && bar.getBoundingClientRect().top < 0) bar.scrollIntoView({ block: 'start' });
  }
  function filaDe(id){ var p = String(id || '').split(':'), h = MODELO && MODELO[+p[0]]; if(h && p[1] === 'b') return { nombre: h.titulo, tips: h.tipsB || [] }; return h ? h.filas[+p[1]] : null; }

  /* ---------- tips de coaching: panel discreto, se cierra con Escape, tocando afuera o con Cerrar ---------- */
  var tipsDesde = null;
  function tips(id){
    var f = filaDe(id); if(!f || !f.tips || !f.tips.length) return null;
    cerrarTips(true);
    var m = D.createElement('div'); m.id = 'jpFxTips'; m.className = 'jp-fx-tips';
    var box = D.createElement('div'); box.className = 'jp-fx-tips-box'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-labelledby', 'jpFxTipsT');
    var hd = D.createElement('div'); hd.className = 'jp-fx-tips-h';
    var t = D.createElement('div'); t.id = 'jpFxTipsT'; t.className = 'jp-fx-tips-t';
    var k = D.createElement('small'); k.textContent = 'Tips de coaching' + (f.cod || f.codUno ? ' · ' + (f.cod || f.codUno) : '');      /* v121: «01» del único ejercicio */ t.appendChild(k);
    var n = D.createElement('span'); n.textContent = f.nombre; t.appendChild(n);
    var x = D.createElement('button'); x.type = 'button'; x.className = 'jp-fx-tips-x'; x.setAttribute('data-fxtipx', '1'); x.setAttribute('aria-label', 'Cerrar'); x.textContent = '×';
    hd.appendChild(t); hd.appendChild(x); box.appendChild(hd);
    var ul = D.createElement('ul'); ul.className = 'jp-fx-tips-l';
    f.tips.forEach(function(tp){ var li = D.createElement('li'); if(tp.lb){ var b = D.createElement('b'); b.textContent = tp.lb; li.appendChild(b); } var p = D.createElement('span'); p.textContent = tp.tx; li.appendChild(p); ul.appendChild(li); });
    box.appendChild(ul); m.appendChild(box); D.body.appendChild(m);
    tipsDesde = D.activeElement; x.focus();
    return m;
  }
  function cerrarTips(sinFoco){
    var m = D.getElementById('jpFxTips'); if(!m) return;
    m.remove(); if(!sinFoco && tipsDesde && tipsDesde.focus){ try{ tipsDesde.focus(); }catch(e){} }
    tipsDesde = null;
  }
  D.addEventListener('keydown', function(e){ if(e.key === 'Escape' && D.getElementById('jpFxTips')){ e.stopPropagation(); cerrarTips(); } }, true);

  /* ---------- toque en un renglón (v110): la tabla no cambia de formato ----------
     Con registro de cargas: la ventana «Registro del día» con ese ejercicio desplegado (misma hoja y mismo guardado que la tarjeta).
     Sin registro (activación, metcon): sus tips o su video. irA() sigue para quien lo llame a mano (no se usa al tocar). */
  function tocar(id){
    var f = filaDe(id); if(!f) return false;
    if(f.regK && window.jpRegDia){ window.jpRegDia.abrir({ foco: f.regK }); return 'registro'; }
    if(f.tips && f.tips.length){ tips(id); return 'tips'; }
    if(f.vidBtn){ f.vidBtn.click(); return 'video'; }
    return false;
  }
  /* ---------- ir a la tarjeta y volver ---------- */
  function irA(id){
    var f = filaDe(id); if(!f || !f.el) return;
    volverA = id; poner('tarjetas');
    var b = f.el.closest('.block'); if(b && b.classList.contains('collapsed')){ var hd = b.querySelector('.block-header'); if(hd) hd.click(); }
    var det = f.el.closest('details'); if(det) det.open = true;
    var dest = f.el.isConnected ? f.el : (b || f.el);
    setTimeout(function(){
      dest.scrollIntoView({ block: 'center' }); dest.classList.add('jp-fx-foco'); setTimeout(function(){ dest.classList.remove('jp-fx-foco'); }, 1800);
      mostrarVolver();
    }, 60);
  }
  function mostrarVolver(){
    var v = D.getElementById('jpFxVolver');
    if(!v){ v = D.createElement('button'); v.type = 'button'; v.id = 'jpFxVolver'; v.className = 'jp-fx-volver'; v.textContent = 'Volver a la tabla'; D.body.appendChild(v); }
    v.hidden = false; ubicarVolver();
  }
  /* «Volver a la tabla» va arriba, pegado debajo de la barra fija del día (#jpMiniBar) si está a la vista: abajo tapaba «Completar bloque» y el registro */
  function ubicarVolver(){
    var v = D.getElementById('jpFxVolver'); if(!v || v.hidden) return;
    var mb = D.getElementById('jpMiniBar'), r = mb && mb.getBoundingClientRect(), cs = mb && getComputedStyle(mb);
    var ve = !!r && r.height > 0 && r.bottom > 0 && cs.display !== 'none';      /* aunque esté apareciendo (opacidad en transición), ya ocupa ese lugar */
    v.style.top = Math.round((ve ? r.bottom : 0) + 10) + 'px';
  }
  window.addEventListener('scroll', function(){ if(D.getElementById('jpFxVolver')) ubicarVolver(); }, { passive: true });
  function volver(){
    var v = D.getElementById('jpFxVolver'); if(v) v.hidden = true;
    var id = volverA; poner('ficha');
    var r = id && D.querySelector('.jp-fx [data-fxrow="' + id + '"]'); if(r) setTimeout(function(){ r.scrollIntoView({ block: 'center' }); }, 30);
  }

  /* ---------- imprimir: hoja A4 clara ---------- */
  function imprimir(){
    var dv = dvActiva(); if(!dv) return;
    var mod = filas(dv), cfg = (typeof PROGRAM_CONFIG !== 'undefined' && PROGRAM_CONFIG) || {};
    var sem = plano(D.querySelector('.week-pill.active .week-pill-name')), dia = plano(dv.querySelector('.day-title')), nom = cfg.athleteName || plano(D.querySelector('.hdc-name'));
    var p = D.getElementById('jpFxPrint'); if(p) p.remove();
    p = D.createElement('div'); p.id = 'jpFxPrint'; p.className = 'jp-fx-hoja';
    p.innerHTML = '<div class="jp-fxp-h"><div><small>COACH JP</small><h1>' + esc(nom) + '</h1><p>' + esc(cfg.mesoName || '') + '</p></div>' +
      '<div class="jp-fxp-r"><b>SESIÓN DEL DÍA</b><span>' + esc([sem.replace(/^S(\d+)$/, 'Semana $1'), plano(D.querySelector('.day-tab.active .tab-name')) || ''].filter(Boolean).join(' · ')) + '</span></div></div>' +
      '<h2 class="jp-fxp-t">' + esc(dia) + '</h2>' +
      '<div class="jp-fxp-cols" aria-hidden="true"><span>EJERCICIO</span><span>SETS</span><span>REPS / TIEMPO</span><span>CARGA / %</span><span>PAUSA</span></div>' +
      '<div class="jp-fxp">' + mod.map(bloqueImp).join('') + '</div>' +
      '<footer class="jp-fxp-f">Los videos de cada ejercicio están en la app · COACH JP</footer>';
    $$('button', p).forEach(function(bt){ bt.remove(); });
    cerrarVista(true);
    D.body.appendChild(p); D.documentElement.classList.add('jp-fx-imprimiendo');
    var fin = function(){ cerrarVista(true); D.documentElement.classList.remove('jp-fx-imprimiendo'); var q = D.getElementById('jpFxPrint'); if(q) q.remove(); window.removeEventListener('afterprint', fin); };
    window.addEventListener('afterprint', fin);
    /* v110: en el navegador de WhatsApp / Instagram, en la app instalada en el iPhone o en una vista embebida, window.print() no hace nada
       (ni error ni aviso). Si el diálogo no se abre (no llega beforeprint), la hoja A4 queda en pantalla con «Imprimir» y «Cerrar». */
    var abrio = false, alAbrir = function(){ abrio = true; };
    window.addEventListener('beforeprint', alAbrir);
    try{ window.print(); }catch(e){}
    setTimeout(function(){ window.removeEventListener('beforeprint', alAbrir); if(!abrio && D.getElementById('jpFxPrint') === p) vista(); }, 600);
    if(abrio && !('onafterprint' in window)) setTimeout(fin, 1000);
    return p;
  }
  function vista(){
    var p = D.getElementById('jpFxPrint'); if(!p) return null;
    var v = D.getElementById('jpFxVista'); if(v) v.remove();
    v = D.createElement('div'); v.id = 'jpFxVista'; v.className = 'jp-fxv'; v.setAttribute('role', 'dialog'); v.setAttribute('aria-label', 'Hoja para imprimir');
    v.innerHTML = '<div class="jp-fxv-t"><b>Hoja para imprimir</b><span>Si no se abre la impresión, usá Compartir → Imprimir del navegador.</span></div>' +
      '<button type="button" class="jp-fxv-imp" data-fxvimp="1">' + IC.imp + '<span>Imprimir</span></button><button type="button" class="jp-fxv-x" data-fxvx="1" aria-label="Cerrar">&times;</button>';
    D.body.appendChild(v); D.documentElement.classList.add('jp-fx-vista'); p.scrollTop = 0;
    var x = v.querySelector('[data-fxvx]'); if(x) x.focus();
    return v;
  }
  function cerrarVista(soloVista){
    var v = D.getElementById('jpFxVista'); if(v) v.remove(); D.documentElement.classList.remove('jp-fx-vista');
    if(soloVista) return;
    D.documentElement.classList.remove('jp-fx-imprimiendo'); var q = D.getElementById('jpFxPrint'); if(q) q.remove();
    var b = D.querySelector('.day-view.active .jp-fx-print'); if(b) b.focus();
  }

  /* v120 · el descanso de un tablero CrossFit es un contenedor (.jp-cf-rest) con su botón adentro: la Tabla toca el botón (tocar el contenedor no arrancaba el reloj) */
  function botonDe(el){ return el.matches('button, [data-rest-go]') ? el : (el.querySelector('.jp-cf-rest-main, button') || el); }
  /* ---------- eventos ---------- */
  D.addEventListener('click', function(e){
    var t = e.target; if(!t || !t.closest) return;
    if(t.closest('[data-fximp]')){ imprimir(); return; }
    if(t.closest('[data-fxvimp]')){ try{ window.print(); }catch(eP){} return; }      /* desde la hoja en pantalla: otro intento con el navegador */
    if(t.closest('[data-fxvx]')){ cerrarVista(); return; }
    if(t.closest('#jpFxVolver')){ volver(); return; }
    if(t.closest('[data-fxtipx]') || t.id === 'jpFxTips'){ cerrarTips(); return; }
    var tp = t.closest('[data-fxtip]'); if(tp){ tips(tp.getAttribute('data-fxtip')); return; }
    var v = t.closest('[data-fxvid]'); if(v){ var fv = filaDe(v.getAttribute('data-fxvid')); if(fv && fv.vidBtn) fv.vidBtn.click(); return; }
    var r = t.closest('[data-fxrest]'); if(r){ var fr = filaDe(r.getAttribute('data-fxrest')); if(fr && fr.restBtn) botonDe(fr.restBtn).click(); else if(fr && fr.restSeg && window.CoachTV && typeof window.CoachTV.rest === 'function') window.CoachTV.rest(fr.restSeg, 'Descanso', true); return; }      /* v121: pausa sin botón en la tarjeta (Sports) */
    var go = t.closest('[data-fxgo]'); if(go){ irGo(go.getAttribute('data-fxgo')); return; }
    var w = t.closest('[data-fxreloj]'); if(w){ var h = MODELO && MODELO[+w.getAttribute('data-fxreloj')]; if(h && h.reloj) h.reloj.click(); return; }
    var i = t.closest('[data-fxir]'); if(i){ tocar(i.getAttribute('data-fxir')); return; }
  });
  D.addEventListener('toggle', function(e){ var d = e.target; if(d && d.matches && d.matches('.jp-fx-vtab')){ var k = d.getAttribute('data-fxvtab'); if(d.open) VTAB[k] = 1; else delete VTAB[k]; } }, true);      /* v123 */
  /* el día, la semana o lo registrado cambian: se vuelve a leer (la propia ficha no cuenta) */
  function observar(){
    var raiz = D.querySelector('.day-view') && D.querySelector('.day-view').parentNode; if(!raiz) return false;
    new MutationObserver(function(recs){
      for(var k = 0; k < recs.length; k++){ var n = recs[k].target; if(!(n.closest && (n.closest('.jp-fx') || n.closest('.jp-fx-bar')))){ pedir(); return; } }
    }).observe(raiz, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
    pintar(); return true;
  }
  function arrancar(){ if(!observar()) setTimeout(arrancar, 400); }
  if(D.readyState === 'loading') D.addEventListener('DOMContentLoaded', arrancar); else arrancar();

  D.addEventListener('keydown', function(e){ if(e.key === 'Escape' && D.getElementById('jpFxVista')){ e.stopPropagation(); cerrarVista(); } }, true);
  window.jpFicha = { modo: function(){ return MODO; }, poner: poner, filas: filas, imprimir: imprimir, vista: vista, cerrarVista: cerrarVista, pintar: pintar, tocar: tocar, irA: irA, volver: volver, tips: tips, cerrarTips: cerrarTips, sinCorte: sinCorte, cargaDelNombre: cargaDelNombre, go: function(k){ return GO[k] || null; },
    siguienteDe: siguienteDe, irSiguiente: irSiguiente, unidades: function(){ return MODELO ? unidades(MODELO) : []; } };
})();

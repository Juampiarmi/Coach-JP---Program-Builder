/* =========================================================
   v71 · REEMPLAZOS DEL ALUMNO, EJERCICIO POR EJERCICIO (Builder)
   En la fila de acciones de cada bloque de trabajo aparece «Reemplazos del alumno»: abre un panel con cada ejercicio del bloque y lo que ESE alumno
   ve en «Cambiar» de su app (máquina ocupada): hasta 4 alternativas, en orden. Desde ahí el coach, uno por uno:
     · ve las predeterminadas (familia del Banco y, si faltan, mismo grupo y patrón de la biblioteca; filtradas por género y sede),
     · quita una, pone una primero, suma otra de las predeterminadas o cualquiera de la biblioteca, y restablece.
   Por defecto se aplica solo a ese alumno (S.altAjustes.porAlumno, aprobado: guarda solo lo cambiado); «Todos los alumnos» usa los ajustes
   generales de v57 (S.altAjustes.porEjercicio). No toca el plan ni su formato: la lista viaja compilada en PROGRAM_CONFIG.alternativas en la
   próxima exportación (misma función JPQ.alternativasAlumno). API para los tests: window.JPR.
========================================================= */
(function(){
  'use strict';
  if(window.JPR) return;
  var D = document, UI = { bid: '', alcance: 'alumno', q: {} };
  function S_(){ try{ return window.eval('S'); }catch(e){ return null; } }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function Q(){ return window.JPQ || null; }
  function V(){ return window.JPVol || null; }
  function aviso(t, k){ try{ if(typeof window.toast === 'function') window.toast(t, k); }catch(e){} }
  function lista(){ var S = S_(); return (S && S.exercises) || []; }
  function alumno(){ var S = S_(); try{ return (S && (S.athletes || []).filter(function(a){ return a.id === S.activeId; })[0]) || null; }catch(e){ return null; } }
  function nombreAlumno(a){ if(!a) return 'el alumno'; var n = String(a.nombre || '').trim(); return n || (typeof window.fullName === 'function' ? window.fullName(a) : 'el alumno'); }
  function bloque(id){ try{ return typeof window.findBlock === 'function' ? window.findBlock(id) : null; }catch(e){ return null; } }
  function ejercicios(b){ var v = V(); if(!v || !b) return []; try{ return v.esTrabajo(b) ? v.ejerciciosDeBloque(b) : []; }catch(e){ return []; } }
  function cc(x){ var q = Q(); return q && q.claveContenido ? q.claveContenido(x) : String(x || '').toLowerCase(); }
  function quita(arr, x){ var c = cc(x); return (arr || []).filter(function(n){ return cc(n) !== c; }); }
  function tieneVideo(e){ return !!(e && (e.videoId || e.video || e.v)); }
  function codigo(b, nombre){
    var t = String(nombre || '').toLowerCase(), cod = '';
    (b.items || []).some(function(l){ var m = /^\s*([A-F]\d{1,2})[.)]\s+(.*)$/i.exec(l); if(m && String(m[2]).toLowerCase().indexOf(t) === 0){ cod = m[1].toUpperCase(); return true; } return false; });
    return cod;
  }

  /* ---------- datos de un ejercicio para el panel ---------- */
  function datos(nombre, a){
    var q = Q(), L = lista(), id = a && a.id;
    var enApp = q.alternativasAlumno(nombre, a, L);
    var todas = q.alternativas(nombre, L, (a && a.genero) || '', id);
    var cu = q.cuidado ? q.cuidado(a, nombre, L) : null, motivo = function(x){      /* v90 · por qué no se ofrece, o qué cuidar si el coach lo eligió igual */
      var c = cu && cu(x); if(!c || (!c.prohibido && !c.zonas.length)) return null;
      return { prohibido: !!c.prohibido, fuera: c.fuera, txt: c.prohibido ? 'prohibido en su ficha' : 'carga ' + c.zonas.map(function(z){ return String((typeof ZONA_LB !== 'undefined' && ZONA_LB[z]) || z).toLowerCase(); }).join(' y ') };
    };
    enApp.forEach(function(x){ x.cuidar = motivo(x); });
    var vis = {}; enApp.forEach(function(x){ vis[cc(x.es)] = 1; });
    var G = window.CoachGestion, enSede = function(x){ try{ return !(G && typeof G.sedeOk === 'function' && x.equipo) || G.sedeOk(a, x); }catch(e){ return true; } };
    var mas = todas.filter(function(x){ return !vis[cc(x.es)]; }).map(function(x){ return { es: x.es, en: x.en || '', v: x.videoId || '', sinSede: !enSede(x), cuidar: motivo(x) }; });
    var al = (id && q.ajusteAlumnoDe(nombre, id, L)) || null, gl = q.ajusteDe(nombre, L) || null;
    return { enApp: enApp, mas: mas, motivo: motivo, cuida: !!cu, al: al, gl: gl, ocultosAl: (al && al.ocultar) || [], ocultosGl: (gl && gl.ocultar) || [] };
  }
  function ajusteActual(dt){ return UI.alcance === 'todos' ? dt.gl : dt.al; }
  /* ---------- acciones (alcance: solo este alumno o todos) ---------- */
  function ajustar(nombre, fn){
    var q = Q(), a = alumno(); if(!q) return null;
    if(UI.alcance !== 'todos' && !a) return null;
    return q.ajustar(nombre, fn, null, UI.alcance === 'todos' ? undefined : a.id);
  }
  function quitar(nombre, x){ return ajustar(nombre, function(aj){ aj.agregar = quita(aj.agregar, x); aj.ocultar = quita(aj.ocultar, x).concat([x]); }); }
  function primero(nombre, x){ return ajustar(nombre, function(aj){ aj.agregar = [x].concat(quita(aj.agregar, x)); aj.ocultar = quita(aj.ocultar, x); }); }
  function sumar(nombre, x){ return ajustar(nombre, function(aj){ aj.agregar = quita(aj.agregar, x).concat([x]); aj.ocultar = quita(aj.ocultar, x); }); }
  function volver(nombre, x){ return ajustar(nombre, function(aj){ aj.ocultar = quita(aj.ocultar, x); }); }
  function restablecer(nombre){ return ajustar(nombre, function(aj){ aj.agregar = []; aj.ocultar = []; }); }

  /* ---------- botón en la fila de acciones del bloque ---------- */
  function montar(){
    var a = alumno();
    Array.prototype.forEach.call(D.querySelectorAll('#dayPanel .jpm-dosis[data-b]'), function(box){
      var acc = box.querySelector(':scope > .jpm-acc'), id = box.getAttribute('data-b'), b = bloque(id);
      var ya = acc && acc.querySelector(':scope > .jpr-abrir');
      var corresponde = !!(acc && a && Q() && b && ejercicios(b).length);
      if(!corresponde){ if(ya) ya.remove(); return; }
      if(!ya){
        ya = D.createElement('button'); ya.type = 'button'; ya.className = 'jpm-b jpr-abrir'; ya.setAttribute('data-jpr', 'abrir');
        ya.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/></svg><span>Reemplazos del alumno</span>';
        acc.appendChild(ya);
      }
      if(ya.getAttribute('data-b') !== id) ya.setAttribute('data-b', id);
      var t = 'Lo que ' + nombreAlumno(a) + ' ve en «Cambiar» de su app para cada ejercicio de este bloque: verlos, quitarlos, sumar o elegir uno por uno';
      if(ya.title !== t){ ya.title = t; ya.setAttribute('aria-label', 'Reemplazos del alumno: ' + t); }
    });
  }

  /* ---------- panel ---------- */
  var SVG_X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
  var SVG_UP = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg>';
  function fila(x, i, n){
    return '<li class="jpr-it"><span class="jpr-pos">' + (i + 1) + '</span><span class="jpr-n"><b>' + esc(x.es) + '</b>' + (x.en && cc(x.en) !== cc(x.es) ? '<small>' + esc(x.en) + '</small>' : '') + (x.cuidar ? '<small class="jpr-cuida">' + esc(x.cuidar.txt.charAt(0).toUpperCase() + x.cuidar.txt.slice(1)) + (x.cuidar.fuera ? ': lo elegiste vos' : ', igual que el ejercicio indicado') + '</small>' : '') + '</span>' +
      '<em class="' + (tieneVideo(x) ? 'v' : 'nv') + '">' + (tieneVideo(x) ? 'VIDEO' : 'SIN VIDEO') + '</em>' +
      '<span class="jpr-acts">' + (i > 0 ? '<button type="button" class="jpr-ic" data-jpr="primero" data-n="' + esc(x.es) + '" title="Ponerlo primero" aria-label="Poner primero: ' + esc(x.es) + '">' + SVG_UP + '</button>' : '<span class="jpr-ic jpr-ph" aria-hidden="true"></span>') +
      '<button type="button" class="jpr-ic jpr-quitar" data-jpr="quitar" data-n="' + esc(x.es) + '" title="Quitar de la lista" aria-label="Quitar: ' + esc(x.es) + '">' + SVG_X + '</button></span></li>';
  }
  /* v90: lo prohibido en la ficha no se puede sumar para ese alumno; lo que carga una zona lesionada sí, con el aviso a la vista */
  function chip(x, c, nota, titulo){
    var no = !!(c && c.prohibido && UI.alcance !== 'todos'), tx = [c && c.txt, nota].filter(Boolean).join(' · ');
    if(no) titulo = 'Está prohibido en la ficha del alumno: no se le ofrece'; else if(c && c.fuera) titulo = 'No se le ofrece por su lesión; si lo sumás, se respeta';
    return '<button type="button" class="jpr-chip' + (c ? ' jpr-ojo' : '') + '"' + (no ? ' disabled' : ' data-jpr="sumar"') + ' data-n="' + esc(x.es) + '" title="' + esc(titulo) + '"><span aria-hidden="true">' + (no ? '–' : '+') + '</span>' + esc(x.es) + (tx ? '<small>' + esc(tx) + '</small>' : '') + '</button>';
  }
  function seccion(b, e, a){
    var dt = datos(e.nombre, a), aj = ajusteActual(dt), cod = codigo(b, e.nombre), ajustado = !!(aj && ((aj.agregar || []).length || (aj.ocultar || []).length));
    var ocultos = UI.alcance === 'todos' ? dt.ocultosGl : dt.ocultosAl, q = UI.q[e.nombre] || '';
    var h = '<section class="jpc-sec jpr-ej" data-k="' + esc(e.nombre) + '">' +
      '<div class="jpr-ej-h"><h4>' + (cod ? '<em>' + esc(cod) + '</em>' : '') + esc(e.nombre) + '</h4>' +
        (ajustado ? '<span class="jpr-tag">' + (UI.alcance === 'todos' ? 'Ajustado para todos' : 'Ajustado para ' + esc(nombreAlumno(a))) + '</span><button type="button" class="jpr-rest" data-jpr="restablecer" title="Volver a las predeterminadas">Restablecer</button>' : '') + '</div>' +
      '<small class="jpr-lb">En la app · ' + dt.enApp.length + ' de 4</small>';
    h += dt.enApp.length ? '<ol class="jpr-l">' + dt.enApp.map(function(x, i){ return fila(x, i, dt.enApp.length); }).join('') + '</ol>'
                         : '<p class="jpr-vacio">' + (dt.mas.length || ocultos.length ? 'Sin reemplazos en la app: el alumno no ve «Cambiar» en este ejercicio.' : 'Sin reemplazos predeterminados para este ejercicio: sumá uno desde la biblioteca.') + '</p>';
    if(dt.mas.length) h += '<small class="jpr-lb">Más predeterminadas</small><div class="jpr-chips">' + dt.mas.map(function(x){ return chip(x, x.cuidar, x.sinSede ? 'sin equipo en la sede' : '', x.sinSede ? 'Su sede no tiene el equipo; igual podés sumarlo' : 'Sumarlo a la app'); }).join('') + '</div>';
    if(ocultos.length) h += '<small class="jpr-lb">Quitados' + (UI.alcance === 'todos' ? ' para todos' : ' para ' + esc(nombreAlumno(a))) + '</small><div class="jpr-chips">' + ocultos.map(function(n){
      return '<button type="button" class="jpr-chip jpr-off" data-jpr="volver" data-n="' + esc(n) + '" title="Volver a ofrecerlo"><span aria-hidden="true">↺</span>' + esc(n) + '</button>';
    }).join('') + '</div>';
    h += '<div class="jpr-buscar"><input type="search" class="jpr-q" data-jpr-q="' + esc(e.nombre) + '" value="' + esc(q) + '" placeholder="Sumar otro de la biblioteca…" autocomplete="off" spellcheck="false" aria-label="Buscar un reemplazo para ' + esc(e.nombre) + '"></div>' +
      '<div class="jpr-res">' + resultados(e.nombre, q, dt) + '</div></section>';
    return h;
  }
  function resultados(nombre, q, dt){
    var qq = Q(); if(!qq || String(q || '').trim().length < 2) return '';
    dt = dt || datos(nombre, alumno()); var ya = {}; ya[cc(nombre)] = 1; dt.enApp.forEach(function(x){ ya[cc(x.es)] = 1; });
    var res = qq.buscar(q, lista(), 9).filter(function(e){ return !ya[cc(e.es)]; }).slice(0, 6);
    if(!res.length) return '<p class="jpr-vacio">Sin coincidencias en la biblioteca</p>';
    return '<div class="jpr-chips">' + res.map(function(e){ return chip(e, dt.motivo(e), tieneVideo(e) ? 'video' : 'sin video', 'Sumarlo a la app'); }).join('') + '</div>';
  }
  function pintar(ov){
    ov = ov || D.getElementById('jpRepOv'); if(!ov) return;
    var b = bloque(UI.bid), a = alumno(), es = b ? ejercicios(b) : [];
    if(!b || !a || !Q()){ cerrar(); return; }
    var foco = D.activeElement && D.activeElement.getAttribute && D.activeElement.getAttribute('data-jpr-q'), pos = foco != null && D.activeElement.selectionStart;
    var na = esc(nombreAlumno(a));
    var h = '<div class="jpc jpr" role="dialog" aria-modal="true" aria-label="Reemplazos del alumno">' +
      '<div class="jpc-h"><div><small>Reemplazos · «Cambiar» en la app del alumno</small><b>' + esc(b.titulo || 'Bloque') + '</b>' +
        '<em>Lo que ' + na + ' puede elegir si la máquina está ocupada. Mantiene series, reps y descanso. Se aplica en la próxima exportación.</em></div>' +
        '<button type="button" class="jpc-x" data-jpr="cerrar" aria-label="Cerrar">&times;</button></div>' +
      '<div class="jpr-alc" role="group" aria-label="A quién se aplican los cambios"><span>Los cambios valen para</span>' +
        '<button type="button" data-jpr="alcance" data-v="alumno" aria-pressed="' + (UI.alcance !== 'todos') + '">Solo ' + na + '</button>' +
        '<button type="button" data-jpr="alcance" data-v="todos" aria-pressed="' + (UI.alcance === 'todos') + '">Todos los alumnos</button></div>';
    h += es.length ? es.map(function(e){ return seccion(b, e, a); }).join('') : '<p class="jpr-vacio">Este bloque no tiene ejercicios con series y reps.</p>';
    h += '</div>';
    ov.innerHTML = h;
    if(foco != null){ var inp = ov.querySelector('[data-jpr-q="' + (window.CSS && CSS.escape ? CSS.escape(foco) : foco) + '"]'); if(inp){ try{ inp.focus({ preventScroll: true }); inp.setSelectionRange(pos, pos); }catch(e){} } }
  }
  function abrir(bid){
    if(!Q() || !alumno()) return null;
    cerrar(); UI.bid = bid; UI.q = {};
    var ov = D.createElement('div'); ov.id = 'jpRepOv'; ov.className = 'jpc-ov'; D.body.appendChild(ov);
    pintar(ov);
    var x = ov.querySelector('.jpc-x'); if(x) try{ x.focus({ preventScroll: true }); }catch(e){}
    return ov;
  }
  function cerrar(){ var ov = D.getElementById('jpRepOv'); if(ov) ov.remove(); }

  D.addEventListener('click', function(ev){
    var t = ev.target && ev.target.closest ? ev.target : null; if(!t) return;
    var ab = t.closest('[data-jpr="abrir"]'); if(ab){ ev.preventDefault(); abrir(ab.getAttribute('data-b')); return; }
    var ov = t.closest('#jpRepOv'); if(!ov) return;
    if(t === ov || t.closest('[data-jpr="cerrar"]')){ ev.preventDefault(); cerrar(); return; }
    var bt = t.closest('[data-jpr]'); if(!bt) return;
    ev.preventDefault();
    var acc = bt.getAttribute('data-jpr'), sec = bt.closest('.jpr-ej'), k = sec ? sec.getAttribute('data-k') : '', n = bt.getAttribute('data-n') || '';
    if(acc === 'alcance'){ UI.alcance = bt.getAttribute('data-v') === 'todos' ? 'todos' : 'alumno'; pintar(); return; }
    if(!k) return;
    var para = UI.alcance === 'todos' ? ' para todos los alumnos' : ' para ' + nombreAlumno(alumno());
    if(acc === 'quitar'){ quitar(k, n); aviso(n + ' ya no se ofrece en ' + k + para); }
    else if(acc === 'primero'){ primero(k, n); aviso(n + ' queda primero en ' + k + para); }
    else if(acc === 'sumar'){ sumar(k, n); UI.q[k] = ''; aviso(n + ' sumado a ' + k + para); }
    else if(acc === 'volver'){ volver(k, n); aviso(n + ' vuelve a ofrecerse en ' + k); }
    else if(acc === 'restablecer'){ restablecer(k); aviso('Reemplazos de ' + k + ' como vienen' + para); }
    pintar();
  });
  D.addEventListener('input', function(ev){
    var t = ev.target; if(!t || !t.getAttribute || t.getAttribute('data-jpr-q') == null) return;
    var k = t.getAttribute('data-jpr-q'); UI.q[k] = t.value;
    var sec = t.closest('.jpr-ej'), res = sec && sec.querySelector('.jpr-res'); if(res) res.innerHTML = resultados(k, t.value);
  });
  D.addEventListener('keydown', function(ev){
    if(ev.key === 'Escape' && D.getElementById('jpRepOv')){ cerrar(); return; }
    var t = ev.target; if(ev.key !== 'Enter' || !t || !t.getAttribute || t.getAttribute('data-jpr-q') == null) return;
    var p = t.closest('.jpr-ej'), b1 = p && p.querySelector('.jpr-res [data-jpr="sumar"]'); if(b1){ ev.preventDefault(); b1.click(); }
  });
  var pend = 0;
  try{ new MutationObserver(function(){ if(pend) return; pend = setTimeout(function(){ pend = 0; montar(); }, 140); }).observe(D.body, { childList: true, subtree: true }); }catch(e){}
  montar();
  window.JPR = { abrir: abrir, cerrar: cerrar, montar: montar, datos: datos, quitar: quitar, primero: primero, sumar: sumar, volver: volver, restablecer: restablecer,
                 alcance: function(v){ if(v) UI.alcance = v === 'todos' ? 'todos' : 'alumno'; return UI.alcance; } };
})();

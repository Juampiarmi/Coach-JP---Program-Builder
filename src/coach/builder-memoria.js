/* =========================================================
   v43 · MEMORIA LOCAL DEL BUILDER: diagnóstico y limpieza SEGURA
   El indicador «Memoria local usada» de Inicio suma TODO el almacenamiento del navegador para este sitio (~5 MB). Además de los alumnos y los planes,
   ahí se acumulan copias auxiliares. Este módulo las muestra por categoría y deja liberar SOLO lo auxiliar, con la confirmación del coach:
     · PROTEGIDO (nunca se toca): alumnos y biblioteca, planes de las dos ramas, la copia de rescate más reciente, presets, credenciales,
       configuración de IA, buzón de PRs y reportes, avisos, protocolos y cualquier clave que no sea de las listadas abajo.
     · LIBERABLE (marcado por el coach):
         - planes duplicados dentro de la copia de rescate ANTERIOR (coachjp_rescate_v0): se le quitan los planes y conserva alumnos + videos;
           los planes siguen en su clave real y en la copia de rescate más reciente.
         - copias previas de «Reparar plantillas» / «Alinear alumnos» (coachjp_audit_backup_v1 y _alumnos): sirven para deshacer esa acción puntual.
         - restos de las vistas previas de la app del alumno en ESTE navegador (coachjp_<alumno>_progress_v1…): lo que quedó al probarla acá;
           el progreso real de cada alumno vive en su teléfono y en la nube.
   Además, sin borrar nada guardado, libera memoria de la sesión: la vista previa (app entera compilada, ~3-4 MB) se descarta al cerrarla.
   API: window.JPMem = { analizar, liberar, abrir }.
========================================================= */
(function(){
  'use strict';
  if(window.JPMem) return;
  var D = document, LIMITE = 5 * 1024 * 1024;
  var K_RESC0 = 'coachjp_rescate_v0', K_RESC1 = 'coachjp_rescate_v1', K_AUD = 'coachjp_audit_backup_v1', K_AUD_AL = 'coachjp_audit_backup_v1_alumnos';
  var RX_PREVIA = /^coachjp_[a-z0-9-]+_progress_v1(?:$|_)/;
  var PROTEGIDAS = ['coachjp_lib_v1', 'coachjp_plans_sports_v1', 'coachjp_plans_crossfit_v1', 'coachjp_console_v2', K_RESC1, 'coachjp_presets_v1', 'coachjp_cloud_v1',
    'coachjp_ai_cfg_v2', 'coachjp_ai_cfg_v2_bk', 'coachjp_pr_hub_v1', 'coachjp_athlete_outbox_v1', 'coachjp_avisos_pendientes_v1', 'coachjp_protocolos_v1'];
  function bytes(k, v){ try{ return new Blob([String(k) + String(v == null ? '' : v)]).size; }catch(e){ return (String(k).length + String(v || '').length); } }
  function kb(b){ return b >= 1048576 ? (b / 1048576).toFixed(2).replace('.', ',') + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB'; }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function leerTodo(){
    var out = [];
    try{ for(var i = 0; i < localStorage.length; i++){ var k = localStorage.key(i); out.push({ k: k, v: localStorage.getItem(k) }); } }catch(e){}
    return out;
  }
  function tsDe(v){ try{ var o = JSON.parse(v); return (o && (o.ts || o.t)) || 0; }catch(e){ return 0; } }
  function sinPlanes(v){ try{ var o = JSON.parse(v); if(!o || typeof o !== 'object' || !o.plans) return null; delete o.plans; o.planesQuitados = Date.now(); return JSON.stringify(o); }catch(e){ return null; } }

  /* ---------- análisis por categoría ---------- */
  function analizar(){
    var todo = leerTodo(), total = 0, cat = {
      datos: { id: 'datos', lb: 'Alumnos, biblioteca y planes', d: 'Tus datos guardados. Protegido: nunca se toca.', b: 0, n: 0, prot: true },
      rescate: { id: 'rescate', lb: 'Copia de rescate más reciente', d: 'Red de seguridad automática (alumnos, videos y planes). Protegida.', b: 0, n: 0, prot: true },
      resc0: { id: 'resc0', lb: 'Planes duplicados en la copia de rescate anterior', d: 'Se le quitan los planes y conserva alumnos y videos: los planes siguen en su clave real y en la copia más reciente.', b: 0, n: 0, prot: false, sel: true },
      reparacion: { id: 'reparacion', lb: 'Copias para deshacer «Reparar plantillas» / «Alinear alumnos»', d: 'Solo sirven para deshacer esa acción puntual.', b: 0, n: 0, prot: false, sel: false, dias: 0 },
      previas: { id: 'previas', lb: 'Restos de vistas previas de la app del alumno', d: 'Lo que quedó al probar la app del alumno en ESTE navegador. El progreso real de cada alumno vive en su teléfono y en la nube.', b: 0, n: 0, prot: false, sel: false },
      otros: { id: 'otros', lb: 'Ajustes, presets, IA, PRs y avisos', d: 'Configuración y buzones. Protegido.', b: 0, n: 0, prot: true }
    };
    todo.forEach(function(x){
      var b = bytes(x.k, x.v); total += b;
      if(x.k === 'coachjp_lib_v1' || /^coachjp_plans_/.test(x.k) || x.k === 'coachjp_console_v2'){ cat.datos.b += b; cat.datos.n++; return; }
      if(x.k === K_RESC1){ cat.rescate.b += b; cat.rescate.n++; return; }
      if(x.k === K_RESC0){
        var sp = sinPlanes(x.v);
        if(sp){ cat.resc0.b += b - bytes(x.k, sp); cat.resc0.n++; cat.rescate.b += bytes(x.k, sp); }
        else cat.rescate.b += b;
        return;
      }
      if(x.k === K_AUD || x.k === K_AUD_AL){
        cat.reparacion.b += b; cat.reparacion.n++;
        var t = tsDe(x.v); if(t){ var dias = Math.floor((Date.now() - t) / 86400000); cat.reparacion.dias = Math.max(cat.reparacion.dias, dias); }
        return;
      }
      if(RX_PREVIA.test(x.k) && PROTEGIDAS.indexOf(x.k) < 0){ cat.previas.b += b; cat.previas.n++; return; }
      cat.otros.b += b; cat.otros.n++;
    });
    if(cat.reparacion.n && cat.reparacion.dias >= 7) cat.reparacion.sel = true;      /* más de una semana: ya no se va a deshacer */
    var lista = ['datos', 'rescate', 'resc0', 'reparacion', 'previas', 'otros'].map(function(k){ return cat[k]; });
    return { total: total, limite: LIMITE, pct: Math.min(100, Math.round(total / LIMITE * 1000) / 10), cats: lista,
      liberable: lista.filter(function(c){ return !c.prot; }).reduce(function(s, c){ return s + c.b; }, 0) };
  }

  /* ---------- liberar SOLO lo auxiliar ---------- */
  function liberar(ids){
    ids = (ids || []).filter(function(id){ return id === 'resc0' || id === 'reparacion' || id === 'previas'; });
    var antes = analizar().total, quitadas = [];
    ids.forEach(function(id){
      try{
        if(id === 'resc0'){ var v = localStorage.getItem(K_RESC0), sp = v && sinPlanes(v); if(sp){ localStorage.setItem(K_RESC0, sp); quitadas.push(K_RESC0 + ' (planes)'); } }
        if(id === 'reparacion'){ [K_AUD, K_AUD_AL].forEach(function(k){ if(localStorage.getItem(k) != null){ localStorage.removeItem(k); quitadas.push(k); } }); }
        if(id === 'previas'){ leerTodo().forEach(function(x){ if(RX_PREVIA.test(x.k) && PROTEGIDAS.indexOf(x.k) < 0){ localStorage.removeItem(x.k); quitadas.push(x.k); } }); }
      }catch(e){ console.warn('[Memoria] no se pudo liberar ' + id, e); }
    });
    var despues = analizar().total;
    return { liberado: Math.max(0, antes - despues), claves: quitadas, total: despues };
  }

  /* ---------- panel ---------- */
  function pintar(ov){
    var a = analizar(), alto = a.pct >= 80;
    var h = '<div class="jpmem" role="dialog" aria-modal="true" aria-label="Memoria local del Builder"><div class="jpmem-h"><div><small>Memoria local de este navegador</small><b>' + kb(a.total) + ' de ~5 MB · ' + String(a.pct).replace('.', ',') + '%</b></div>' +
      '<button type="button" class="jpmem-x" data-jpmem="cerrar" aria-label="Cerrar">&times;</button></div>' +
      '<div class="jpmem-bar' + (alto ? ' alto' : '') + '"><i style="width:' + a.pct + '%"></i></div>' +
      '<p class="jpmem-intro">Tus alumnos y planes <b>no se tocan</b>. Podés liberar solo copias auxiliares que se acumulan solas.</p><div class="jpmem-l">';
    a.cats.forEach(function(c){
      if(c.prot && !c.b) return;
      var vacia = !c.prot && !c.b;
      h += '<label class="jpmem-f' + (c.prot ? ' prot' : '') + (vacia ? ' vacia' : '') + '"><span class="jpmem-ck">' + (c.prot ? '<i class="jpmem-lock" aria-hidden="true"></i>' : '<input type="checkbox" data-jpmemck="' + c.id + '"' + (c.sel && c.b ? ' checked' : '') + (vacia ? ' disabled' : '') + '>') + '</span>' +
        '<span class="jpmem-t"><b>' + esc(c.lb) + '</b><small>' + esc(c.d) + (c.id === 'reparacion' && c.n ? ' Tienen ' + c.dias + ' día(s).' : '') + '</small></span><em>' + (c.b ? kb(c.b) : '—') + '</em></label>';
    });
    h += '</div><div class="jpmem-pie"><button type="button" class="jpmem-ok" data-jpmem="liberar">Liberar lo marcado</button></div></div>';
    ov.innerHTML = h;
    actualizarBoton(ov);
  }
  function marcados(ov){ return [].map.call(ov.querySelectorAll('[data-jpmemck]:checked'), function(x){ return x.getAttribute('data-jpmemck'); }); }
  function actualizarBoton(ov){
    var a = analizar(), ids = marcados(ov), b = a.cats.filter(function(c){ return ids.indexOf(c.id) >= 0; }).reduce(function(s, c){ return s + c.b; }, 0), ok = ov.querySelector('.jpmem-ok');
    if(ok){ ok.disabled = !b; ok.textContent = b ? 'Liberar ' + kb(b) : 'Nada marcado para liberar'; }
  }
  function cerrar(){ var ov = D.getElementById('jpMemOv'); if(ov) ov.remove(); }
  function abrir(){
    cerrar();
    var ov = D.createElement('div'); ov.id = 'jpMemOv'; ov.className = 'jpmem-ov';
    D.body.appendChild(ov); pintar(ov);
    ov.addEventListener('click', function(e){
      if(e.target === ov || (e.target.closest && e.target.closest('[data-jpmem="cerrar"]'))){ cerrar(); return; }
      if(e.target.closest && e.target.closest('[data-jpmem="liberar"]')){
        var ids = marcados(ov); if(!ids.length) return;
        var r = liberar(ids);
        try{ if(typeof window.toast === 'function') window.toast('Memoria liberada: ' + kb(r.liberado) + ' · tus alumnos y planes no se tocaron'); }catch(e2){}
        try{ if(typeof window.renderHome === 'function') window.renderHome(); }catch(e3){}
        pintar(ov);
      }
    });
    ov.addEventListener('change', function(){ actualizarBoton(ov); });
    return ov;
  }
  D.addEventListener('keydown', function(e){ if(e.key === 'Escape' && D.getElementById('jpMemOv')) cerrar(); });
  /* la tarjeta «Memoria local usada» de Inicio abre el panel */
  D.addEventListener('click', function(e){
    var k = e.target && e.target.closest && e.target.closest('#homeKpis .kpi'); if(!k) return;
    if(/Memoria local usada/.test(k.textContent || '')) abrir();
  });
  function marcarKpi(){
    [].forEach.call(D.querySelectorAll('#homeKpis .kpi'), function(k){
      if(!/Memoria local usada/.test(k.textContent || '') || k.getAttribute('data-jpmem')) return;
      k.setAttribute('data-jpmem', '1'); k.setAttribute('role', 'button'); k.setAttribute('tabindex', '0'); k.title = 'Ver qué ocupa la memoria y liberar espacio';
      var s = D.createElement('div'); s.className = 'jpmem-kpi-cta'; s.textContent = 'Ver detalle y liberar ›'; k.appendChild(s);
    });
  }
  var _mk = 0; try{ new MutationObserver(function(){ if(_mk) return; _mk = setTimeout(function(){ _mk = 0; marcarKpi(); }, 250); }).observe(D.body, { childList: true, subtree: true }); }catch(e){}
  marcarKpi();
  if(window.JPP && typeof window.JPP.sumarComandos === 'function'){
    window.JPP.sumarComandos(function(){ return [{ g: 'Acción', t: 'Memoria local: ver qué ocupa y liberar espacio', run: abrir }]; });
  }
  window.JPMem = { analizar: analizar, liberar: liberar, abrir: abrir, cerrar: cerrar };
})();

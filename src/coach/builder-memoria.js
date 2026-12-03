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
   v69 · el cupo de ~5 MB es de la DIRECCIÓN (origen), no del Builder: la app de Nutrición publicada en el mismo sitio (claves «coachjp-…» con guion) lo comparte.
   Esas claves se muestran aparte («Otras apps del mismo sitio»), protegidas: se administran desde esa app. También se cuentan, solo para informar, los planes
   guardados de alumnos que ya no están en la lista. JPMem.mayores(n) = las n claves más pesadas (lo usa el aviso de «memoria llena» al asignar).
   API: window.JPMem = { analizar, desglose, mayores, liberar, abrir }.
========================================================= */
(function(){
  'use strict';
  if(window.JPMem) return;
  var D = document, LIMITE = 5 * 1024 * 1024;
  var K_RESC0 = 'coachjp_rescate_v0', K_RESC1 = 'coachjp_rescate_v1', K_AUD = 'coachjp_audit_backup_v1', K_AUD_AL = 'coachjp_audit_backup_v1_alumnos';
  var RX_PREVIA = /^coachjp_[a-z0-9-]+_progress_v1(?:$|_)/;
  var RX_OTRA_APP = /^coachjp-/;      /* v69 · app de Nutrición (zustand persist: coachjp-hps-builder, coachjp-food-db, coachjp-cloud, coachjp-athlete…) */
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
      apps: { id: 'apps', lb: 'Otras apps del mismo sitio (Nutrición)', d: 'Comparten los ~5 MB de esta dirección. Se administran desde esa app: acá no se tocan.', b: 0, n: 0, prot: true },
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
      if(RX_OTRA_APP.test(x.k)){ cat.apps.b += b; cat.apps.n++; return; }
      cat.otros.b += b; cat.otros.n++;
    });
    if(cat.reparacion.n && cat.reparacion.dias >= 7) cat.reparacion.sel = true;      /* más de una semana: ya no se va a deshacer */
    var lista = ['datos', 'rescate', 'resc0', 'reparacion', 'previas', 'apps', 'otros'].map(function(k){ return cat[k]; });
    return { total: total, limite: LIMITE, pct: Math.min(100, Math.round(total / LIMITE * 1000) / 10), cats: lista,
      liberable: lista.filter(function(c){ return !c.prot; }).reduce(function(s, c){ return s + c.b; }, 0) };
  }

  /* ---------- v58 · ¿QUÉ OCUPA MÁS? (solo lectura: no escribe ni borra nada) ----------
     Cada clave con su peso, qué hay dentro de los planes (texto de tips, copias por semana, los planes más pesados) y si la copia de rescate repite los planes. */
  var NOMBRES = { 'coachjp_lib_v1': 'Alumnos y biblioteca de ejercicios', 'coachjp_plans_sports_v1': 'Planes (Sports & Bodybuilding)', 'coachjp_plans_crossfit_v1': 'Planes (CrossFit & Hyrox)',
    'coachjp_console_v2': 'Copia histórica (formato viejo, ya migrado)', 'coachjp_rescate_v1': 'Copia de rescate más reciente', 'coachjp_rescate_v0': 'Copia de rescate anterior',
    'coachjp_presets_v1': 'Presets del coach', 'coachjp_pr_hub_v1': 'Buzón de PRs y reportes', 'coachjp_audit_backup_v1': 'Copia para deshacer «Reparar plantillas»', 'coachjp_athlete_outbox_v1': 'Avisos pendientes de la app del alumno',
    'coachjp_audit_backup_v1_alumnos': 'Copia para deshacer «Alinear alumnos»',
    'coachjp-food-db': 'Nutrición · base de alimentos', 'coachjp-hps-builder': 'Nutrición · planes', 'coachjp-cloud': 'Nutrición · nube', 'coachjp-athlete': 'Nutrición · perfil' };
  function nombreDe(k){ return NOMBRES[k] || (RX_PREVIA.test(k) ? 'Vista previa de la app del alumno' : (RX_OTRA_APP.test(k) ? 'Nutrición · ' + k.replace(RX_OTRA_APP, '') : k)); }
  function json(v){ try{ return JSON.parse(v); }catch(e){ return null; } }
  function desglose(){
    var todo = leerTodo(), total = 0, claves = todo.map(function(x){ var b = bytes(x.k, x.v); total += b; return { k: x.k, b: b, v: x.v }; }).sort(function(a, b){ return b.b - a.b; });
    var nombresAth = {}, lib = { ath: 0, ex: 0 };
    claves.forEach(function(x){ if(x.k !== 'coachjp_lib_v1') return; var o = json(x.v); if(!o) return;
      (o.athletes || []).forEach(function(a){ if(a && a.id) nombresAth[a.id] = ((a.nombre || '') + ' ' + (a.apellido || '')).trim(); });
      lib.ath = bytes('', JSON.stringify(o.athletes || [])); lib.ex = bytes('', JSON.stringify(o.exercises || [])); });
    var pl = { total: 0, tips: 0, semanas: 0, n: 0, top: [], huerfanos: 0, huerfanosB: 0 }, hayLib = claves.some(function(x){ return x.k === 'coachjp_lib_v1'; });
    claves.forEach(function(x){ if(!/^coachjp_plans_/.test(x.k)) return; var o = json(x.v); if(!o || !o.plans) return;
      Object.keys(o.plans).forEach(function(id){
        var p = o.plans[id] || {}, b = bytes('', JSON.stringify(p)), t = 0, w = 0; pl.n++; pl.total += b;
        (p.dias || []).forEach(function(d){ (d.bloques || []).forEach(function(bl){ t += bytes('', JSON.stringify(bl && bl.tips || '')); }); if(Array.isArray(d.bloquesPorSemana)) w += bytes('', JSON.stringify(d.bloquesPorSemana)); });
        pl.tips += t; pl.semanas += w; pl.top.push({ id: id, nombre: nombresAth[id] || 'Alumno sin nombre', b: b });
        if(hayLib && !nombresAth[id]){ pl.huerfanos++; pl.huerfanosB += b; }      /* v69 · plan de un alumno que ya no está en la lista: solo se informa */
      }); });
    pl.top.sort(function(a, b){ return b.b - a.b; }); pl.top = pl.top.slice(0, 5);
    var resc = claves.filter(function(x){ return x.k === K_RESC1; })[0], rescPlanes = 0;
    if(resc){ var or = json(resc.v); if(or && or.plans) rescPlanes = bytes('', JSON.stringify(or.plans)); }
    var hist = claves.filter(function(x){ return x.k === 'coachjp_console_v2'; })[0];
    var apps = claves.filter(function(x){ return RX_OTRA_APP.test(x.k); }).reduce(function(s, x){ return s + x.b; }, 0);
    return { total: total, claves: claves.slice(0, 8).map(function(x){ return { k: x.k, nombre: nombreDe(x.k), b: x.b, pct: total ? Math.round(x.b / total * 100) : 0 }; }),
      planes: pl, lib: lib, rescatePlanes: rescPlanes, historica: hist ? hist.b : 0, otrasApps: apps };
  }
  /* las n claves más pesadas, con nombre legible (solo lectura) */
  function mayores(n){
    return leerTodo().map(function(x){ return { k: x.k, nombre: nombreDe(x.k), b: bytes(x.k, x.v) }; }).sort(function(a, b){ return b.b - a.b; }).slice(0, n || 4);
  }
  function desgloseHtml(){
    var d = desglose(), pct = function(b){ return d.total ? Math.round(b / d.total * 100) + ' %' : ''; }, h = '<div class="jpmem-des"><h4>¿Qué ocupa más?</h4><div class="jpmem-top">';
    d.claves.forEach(function(c){ h += '<div class="jpmem-k"><span>' + esc(c.nombre) + '</span><i style="width:' + Math.max(2, c.pct) + '%"></i><b>' + kb(c.b) + '</b><small>' + c.pct + ' %</small></div>'; });
    h += '</div>';
    if(d.planes.n){
      h += '<h4>Dentro de los planes (' + d.planes.n + ')</h4><ul class="jpmem-ul">' +
        '<li><b>' + kb(d.planes.tips) + '</b> son textos de tips de los bloques (' + (d.planes.total ? Math.round(d.planes.tips / d.planes.total * 100) : 0) + ' % de los planes): se copian enteros en cada plan.</li>' +
        (d.planes.semanas ? '<li><b>' + kb(d.planes.semanas) + '</b> son las copias por semana (S1–S4) de los días que se editaron semana a semana.</li>' : '') +
        '<li>Los más pesados: ' + d.planes.top.map(function(t){ return esc(t.nombre) + ' (' + kb(t.b) + ')'; }).join(' · ') + '.</li></ul>';
    }
    var sug = [];
    if(d.otrasApps > 300 * 1024) sug.push('La app de Nutrición publicada en la misma dirección ocupa <b>' + kb(d.otrasApps) + '</b> (' + pct(d.otrasApps) + ') del mismo cupo de ~5 MB. Se libera desde esa app (por ejemplo, su base de alimentos): acá no se toca.');
    if(d.planes.huerfanos) sug.push('Hay <b>' + d.planes.huerfanos + '</b> plan(es) guardado(s) de alumnos que ya no están en la lista (<b>' + kb(d.planes.huerfanosB) + '</b>). No se borran solos: pueden servir para recuperar a ese alumno.');
    if(d.rescatePlanes > 100 * 1024) sug.push('La copia de rescate repite los planes (<b>' + kb(d.rescatePlanes) + '</b>, ' + pct(d.rescatePlanes) + '). Pasar las copias de seguridad a la base del navegador (IndexedDB, sin el tope de 5 MB) liberaría ese espacio: necesita tu OK.');
    if(d.historica > 50 * 1024) sug.push('La copia histórica del formato viejo ocupa <b>' + kb(d.historica) + '</b> (' + pct(d.historica) + '). Ya está migrada a las claves de hoy, pero se conserva intacta por seguridad: liberarla necesita tu OK.');
    if(d.planes.tips > 200 * 1024) sug.push('Guardar cada tip una sola vez (y que los planes lo referencien) liberaría hasta <b>' + kb(d.planes.tips) + '</b>, pero cambia el formato de los planes: necesita tu OK.');
    sug.push('Mientras tanto, lo de arriba marcado como liberable (copias auxiliares) se puede quitar sin tocar alumnos ni planes, y la nube tiene una copia de todo.');
    h += '<h4>Sugerencias (no se aplican solas)</h4><ul class="jpmem-ul">' + sug.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
    return h;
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
    h += '</div>' + desgloseHtml() + '<div class="jpmem-pie"><button type="button" class="jpmem-ok" data-jpmem="liberar">Liberar lo marcado</button></div></div>';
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
  window.JPMem = { desglose: desglose, mayores: mayores, analizar: analizar, liberar: liberar, abrir: abrir, cerrar: cerrar };
})();

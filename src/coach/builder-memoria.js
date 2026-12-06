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
   v73 · liberables nuevos: copias de planes de los scripts de carga (jp_backup_plan_*) y la memoria de bloques abiertos; antes de liberar se descarga un archivo con lo que se quita.
   API: window.JPMem = { analizar, desglose, mayores, liberar, abrir, porApp, diagnosticoTexto, copiarDiagnostico, resguardo }.
========================================================= */
(function(){
  'use strict';
  if(window.JPMem) return;
  var D = document, LIMITE = 5 * 1024 * 1024;
  var K_RESC0 = 'coachjp_rescate_v0', K_RESC1 = 'coachjp_rescate_v1', K_AUD = 'coachjp_audit_backup_v1', K_AUD_AL = 'coachjp_audit_backup_v1_alumnos';
  var RX_PREVIA = /^coachjp_[a-z0-9-]+_progress_v1(?:$|_)/;
  var RX_OTRA_APP = /^coachjp-/;      /* v69 · app de Nutrición (zustand persist: coachjp-hps-builder, coachjp-food-db, coachjp-cloud, coachjp-athlete…) */
  /* v72 · las otras apps publicadas en la MISMA dirección (juampiarmi.github.io) también usan este cupo: se reconocen por su prefijo y se informan aparte */
  var APPS = [ { id: 'nutri', lb: 'Nutrición', rx: RX_OTRA_APP }, { id: 'canvas', lb: 'Tactical Canvas', rx: /^jp-tactical-canvas(?::|$)/ }, { id: 'gea', lb: 'GEA Content Canvas', rx: /^gea(?:[-:]|$)/ } ];
  /* claves chicas del Builder y de la app del alumno que no llevan el prefijo coachjp_ */
  var PROPIAS_SUELTAS = ['jp_audio_muted', 'jp_voz', 'jp_voz_lang', 'jp_timer_fin', 'jp_aviso_pantalla_ios', 'jp_pwa_guide_viewed', 'has_seen_onboarding'];
  function appDe(k){ for(var i = 0; i < APPS.length; i++) if(APPS[i].rx.test(k)) return APPS[i]; return null; }
  /* v73 · copias de un plan anterior que dejan los scripts de carga por consola (planes/cargar_plan_*.js): jp_backup_plan_<alumno>_<fecha> */
  var RX_COPIA_PLAN = /^jp_backup_plan_/, K_ABIERTOS = 'coachjp_bld_abiertos';
  function esAjena(k){ return !/^coachjp_/.test(k) && !appDe(k) && !RX_COPIA_PLAN.test(k) && PROPIAS_SUELTAS.indexOf(k) < 0; }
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
      copiasPlan: { id: 'copiasPlan', lb: 'Copias de planes anteriores (scripts de carga)', d: 'Las deja un script de carga por consola antes de reemplazar el plan de un alumno. El plan actual no se toca. Al liberar se descargan antes en un archivo.', b: 0, n: 0, prot: false, sel: false, fechas: [] },
      uiAbiertos: { id: 'uiAbiertos', lb: 'Bloques que dejaste abiertos en el Builder', d: 'Solo recuerda qué bloques estaban desplegados. Al liberarlo, los bloques vuelven a mostrarse plegados.', b: 0, n: 0, prot: false, sel: false },
      previas: { id: 'previas', lb: 'Restos de vistas previas de la app del alumno', d: 'Lo que quedó al probar la app del alumno en ESTE navegador. El progreso real de cada alumno vive en su teléfono y en la nube. Si entrenás con tu propia app en este navegador, tu registro también está acá.', b: 0, n: 0, prot: false, sel: false, quienes: [] },
      apps: { id: 'apps', lb: 'Otras apps del mismo sitio (Nutrición, Tactical Canvas, GEA)', d: 'Comparten los ~5 MB de esta dirección. Se administran desde cada app: acá no se tocan.', b: 0, n: 0, prot: true },
      ajenas: { id: 'ajenas', lb: 'Otras páginas del mismo sitio', d: 'Claves que no son del Builder ni de la app del alumno (otras páginas publicadas en esta dirección). Acá no se tocan.', b: 0, n: 0, prot: true },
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
      if(RX_COPIA_PLAN.test(x.k)){ cat.copiasPlan.b += b; cat.copiasPlan.n++; var mf = /_(\d{4}-\d{2}-\d{2})/.exec(x.k); if(mf && cat.copiasPlan.fechas.indexOf(mf[1]) < 0) cat.copiasPlan.fechas.push(mf[1]); return; }
      if(x.k === K_ABIERTOS){ cat.uiAbiertos.b += b; cat.uiAbiertos.n++; return; }
      if(RX_PREVIA.test(x.k) && PROTEGIDAS.indexOf(x.k) < 0){ cat.previas.b += b; cat.previas.n++; var mq = /^coachjp_([a-z0-9-]+)_progress_v1/.exec(x.k); if(mq && cat.previas.quienes.indexOf(mq[1]) < 0) cat.previas.quienes.push(mq[1]); return; }
      if(appDe(x.k)){ cat.apps.b += b; cat.apps.n++; return; }
      if(esAjena(x.k)){ cat.ajenas.b += b; cat.ajenas.n++; return; }
      cat.otros.b += b; cat.otros.n++;
    });
    if(cat.reparacion.n && cat.reparacion.dias >= 7) cat.reparacion.sel = true;      /* más de una semana: ya no se va a deshacer */
    var lista = ['datos', 'rescate', 'resc0', 'reparacion', 'copiasPlan', 'uiAbiertos', 'previas', 'apps', 'ajenas', 'otros'].map(function(k){ return cat[k]; });
    return { total: total, limite: LIMITE, pct: Math.min(100, Math.round(total / LIMITE * 1000) / 10), cats: lista,
      liberable: lista.filter(function(c){ return !c.prot; }).reduce(function(s, c){ return s + c.b; }, 0) };
  }

  /* ---------- v58 · ¿QUÉ OCUPA MÁS? (solo lectura: no escribe ni borra nada) ----------
     Cada clave con su peso, qué hay dentro de los planes (texto de tips, copias por semana, los planes más pesados) y si la copia de rescate repite los planes. */
  var NOMBRES = { 'coachjp_lib_v1': 'Alumnos y biblioteca de ejercicios', 'coachjp_plans_sports_v1': 'Planes (Sports & Bodybuilding)', 'coachjp_plans_crossfit_v1': 'Planes (CrossFit & Hyrox)',
    'coachjp_console_v2': 'Copia histórica (formato viejo, ya migrado)', 'coachjp_rescate_v1': 'Copia de rescate más reciente', 'coachjp_rescate_v0': 'Copia de rescate anterior',
    'coachjp_presets_v1': 'Presets del coach', 'coachjp_pr_hub_v1': 'Buzón de PRs y reportes', 'coachjp_audit_backup_v1': 'Copia para deshacer «Reparar plantillas»', 'coachjp_athlete_outbox_v1': 'Avisos pendientes de la app del alumno',
    'coachjp_audit_backup_v1_alumnos': 'Copia para deshacer «Alinear alumnos»', 'coachjp_bld_abiertos': 'Bloques abiertos en el Builder (solo pantalla)',
    'coachjp-food-db': 'Nutrición · base de alimentos', 'coachjp-hps-builder': 'Nutrición · planes', 'coachjp-cloud': 'Nutrición · nube', 'coachjp-athlete': 'Nutrición · perfil' };
  function nombreDe(k){
    if(NOMBRES[k]) return NOMBRES[k];
    if(RX_PREVIA.test(k)) return 'Vista previa de la app del alumno';
    if(RX_COPIA_PLAN.test(k)) return 'Copia de un plan anterior (script de carga)';
    var ap = appDe(k); if(ap) return ap.lb + ' · ' + (k.replace(ap.rx, '').replace(/^[-:]/, '') || 'datos');
    return k;
  }
  /* v72 · de quién es cada parte del cupo (solo lectura) */
  function porApp(claves){
    var r = { builder: 0, alumnos: 0, nutri: 0, canvas: 0, gea: 0, ajenas: 0 };
    claves.forEach(function(x){ var ap = appDe(x.k);
      if(ap) r[ap.id] += x.b; else if(RX_PREVIA.test(x.k)) r.alumnos += x.b; else if(esAjena(x.k)) r.ajenas += x.b; else r.builder += x.b; });
    return r;
  }
  var LB_APP = { builder: 'Builder (alumnos, planes, biblioteca y copias)', alumnos: 'Apps de alumnos abiertas en este navegador', nutri: 'Nutrición', canvas: 'Tactical Canvas', gea: 'GEA Content Canvas', ajenas: 'Otras páginas del mismo sitio' };
  function json(v){ try{ return JSON.parse(v); }catch(e){ return null; } }
  function desglose(){
    var todo = leerTodo(), total = 0, claves = todo.map(function(x){ var b = bytes(x.k, x.v); total += b; return { k: x.k, b: b, v: x.v }; }).sort(function(a, b){ return b.b - a.b; });
    var nombresAth = {}, lib = { ath: 0, ex: 0 };
    claves.forEach(function(x){ if(x.k !== 'coachjp_lib_v1') return; var o = json(x.v); if(!o) return;
      (o.athletes || []).forEach(function(a){ if(a && a.id) nombresAth[a.id] = ((a.nombre || '') + ' ' + (a.apellido || '')).trim(); });
      lib.ath = bytes('', JSON.stringify(o.athletes || [])); lib.ex = bytes('', JSON.stringify(o.exercises || [])); });
    var pl = { total: 0, tips: 0, tipsUnicos: 0, semanas: 0, n: 0, top: [], huerfanos: 0, huerfanosB: 0, conDic: false, dic: 0 }, vistos = {}, hayLib = claves.some(function(x){ return x.k === 'coachjp_lib_v1'; });
    claves.forEach(function(x){ if(!/^coachjp_plans_/.test(x.k)) return; var o = json(x.v); if(!o || !o.plans) return;
      if(o.tipsDic){ pl.conDic = true; pl.dic += bytes('', JSON.stringify(o.tipsDic)); if(typeof window.jpTipsExpandir === 'function') window.jpTipsExpandir(o, true); }      /* v74 · se mide con los tips completos */
      Object.keys(o.plans).forEach(function(id){
        var p = o.plans[id] || {}, b = bytes('', JSON.stringify(p)), t = 0, w = 0; pl.n++; pl.total += b;
        (p.dias || []).forEach(function(d){ (d.bloques || []).forEach(function(bl){ var tj = JSON.stringify(bl && bl.tips || ''), tb = bytes('', tj); t += tb; if(tj.length > 2 && !vistos[tj]){ vistos[tj] = 1; pl.tipsUnicos += tb; } }); if(Array.isArray(d.bloquesPorSemana)) w += bytes('', JSON.stringify(d.bloquesPorSemana)); });
        pl.tips += t; pl.semanas += w; pl.top.push({ id: id, nombre: nombresAth[id] || 'Alumno sin nombre', b: b });
        if(hayLib && !nombresAth[id]){ pl.huerfanos++; pl.huerfanosB += b; }      /* v69 · plan de un alumno que ya no está en la lista: solo se informa */
      }); });
    pl.top.sort(function(a, b){ return b.b - a.b; }); pl.top = pl.top.slice(0, 5);
    var resc = claves.filter(function(x){ return x.k === K_RESC1; })[0], rescPlanes = 0;
    if(resc){ var or = json(resc.v); if(or && or.plans) rescPlanes = bytes('', JSON.stringify(or.plans)); }
    var hist = claves.filter(function(x){ return x.k === 'coachjp_console_v2'; })[0];
    var apps = claves.filter(function(x){ return !!appDe(x.k); }).reduce(function(s, x){ return s + x.b; }, 0);
    return { total: total, porApp: porApp(claves), claves: claves.slice(0, 8).map(function(x){ return { k: x.k, nombre: nombreDe(x.k), b: x.b, pct: total ? Math.round(x.b / total * 100) : 0 }; }),
      planes: pl, lib: lib, rescatePlanes: rescPlanes, historica: hist ? hist.b : 0, otrasApps: apps };
  }
  /* las n claves más pesadas, con nombre legible (solo lectura) */
  function mayores(n){
    return leerTodo().map(function(x){ return { k: x.k, nombre: nombreDe(x.k), b: bytes(x.k, x.v) }; }).sort(function(a, b){ return b.b - a.b; }).slice(0, n || 4);
  }
  function desgloseHtml(){
    var d = desglose(), pct = function(b){ return d.total ? Math.round(b / d.total * 100) + ' %' : ''; }, h = '<div class="jpmem-des">';
    /* v72 · primero de quién es: el cupo es de la dirección y lo comparten todas las apps publicadas ahí */
    var pa = d.porApp, orden = Object.keys(pa).filter(function(k){ return pa[k] > 0; }).sort(function(a, b){ return pa[b] - pa[a]; });
    if(orden.length){
      var may = orden[0];
      h += '<h4>¿De quién es cada parte?</h4><p class="jpmem-diag" data-jpmem-mayor="' + may + '">Lo que más ocupa es <b>' + esc(LB_APP[may]) + '</b>: ' + kb(pa[may]) + ' (' + pct(pa[may]) + ' del total).' +
        (may !== 'builder' ? ' No es del Builder: comparte la misma dirección y el mismo cupo de ~5 MB.' : '') + '</p><div class="jpmem-top jpmem-apps">';
      orden.forEach(function(k){ var p = d.total ? Math.round(pa[k] / d.total * 100) : 0; h += '<div class="jpmem-k" data-jpmem-app="' + k + '"><span>' + esc(LB_APP[k]) + '</span><i style="width:' + Math.max(2, p) + '%"></i><b>' + kb(pa[k]) + '</b><small>' + p + ' %</small></div>'; });
      h += '</div>';
    }
    h += '<h4>¿Qué ocupa más?</h4><div class="jpmem-top">';
    d.claves.forEach(function(c){ h += '<div class="jpmem-k"><span>' + esc(c.nombre) + '</span><i style="width:' + Math.max(2, c.pct) + '%"></i><b>' + kb(c.b) + '</b><small>' + c.pct + ' %</small></div>'; });
    h += '</div>';
    if(d.planes.n){
      h += '<h4>Dentro de los planes (' + d.planes.n + ')</h4><ul class="jpmem-ul">' +
        '<li><b>' + kb(d.planes.tips) + '</b> son textos de tips de los bloques (' + (d.planes.total ? Math.round(d.planes.tips / d.planes.total * 100) : 0) + ' % de los planes): ' + (d.planes.conDic ? 'en disco cada tip repetido se guarda <b>una sola vez</b> (' + kb(d.planes.dic) + ').' : 'se copian enteros en cada plan.') +
          (!d.planes.conDic && d.planes.tips > d.planes.tipsUnicos ? ' Distintos hay <b>' + kb(d.planes.tipsUnicos) + '</b>: el resto (<b>' + kb(d.planes.tips - d.planes.tipsUnicos) + '</b>) son copias del mismo texto.' : '') + '</li>' +
        (d.planes.semanas ? '<li><b>' + kb(d.planes.semanas) + '</b> son las copias por semana (S1–S4) de los días que se editaron semana a semana.</li>' : '') +
        '<li>Los más pesados: ' + d.planes.top.map(function(t){ return esc(t.nombre) + ' (' + kb(t.b) + ')'; }).join(' · ') + '.</li></ul>';
    }
    var sug = [];
    [['canvas', 'Tactical Canvas guarda en esta memoria las miniaturas de su banco de fotos, la grilla del feed, los proyectos, los papers y la caché de IA'], ['gea', 'GEA Content Canvas guarda acá sus proyectos y plantillas'], ['ajenas', 'Otras páginas de esta dirección guardan datos propios']].forEach(function(x){
      if(pa[x[0]] > 150 * 1024) sug.push(x[1] + ': <b>' + kb(pa[x[0]]) + '</b> (' + pct(pa[x[0]]) + '). Se libera desde esa app (o pasando sus imágenes a IndexedDB, que no tiene el tope de 5 MB). Desde acá no se toca.');
    });
    if(pa.nutri > 300 * 1024) sug.push('La app de Nutrición publicada en la misma dirección ocupa <b>' + kb(pa.nutri) + '</b> (' + pct(pa.nutri) + ') del mismo cupo de ~5 MB. Se libera desde esa app (por ejemplo, su base de alimentos): acá no se toca.');
    if(d.planes.huerfanos) sug.push('Hay <b>' + d.planes.huerfanos + '</b> plan(es) guardado(s) de alumnos que ya no están en la lista (<b>' + kb(d.planes.huerfanosB) + '</b>). No se borran solos: pueden servir para recuperar a ese alumno.');
    if(d.rescatePlanes > 100 * 1024) sug.push('La copia de rescate repite los planes (<b>' + kb(d.rescatePlanes) + '</b>, ' + pct(d.rescatePlanes) + '). Pasar las copias de seguridad a la base del navegador (IndexedDB, sin el tope de 5 MB) liberaría ese espacio: necesita tu OK.');
    if(d.historica > 50 * 1024) sug.push('La copia histórica del formato viejo ocupa <b>' + kb(d.historica) + '</b> (' + pct(d.historica) + '). Ya está migrada a las claves de hoy, pero se conserva intacta por seguridad: liberarla necesita tu OK.');
    if(!d.planes.conDic && d.planes.tips - d.planes.tipsUnicos > 150 * 1024) sug.push('Guardar cada tip una sola vez (y que los planes lo referencien) liberaría unos <b>' + kb(d.planes.tips - d.planes.tipsUnicos) + '</b>, pero cambia el formato de los planes: necesita tu OK.');
    sug.push('Mientras tanto, lo de arriba marcado como liberable (copias auxiliares) se puede quitar sin tocar alumnos ni planes, y la nube tiene una copia de todo.');
    h += '<h4>Sugerencias (no se aplican solas)</h4><ul class="jpmem-ul">' + sug.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
    return h;
  }

  /* v72 · diagnóstico en texto para compartir: SOLO nombres de claves y tamaños (nunca el contenido, ni nombres de alumnos) */
  function diagnosticoTexto(){
    var a = analizar(), d = desglose(), L = [];
    L.push('Memoria local · ' + kb(a.total) + ' de ~5 MB (' + String(a.pct).replace('.', ',') + ' %)');
    L.push('Por app:'); Object.keys(d.porApp).filter(function(k){ return d.porApp[k] > 0; }).sort(function(x, y){ return d.porApp[y] - d.porApp[x]; })
      .forEach(function(k){ L.push('  ' + LB_APP[k] + ': ' + kb(d.porApp[k])); });
    L.push('Claves más pesadas:'); mayores(15).forEach(function(x){ L.push('  ' + x.k + ' · ' + kb(x.b)); });
    if(d.planes.n) L.push('Planes: ' + d.planes.n + ' · ' + kb(d.planes.total) + ' · tips ' + kb(d.planes.tips) + ' (distintos ' + kb(d.planes.tipsUnicos) + ') · copias por semana ' + kb(d.planes.semanas) + (d.planes.conDic ? ' · tips una vez en disco (tipsDic, ' + kb(d.planes.dic) + ')' : '') + (d.planes.huerfanos ? ' · sin alumno ' + d.planes.huerfanos : ''));
    L.push('Navegador: ' + (navigator.userAgent || '').replace(/\s+/g, ' ').slice(0, 120));
    return L.join('\n');
  }
  function copiarDiagnostico(){
    var t = diagnosticoTexto(), ok = function(){ try{ if(typeof window.toast === 'function') window.toast('Diagnóstico copiado: solo nombres de claves y tamaños'); }catch(e){} };
    try{ if(navigator.clipboard && navigator.clipboard.writeText){ navigator.clipboard.writeText(t).then(ok, function(){}); return t; } }catch(e){}
    try{ var ta = D.createElement('textarea'); ta.value = t; ta.style.cssText = 'position:fixed;left:-9999px'; D.body.appendChild(ta); ta.select(); D.execCommand('copy'); ta.remove(); ok(); }catch(e){}
    return t;
  }

  /* ---------- liberar SOLO lo auxiliar ---------- */
  var LIBERABLES = ['resc0', 'reparacion', 'copiasPlan', 'uiAbiertos', 'previas'];
  /* v73 · las claves que liberaría cada categoría (para el resguardo previo) */
  function clavesDe(id){
    return leerTodo().filter(function(x){
      if(id === 'resc0') return x.k === K_RESC0;
      if(id === 'reparacion') return x.k === K_AUD || x.k === K_AUD_AL;
      if(id === 'copiasPlan') return RX_COPIA_PLAN.test(x.k);
      if(id === 'uiAbiertos') return x.k === K_ABIERTOS;
      if(id === 'previas') return RX_PREVIA.test(x.k) && PROTEGIDAS.indexOf(x.k) < 0;
      return false;
    });
  }
  /* v73 · resguardo ANTES de liberar: un archivo con el valor exacto de cada clave que se va a tocar (se restaura volviendo a escribir cada clave) */
  function resguardo(ids){
    ids = (ids || []).filter(function(id){ return LIBERABLES.indexOf(id) >= 0; });
    var claves = {}, f = new Date().toISOString().slice(0, 16).replace(/[:T]/g, '-');
    ids.forEach(function(id){ clavesDe(id).forEach(function(x){ claves[x.k] = x.v; }); });
    var n = Object.keys(claves).length;
    return { nombre: 'coach_jp_memoria_liberada_' + f + '.json', n: n,
      texto: JSON.stringify({ _meta: { app: 'coach_jp_memoria_liberada', version: 1, fecha: new Date().toISOString(), categorias: ids, claves: n,
        restaurar: 'Cada entrada de «claves» es localStorage[clave] = valor tal cual estaba' }, claves: claves }, null, 1) };
  }
  function liberar(ids){
    ids = (ids || []).filter(function(id){ return LIBERABLES.indexOf(id) >= 0; });
    var antes = analizar().total, quitadas = [];
    ids.forEach(function(id){
      try{
        if(id === 'resc0'){ var v = localStorage.getItem(K_RESC0), sp = v && sinPlanes(v); if(sp){ localStorage.setItem(K_RESC0, sp); quitadas.push(K_RESC0 + ' (planes)'); } }
        if(id === 'reparacion'){ [K_AUD, K_AUD_AL].forEach(function(k){ if(localStorage.getItem(k) != null){ localStorage.removeItem(k); quitadas.push(k); } }); }
        if(id === 'copiasPlan' || id === 'uiAbiertos' || id === 'previas'){ clavesDe(id).forEach(function(x){ localStorage.removeItem(x.k); quitadas.push(x.k); }); }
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
        '<span class="jpmem-t"><b>' + esc(c.lb) + '</b><small>' + esc(c.d) + (c.id === 'reparacion' && c.n ? ' Tienen ' + c.dias + ' día(s).' : '') + (c.id === 'copiasPlan' && c.n ? ' ' + c.n + ' copia(s)' + (c.fechas.length ? ' del ' + c.fechas.join(', ') : '') + '.' : '') + (c.id === 'previas' && c.quienes.length ? ' Incluye: ' + c.quienes.join(', ') + '.' : '') + '</small></span><em>' + (c.b ? kb(c.b) : '—') + '</em></label>';
    });
    h += '</div>' + desgloseHtml() + '<div class="jpmem-pie"><button type="button" class="jpmem-cp" data-jpmem="copiar" title="Copia solo nombres de claves y tamaños, para revisarlos juntos">Copiar diagnóstico</button><button type="button" class="jpmem-cp" data-jpmem="backup" title="Descarga todos tus alumnos y planes en un archivo">Descargar backup completo</button><button type="button" class="jpmem-ok" data-jpmem="liberar">Liberar lo marcado</button></div>' +
      '<p class="jpmem-nota">Antes de liberar se descarga un archivo con lo que se quita, para poder volver atrás.</p></div>';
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
      if(e.target.closest && e.target.closest('[data-jpmem="copiar"]')){ copiarDiagnostico(); return; }
      if(e.target.closest && e.target.closest('[data-jpmem="backup"]')){ try{ if(typeof window.exportarBackup === 'function') window.exportarBackup(); }catch(eB){ console.warn('[Memoria] backup', eB); } return; }
      if(e.target.closest && e.target.closest('[data-jpmem="liberar"]')){
        var ids = marcados(ov); if(!ids.length) return;
        /* v73 · primero el archivo con lo que se va a quitar; si no se puede descargar, no se libera nada */
        var rg = resguardo(ids);
        if(rg.n){
          try{ if(typeof window.download !== 'function') throw new Error('sin descarga'); window.download(rg.nombre, rg.texto, 'application/json'); }
          catch(eD){ try{ if(typeof window.toast === 'function') window.toast('No se pudo descargar la copia de lo que se iba a liberar: no se quitó nada', 'err'); }catch(e4){} return; }
        }
        var r = liberar(ids);
        try{ if(typeof window.toast === 'function') window.toast('Memoria liberada: ' + kb(r.liberado) + (rg.n ? ' · copia en ' + rg.nombre : '') + ' · tus alumnos y planes no se tocaron'); }catch(e2){}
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
  window.JPMem = { desglose: desglose, mayores: mayores, analizar: analizar, liberar: liberar, abrir: abrir, cerrar: cerrar, porApp: function(){ return desglose().porApp; }, resguardo: resguardo, diagnosticoTexto: diagnosticoTexto, copiarDiagnostico: copiarDiagnostico };
})();

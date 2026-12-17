/* =========================================================
   v81 · ENVÍO AL ALUMNO POR WHATSAPP (Exportar, paso 4) — el PDF de la planificación + un mensaje aparte con los videos
   WhatsApp puede separar el archivo del texto y en un PDF no conviene depender de links: por eso van por separado.
     1 · PDF: se descarga (o se comparte directo donde el dispositivo lo permite)
     2 · mensaje: aviso breve del PDF adjunto + los links de los videos en el orden de la sesión, por día, bloque y ejercicio
   Los videos son los mismos que ve la app del alumno (mismo resolver), leídos sobre una COPIA del bloque: el resolver reacomoda
   vínculos y acá no se cambia nada. Solo lee el plan; no guarda nada ni usa claves nuevas.
   API: window.JPENV = { videos(plan, opts), mensaje(plan, atleta, opts), abrir(), cerrar() }   opts: { semanas: [0-3…], dia }
========================================================= */
(function(){
  'use strict';
  if(window.JPENV) return;
  var D = document, LARGO_URL = 6000;      /* por encima de esto el link de WhatsApp se corta: se abre con el aviso y la lista queda copiada */
  function S_(){ try{ return window.eval('S'); }catch(e){ return null; } }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function aviso(t, k){ try{ if(typeof window.toast === 'function') window.toast(t, k); }catch(e){} }
  function nrm(t){ return String(t || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/^[a-z]\d{1,2}\s*[.)\-:]\s*/, '').replace(/\([^)]*\)/g, ' ').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function linkDe(ex){
    if(!ex) return '';
    var id = ex.videoId || (typeof window.ytId === 'function' ? window.ytId(ex.video) : '');
    if(/^[\w-]{11}$/.test(id || '')) return 'https://youtu.be/' + id;
    return /^https?:\/\/\S+$/i.test(ex.video || '') ? String(ex.video).trim() : '';
  }
  function nombreDe(t){ return String(t || '').replace(/^\s*[-–—•*]\s*/, '').replace(/^[A-Za-z]\d{1,2}\s*[.)\-:]\s*/, '').replace(/\s*\(([^()\d]*)\)\s*$/, '').replace(/\s*[:–—-]\s*$/, '').trim(); }
  /* videos de un bloque en una semana: [{ nombre, link }] en el orden del texto */
  function videosBloque(b0, wk, p){
    var b; try{ b = JSON.parse(JSON.stringify(b0)); }catch(e){ return []; }
    var out = [], cf = window.JPPDF.esCF(b, p), sumar = function(n, ex){ var l = linkDe(ex); if(l) out.push({ nombre: nombreDe(n) || (ex && ex.es) || 'Video', es: (ex && ex.es) || '', link: l }); };
    var porId = function(id){ var ex = window.getEx(id); if(ex) sumar(ex.es, ex); };
    try{
      if(b.tipo === 'list' && b.sportsPizarra && !cf) (window.resolverVideosBloqueSports(b, wk) || []).forEach(function(d){ sumar(d.nombre, d.ex); });
      else if(b.tipo === 'list'){
        window.JPPDF.lineasDe(b, wk).forEach(function(l){ var r = window.resolveExacto(l, b.videoOverrides, !cf, b.videosDismissed); if(r && r.ex) sumar(r.name, r.ex); });
        (b.videosManual || []).forEach(function(v){ var ex = window.getEx(v.exId); sumar(v.nombre, ex || { es: v.nombre, videoId: v.ytid }); });
      }
      else if(b.tipo === 'superset') (b.ejercicios || []).forEach(function(e){ porId(e.exId); });
      else if(b.tipo === 'finisher') (b.fin || []).forEach(function(e){ porId(e.exId); });
      else if(b.exId) porId(b.exId);
    }catch(e){ console.warn('videos del bloque', e); }
    return out;
  }
  function semanas(opts){ return (opts && opts.semanas && opts.semanas.length) ? opts.semanas : [0]; }
  /* [{ corto, titulo, bloques: [{ n, titulo, videos: [{ tag, nombre, link }] }] }] — solo días y bloques con videos */
  function videos(p, opts){
    opts = opts || {};
    var solo = (opts.dia == null || opts.dia < 0) ? -1 : parseInt(opts.dia, 10), sems = semanas(opts), dias = [];
    ((p && p.dias) || []).forEach(function(d, di){
      if(solo >= 0 && di !== solo) return;
      var bloques = [];
      sems.forEach(function(wk){
        var n = 0;
        window.JPPDF.bloquesDe(d, wk, p).forEach(function(b){
          var x = window.JPPDF.datos({ meso: p.meso, meta: p.meta, dias: [{ bloques: [b] }] }, null, { semanas: [wk] }).semanas[0].dias[0]; if(!x) return;      /* el mismo número de bloque que el PDF */
          n++;
          var bl = bloques.filter(function(q){ return q.n === n; })[0];
          if(!bl){ bl = { n: n, titulo: x.bloques[0].titulo || 'Bloque ' + n, videos: [] }; bloques.push(bl); }
          var tags = {}; x.bloques[0].filas.forEach(function(f){ if(f && f.tag) tags[nrm(f.ej)] = f.tag; });
          videosBloque(b, wk, p).forEach(function(v){
            if(bl.videos.some(function(q){ return q.link === v.link; })) return;      /* el mismo clip una sola vez por bloque */
            bl.videos.push({ tag: tags[nrm(v.nombre)] || '', nombre: v.nombre, link: v.link });
          });
        });
      });
      bloques = bloques.filter(function(q){ return q.videos.length; }).sort(function(a, b){ return a.n - b.n; });
      if(bloques.length) dias.push({ corto: d.short || ('DÍA ' + (di + 1)), titulo: String(d.title || d.label || '').trim(), bloques: bloques });
    });
    return dias;
  }
  function contar(v){ return v.reduce(function(s, d){ return s + d.bloques.reduce(function(t, b){ return t + b.videos.length; }, 0); }, 0); }
  function partes(p, ath, opts){
    var sems = semanas(opts), w = (p && p.meso && p.meso[sems[0]]) || {}, v = videos(p, opts), nom = String((ath && ath.nombre) || '').trim(), firma = '';
    try{ firma = (window.firmaCoach(p && p.meta) || {}).nombre || ''; }catch(e){}
    var cual = sems.length > 1 ? 'las ' + sems.length + ' semanas del mesociclo' : 'la semana ' + (sems[0] + 1) + (w.phase ? ' (' + String(w.phase).trim() + ')' : '');
    var hola = (nom ? '*' + nom + '*, te' : 'Te') + ' paso en PDF tu planificación de ' + cual + '. Va adjunta en este chat: guardala en el celular para tenerla a mano en el gimnasio.';
    var L = [];
    v.forEach(function(d){
      if(L.length) L.push('');
      L.push('*' + d.corto.toUpperCase() + (d.titulo ? ' · ' + d.titulo.toUpperCase() : '') + '*');
      d.bloques.forEach(function(b){
        L.push(''); L.push('_' + b.n + '. ' + b.titulo + '_');
        b.videos.forEach(function(x){ L.push((x.tag ? x.tag + '. ' : '• ') + x.nombre); L.push(x.link); });
      });
    });
    return { hola: hola, lista: L.length ? '*VIDEOS DE ' + (v.length === 1 ? 'LA SESIÓN' : 'LAS SESIONES') + '*\nEn el orden en que los vas a hacer:\n\n' + L.join('\n') : '', cierre: 'Cualquier duda, escribime.' + (firma ? '\n' + firma : ''), videos: contar(v), dias: v.length };
  }
  function mensaje(p, ath, opts){ var x = partes(p, ath, opts); return [x.hola, x.lista, x.cierre].filter(Boolean).join('\n\n'); }

  /* ---------- panel ---------- */
  var st = { semana: 0, dia: -1, ath: '' };
  function activo(){
    var S = S_(); if(!S) return null;
    var ath = (S.athletes || []).filter(function(a){ return a && a.id === S.activeId; })[0], p = null;
    try{ p = ath ? window.plan(ath.id) : null; }catch(e){}
    return ath && p ? { ath: ath, plan: p } : null;
  }
  function opciones(){ return { semanas: st.semana < 0 ? [0, 1, 2, 3] : [st.semana], dia: st.dia }; }
  function panel(){ return D.getElementById('jpEnvOv'); }
  function pintar(){
    var ov = panel(), a = activo(); if(!ov || !a) return;
    var x = partes(a.plan, a.ath, opciones());
    ov.querySelector('.jpfs-sel').innerHTML =
      '<label>Semana<select data-jpenv="semana">' + [0, 1, 2, 3].map(function(k){ var w = (a.plan.meso || [])[k] || {}; return '<option value="' + k + '"' + (st.semana === k ? ' selected' : '') + '>S' + (k + 1) + (w.phase ? ' · ' + esc(w.phase) : '') + '</option>'; }).join('') +
        '<option value="-1"' + (st.semana < 0 ? ' selected' : '') + '>Las 4 semanas</option></select></label>' +
      '<label>Días<select data-jpenv="dia"><option value="-1"' + (st.dia < 0 ? ' selected' : '') + '>Todos los días</option>' +
        (a.plan.dias || []).map(function(d, i){ return '<option value="' + i + '"' + (st.dia === i ? ' selected' : '') + '>' + esc((d.short || ('DÍA ' + (i + 1))) + (d.label || d.title ? ' · ' + (d.label || d.title) : '')) + '</option>'; }).join('') + '</select></label>';
    ov.querySelector('.jpfs-tt b').textContent = ((a.ath.nombre || '') + ' ' + (a.ath.apellido || '')).trim();
    ov.querySelector('.jpenv-n').textContent = x.videos ? x.videos + (x.videos === 1 ? ' video' : ' videos') + ' en ' + x.dias + (x.dias === 1 ? ' día' : ' días') : 'Sin videos cargados: el mensaje lleva solo el aviso del PDF';
    ov.querySelector('.jpenv-tx').value = [x.hola, x.lista, x.cierre].filter(Boolean).join('\n\n');
  }
  function abrir(){
    var a = activo(); if(!a){ aviso('Elegí un alumno/a con plan para preparar el envío', 'err'); return null; }
    if(st.ath !== a.ath.id){ st.ath = a.ath.id; st.dia = -1; st.semana = Math.max(0, Math.min(3, (parseInt((a.plan.agenda || {}).semana, 10) || 1) - 1)); }
    var ov = panel();
    if(!ov){
      ov = D.createElement('div'); ov.id = 'jpEnvOv'; ov.className = 'jpfs jpenv'; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-label', 'Enviar la planificación por WhatsApp');
      ov.innerHTML = '<div class="jpfs-bg" data-jpenv="cerrar"></div><div class="jpfs-p">' +
        '<div class="jpfs-h"><div class="jpfs-tt"><small>Enviar por WhatsApp · PDF y videos</small><b></b></div><button type="button" class="jpfs-x" data-jpenv="cerrar" aria-label="Cerrar">&times;</button></div>' +
        '<div class="jpfs-sel"></div>' +
        '<div class="jpenv-paso"><b>1</b><span><strong>PDF de la planificación</strong>Bloques, ejercicios, series, reps, cargas, descansos y notas</span></div>' +
        '<div class="jpfs-acc jpenv-acc"><button type="button" class="jpfs-pdf" data-jpenv="pdf">Descargar PDF</button><button type="button" data-jpenv="compartir" hidden>Compartir PDF</button></div>' +
        '<div class="jpenv-paso"><b>2</b><span><strong>Mensaje con los videos</strong><em class="jpenv-n"></em></span></div>' +
        '<div class="jpfs-acc jpenv-acc"><button type="button" data-jpenv="copiar">Copiar mensaje</button><button type="button" data-jpenv="wa">Abrir WhatsApp</button></div>' +
        '<label class="jpfs-vl" for="jpEnvTx">Mensaje (lo podés editar antes de mandarlo)</label><textarea id="jpEnvTx" class="jpfs-pre jpenv-tx" spellcheck="false"></textarea></div>';
      D.body.appendChild(ov);
      try{ ov.querySelector('[data-jpenv="compartir"]').hidden = !(navigator.canShare && navigator.canShare({ files: [new File([new Uint8Array(1)], 'a.pdf', { type: 'application/pdf' })] })); }catch(e){}
    }
    pintar(); ov.classList.add('on');
    return ov;
  }
  function cerrar(){ var ov = panel(); if(ov) ov.classList.remove('on'); }
  function hacerPDF(){
    var a = activo(); if(!a) return null;
    try{ return window.JPPDF.generar(a.plan, a.ath, opciones()); }catch(e){ console.error('PDF', e); aviso('No se pudo armar el PDF: ' + (e && e.message || e), 'err'); return null; }
  }
  function bajar(r){
    var u = URL.createObjectURL(new Blob([r.bytes], { type: 'application/pdf' })), l = D.createElement('a');
    l.href = u; l.download = r.nombre; D.body.appendChild(l); l.click(); l.remove(); setTimeout(function(){ URL.revokeObjectURL(u); }, 30000);
    aviso('PDF descargado (' + r.paginas + (r.paginas === 1 ? ' hoja' : ' hojas') + '): adjuntalo en el chat y mandá el mensaje aparte');
  }
  function copiarT(t){
    try{ if(typeof window.copiarTexto === 'function') return Promise.resolve(window.copiarTexto(t)); }catch(e){}
    try{ return navigator.clipboard.writeText(t).then(function(){ return true; }, function(){ return false; }); }catch(e2){ return Promise.resolve(false); }
  }
  function texto(){ var ov = panel(); return ov ? ov.querySelector('.jpenv-tx').value.trim() : ''; }
  function compartir(){
    var r = hacerPDF(); if(!r) return;
    var f = new File([r.bytes], r.nombre, { type: 'application/pdf' });
    copiarT(texto());      /* el mensaje queda listo para pegar apenas sale el archivo */
    navigator.share({ files: [f], title: r.nombre.replace(/\.pdf$/, '') }).then(function(){ aviso('PDF compartido. El mensaje con los videos ya está copiado: pegalo en el mismo chat'); },
      function(e){ if(e && e.name === 'AbortError') return; bajar(r); });
  }
  /* el mensaje entra en el link de WhatsApp o, si es largo, se abre el chat con el aviso y la lista de videos queda copiada para pegar después */
  function rutaWA(t){
    var base = 'https://wa.me/?text='; if((base + encodeURIComponent(t)).length <= LARGO_URL) return { url: base + encodeURIComponent(t), copiar: '' };
    var i = t.indexOf('*VIDEOS DE'); if(i < 1) return { url: base + encodeURIComponent('Te paso tu planificación en PDF.'), copiar: t };
    return { url: base + encodeURIComponent(t.slice(0, i).trim() + '\n\nEn el próximo mensaje te paso los videos de cada ejercicio.'), copiar: t.slice(i).trim() };
  }
  function wa(){
    var r = rutaWA(texto());
    if(r.copiar) copiarT(r.copiar).then(function(ok){ aviso(ok ? 'El mensaje es largo: WhatsApp se abre con el aviso y la lista de videos ya está copiada, pegala a continuación' : 'El mensaje es largo: copialo desde la vista previa y pegalo en el chat', ok ? '' : 'warn'); });
    window.open(r.url, '_blank', 'noopener');
  }
  D.addEventListener('click', function(e){
    var t = e.target && e.target.closest ? e.target : null; if(!t) return;
    if(t.closest('#btnEnvioWa')){ abrir(); return; }
    var b = t.closest('#jpEnvOv [data-jpenv]'); if(!b || b.tagName === 'SELECT') return;
    var k = b.getAttribute('data-jpenv');
    if(k === 'cerrar') cerrar();
    else if(k === 'pdf'){ var r = hacerPDF(); if(r) bajar(r); }
    else if(k === 'compartir') compartir();
    else if(k === 'copiar') copiarT(texto()).then(function(ok){ aviso(ok ? 'Mensaje copiado: pegalo en el chat después del PDF' : 'No se pudo copiar: seleccioná el texto y copialo a mano', ok ? '' : 'err'); });
    else if(k === 'wa') wa();
  });
  D.addEventListener('change', function(e){
    var s = e.target && e.target.closest && e.target.closest('#jpEnvOv select[data-jpenv]'); if(!s) return;
    st[s.getAttribute('data-jpenv')] = parseInt(s.value, 10); pintar();
  });
  D.addEventListener('keydown', function(e){ var ov = panel(); if(e.key === 'Escape' && ov && ov.classList.contains('on')) cerrar(); });
  /* acceso desde Exportar, paso «Entrega al alumno»: primero, porque es el envío completo */
  function montar(){
    var bt = D.querySelector('#expEntrega .exp-entrega-bt'); if(!bt || D.getElementById('btnEnvioWa')) return;
    var b = D.createElement('button'); b.type = 'button'; b.className = 'btn exp-envio'; b.id = 'btnEnvioWa'; b.textContent = 'Enviar PDF y videos por WhatsApp';
    bt.insertBefore(b, bt.firstChild);
  }
  if(D.readyState === 'loading') D.addEventListener('DOMContentLoaded', montar); else montar();
  if(window.JPP && typeof window.JPP.sumarComandos === 'function') window.JPP.sumarComandos(function(){ return [{ g: 'Acción', t: 'Enviar PDF y videos por WhatsApp', run: abrir }]; });
  window.JPENV = { videos: videos, mensaje: mensaje, partes: partes, rutaWA: rutaWA, abrir: abrir, cerrar: cerrar };
})();

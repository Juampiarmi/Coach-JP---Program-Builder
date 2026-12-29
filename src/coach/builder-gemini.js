/* =========================================================
   v77 · IDA Y VUELTA CON GEMINI (sin IA interna y sin claves: todo pasa por el portapapeles del coach)
     1 · «Copiar para Gemini»: el bloque (o el día entero) con una consigna que pide la respuesta en un formato fijo. Nunca lleva el nombre del alumno
     2 · «Pegar respuesta»: la respuesta se separa sola en Objetivo y Tips (o Pacing / Escalado en CrossFit) y cada parte va a su campo.
         Pegar (Ctrl+V) una respuesta completa en Objetivo, en Tips o en la pizarra hace lo mismo; un texto común se pega como siempre
     3 · respuesta con [BLOQUE 1], [BLOQUE 2]…: se reparte en todos los bloques del día, con una vista previa antes de escribir
     4 · Ctrl+Enter salta al campo siguiente (pizarra → objetivo → tips → bloque siguiente) y Ctrl+Shift+Enter vuelve
   No crea claves ni cambia el formato del plan: escribe en los mismos campos de siempre (b.objective / b.tips / b.cfCierre).
   API para los tests: window.JPG.
========================================================= */
(function(){
  'use strict';
  if(window.JPG) return;
  var D = document;
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function aviso(t, k){ try{ window.toast(t, k); }catch(e){} }
  function dia(){ try{ return window.curDay(); }catch(e){ return null; } }
  function deshacible(t){ try{ if(window.CoachUndo && typeof window.CoachUndo.vigilar === 'function') window.CoachUndo.vigilar(t); }catch(e){} }
  function esCF(){ try{ return !!window.esPlanCFActivo(window.plan(window.eval('S').activeId)); }catch(e){ return false; } }
  function editable(b){ return !!(b && b.tipo === 'list' && (b.sportsPizarra || esCF())); }

  /* ---------- 1 · lectura tolerante de la respuesta ---------- */
  var RX_EMO = /^(?:\p{Extended_Pictographic}|️|‍|\s)+/u;
  /* una línea sin markdown: «### **Objetivo:**», «* **SET-UP:** pies…», «> 1. texto» */
  function limpia(l){
    var t = String(l == null ? '' : l).replace(/[​-‏﻿]/g, '').trim();
    if(/^```/.test(t) || /^[-=_*~]{3,}$/.test(t)) return '';
    t = t.replace(/^>+\s*/, '').replace(/^#{1,6}\s+/, '').replace(/^(?:[*•▪·–—-]|\d{1,2}[.)])\s+/, '');
    t = t.replace(/\*\*|__|`/g, '').replace(/^\*([^*]+)\*/, '$1');
    return t.replace(RX_EMO, '').trim();
  }
  var RX_BLOQUE = /^\[?\s*bloque\s*(?:n[°º.]*\s*)?(\d{1,2})\s*(?:\]\s*[:·.–—-]?|[:·.–—-]|$)\s*(.*)$/i;
  var RX_OBJ = /^\[?\s*objetivos?(?:\s+(?:fisiol[oó]gicos?|del?|el|este|bloque|est[ií]mulo|principal|y|foco))*\s*(?:\]\s*:?|[:–—]|\s-\s|$)\s*(.*)$/i;
  var RX_TIPS = /^\[?\s*(?:coaching(?:\s+(?:tips?|cues?|notes?))?|tips?|cues?|pautas(?:\s+t[eé]cnicas)?|notas\s+t[eé]cnicas|puntos\s+clave|claves\s+t[eé]cnicas|consejos|estrategia\s+biomec[aá]nica)(?:\s*(?:&|\/|\by\b|\bde\b|\bdel\b|\+)\s*[^:\]]{0,48})?\s*(?:\]\s*:?|[:–—]|$)\s*(.*)$/i;
  var RX_PAC = /^\[?\s*(?:pacing(?:\s+sugerido)?|estrategia\s+de\s+(?:pacing|ritmo))\s*(?:\]\s*:?|[:–—]|$)\s*(.*)$/i;
  var RX_ESC = /^\[?\s*(?:escalado(?:\s*(?:\/|y)\s*(?:rx\s+alternativo|adaptaciones))?|rx\s+alternativo|scaling)\s*(?:\]\s*:?|[:–—]|$)\s*(.*)$/i;
  var RX_EJER = /^\[?\s*(?:ejercicios?|prescripci[oó]n|rutina|entrenamiento)\s*(?:\]\s*:?|:)\s*(.*)$/i;
  var RX_CIERRE = /^(?:¿|si\s+(?:quer[eé]s|quieres|necesit[aá]s)\b|espero\s+que\b|avisame\b|av[ií]same\b|quedo\s+a\b|decime\b|puedo\s+(?:ajustar|armar)\b|te\s+gustar[ií]a\b)/i;
  var RX_ROTULADA = /^(?:[A-F]\d{1,2}\s*·\s*)?[A-ZÁÉÍÓÚÑ0-9][A-ZÁÉÍÓÚÑ0-9 &\/().-]{1,60}:\s*/;
  var RX_PREFIJO = /^([A-Fa-f]\d{1,2})\s*[·.:)–—-]\s*/;
  function rotular(l){ try{ return typeof window.jpRotularTip === 'function' ? window.jpRotularTip(l) : l; }catch(e){ return l; } }
  function nuevo(n, titulo){ return { n: n || 0, titulo: titulo || '', items: [], objetivo: [], tips: [], pacing: [], escalado: [], con: false }; }

  function leer(texto){
    var bloques = [], cur = nuevo(0, ''), campo = 'items', est = '', pend = false;
    var cerrar = function(){ if(cur.con || cur.n) bloques.push(cur); };
    String(texto == null ? '' : texto).split(/\r?\n/).forEach(function(raw){
      var l = limpia(raw), m;
      if(!l){ if(campo === 'items' && cur.items.length) cur.items.push(''); return; }
      if((m = RX_BLOQUE.exec(l))){ cerrar(); cur = nuevo(parseInt(m[1], 10), m[2].trim()); campo = 'items'; est = ''; pend = false; return; }
      if((m = RX_OBJ.exec(l)) && campo !== 'tips'){ campo = 'objetivo'; cur.con = true; if(m[1]) cur.objetivo.push(m[1]); return; }
      if((m = RX_PAC.exec(l))){ campo = 'pacing'; cur.con = true; if(m[1]) cur.pacing.push(m[1]); return; }
      if((m = RX_ESC.exec(l))){ campo = 'escalado'; cur.con = true; if(m[1]) cur.escalado.push(m[1]); return; }
      if((m = RX_TIPS.exec(l)) && !(campo === 'tips' && /^[^:]+:\s*\S/.test(l))){ campo = 'tips'; cur.con = true; est = ''; pend = false; if(m[1]) cur.tips.push(rotular(m[1])); return; }
      if(campo === 'items'){ if((m = RX_EJER.exec(l))){ if(m[1]) cur.items.push(m[1]); return; } cur.items.push(l); return; }
      if(RX_CIERRE.test(l)) return;
      var r = rotular(l);
      /* un rótulo de tip («SET-UP: …») después del objetivo abre los tips aunque falte el encabezado */
      if(campo === 'objetivo'){ if(RX_ROTULADA.test(r)){ campo = 'tips'; } else { cur.objetivo.push(l); return; } }
      if(campo === 'pacing' || campo === 'escalado'){ if(RX_ROTULADA.test(r)) campo = 'tips'; else { cur[campo].push(l); return; } }
      /* «A1. Press inclinado» solo en su renglón: los tips que siguen son de esa estación */
      var mE = RX_PREFIJO.exec(l);
      if(mE && !RX_ROTULADA.test(r) && l.length < 70 && !/[.!]$/.test(l) && !/:\s*\S/.test(l.slice(mE[0].length))){ est = mE[1].toUpperCase(); pend = false; return; }
      if(/^[^:]{2,60}:$/.test(r)){ cur.tips.push((est && !RX_PREFIJO.test(r) ? est + ' · ' : '') + r); pend = true; return; }
      if(pend){ cur.tips[cur.tips.length - 1] += ' ' + l; pend = false; return; }
      cur.tips.push((est && RX_ROTULADA.test(r) && !RX_PREFIJO.test(r) ? est + ' · ' : '') + r);
    });
    cerrar();
    bloques = bloques.map(function(b){
      while(b.items.length && !b.items[b.items.length - 1]) b.items.pop();
      return { n: b.n, titulo: b.titulo, items: b.items, objetivo: b.objetivo.join(' ').trim(), tips: b.tips.filter(Boolean).join('\n'), pacing: b.pacing.join(' ').trim(), escalado: b.escalado.join(' ').trim() };
    }).filter(function(b){ return b.objetivo || b.tips || b.pacing || b.escalado; });
    return bloques.length ? bloques : null;
  }

  /* ---------- 2 · consigna ---------- */
  function lineasDe(b){ try{ return (window.jpItemsVista ? window.jpItemsVista(b) : b.items) || []; }catch(e){ return (b && b.items) || []; } }
  function contexto(){
    var c = {}, ath = null; try{ c = window.contextoAtletaDiaIA(); ath = window.eval('active')(); }catch(e){}
    var L = [];      /* sin nombre, sede ni notas: solo lo que cambia la consigna */
    if(c.nivel) L.push('nivel ' + c.nivel);
    if(ath && ath.genero) L.push(/^f/i.test(ath.genero) ? 'mujer' : 'hombre');
    if(ath && ath.foco) L.push('objetivo: ' + ath.foco);
    if(c.focoDia) L.push('día: ' + c.focoDia);
    if(c.lesiones) L.push('cuidar: ' + c.lesiones);
    return L.join(' · ');
  }
  function consigna(lista){
    var cf = esCF(), varios = lista.length > 1;
    var P = ['Sos coach de ' + (cf ? 'CrossFit e Hyrox' : 'fuerza e hipertrofia') + '. Escribí el objetivo y los coaching tips ' + (varios ? 'de cada bloque' : 'de este bloque') + ', en español rioplatense, frases cortas y concretas, sin repetir series, repeticiones ni descansos.'];
    var ctx = contexto(); if(ctx) P.push('Contexto: ' + ctx + '.');
    P.push('');
    lista.forEach(function(x){
      P.push('[BLOQUE ' + x.n + '] ' + String(x.b.titulo || '').trim());
      lineasDe(x.b).forEach(function(l){ if(String(l || '').trim()) P.push(l); });
      P.push('');
    });
    P.push('Respondé SOLO con este formato, en texto plano, sin introducción, sin cierre, sin emojis y sin asteriscos' + (varios ? ', un [BLOQUE N] por cada bloque y con el mismo número' : '') + ':');
    P.push('[BLOQUE ' + (varios ? 'N' : lista[0].n) + ']');
    P.push('OBJETIVO: una sola oración, hasta 20 palabras.');
    P.push('TIPS:');
    P.push('SET-UP: …'); P.push('EJECUCIÓN: …'); P.push('CUIDADO: …');
    if(cf){ P.push('PACING: …'); P.push('ESCALADO: …'); } else P.push('PROGRESIÓN: …');
    P.push('Un tip por renglón, siempre con su rótulo en mayúsculas: una sola oración de hasta 16 palabras, con una única indicación.' + (cf ? '' : ' En un biset o triset poné la estación adelante: «A1 · SET-UP: …».'));
    return P.join('\n');
  }
  function bloquesDia(){ var d = dia(); return ((d && d.bloques) || []).map(function(b, i){ return { b: b, n: i + 1 }; }).filter(function(x){ return editable(x.b); }); }
  function conTexto(x){ return lineasDe(x.b).some(function(l){ return String(l || '').trim(); }); }
  function copiar(t, ok){
    var fin = function(v){ aviso(v === false ? 'No se pudo copiar: probá de nuevo con la ventana activa' : ok, v === false ? 'warn' : undefined); };
    try{ if(typeof window.copiarTexto === 'function'){ Promise.resolve(window.copiarTexto(t)).then(fin, function(){ fin(false); }); return; } }catch(e){}
    try{ navigator.clipboard.writeText(t).then(function(){ fin(true); }, function(){ fin(false); }); }catch(e){ fin(false); }
  }
  function copiarBloque(id){
    var x = bloquesDia().filter(function(k){ return k.b.id === id; })[0];
    if(!x || !conTexto(x)){ aviso('Escribí primero los ejercicios del bloque', 'warn'); return ''; }
    var t = consigna([x]); copiar(t, 'Bloque copiado: pegalo en Gemini y volvé con «Pegar respuesta»'); return t;
  }
  function copiarDia(){
    var l = bloquesDia().filter(conTexto); if(!l.length){ aviso('El día todavía no tiene bloques con ejercicios', 'warn'); return ''; }
    var t = consigna(l); copiar(t, 'Día copiado (' + l.length + (l.length === 1 ? ' bloque' : ' bloques') + '): pegalo en Gemini y volvé con «Pegar respuesta»'); return t;
  }

  /* ---------- 3 · escribir en los campos ---------- */
  function escribirCampo(b, f, v){
    var ta = D.querySelector('#dayPanel [data-bf="' + f + '"][data-b="' + b.id + '"]');
    try{ window.setBlockField(b, f, v); }catch(e){ b[f] = v; }
    if(ta){ ta.value = v; ta.dispatchEvent(new Event('input', { bubbles: true })); }
  }
  /* escribe solo las partes que trae la respuesta: lo que no viene queda como estaba */
  function aplicar(b, r){
    if(!editable(b) || !r) return 0;
    var n = 0;
    if(esCF()){
      ['objetivo', 'tips', 'pacing', 'escalado'].forEach(function(k){ if(r[k]){ escribirCampo(b, 'cfCierre.' + k, r[k]); n++; } });
    } else {
      var tips = [r.tips, r.pacing ? 'PACING: ' + r.pacing : '', r.escalado ? 'ESCALADO: ' + r.escalado : ''].filter(Boolean).join('\n');
      if(r.objetivo){ escribirCampo(b, 'objective', r.objetivo); n++; }
      if(tips){ escribirCampo(b, 'tips', tips); n++; }
      if(n){ b.jpMano = b.jpMano || {}; if(r.objetivo) b.jpMano.o = true; if(tips) b.jpMano.t = true; }      /* texto elegido por el coach: «Alinear con la ficha» lo respeta */
    }
    return n;
  }
  function resumen(r){ var p = []; if(r.objetivo) p.push('objetivo'); var t = r.tips ? r.tips.split('\n').length : 0; if(t) p.push(t + (t === 1 ? ' tip' : ' tips')); if(r.pacing) p.push('pacing'); if(r.escalado) p.push('escalado'); return p.join(' + '); }
  /* a qué bloque del día va cada parte: por número y, si no trae números, por título o por orden */
  function repartir(res){
    var l = bloquesDia(), nz = function(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\(\s*\d+\s*min\s*\)/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); };
    var con = l.filter(conTexto), usados = {};
    return (res || []).map(function(r, i){
      var x = r.n ? l.filter(function(k){ return k.n === r.n; })[0] : null;
      if(!x && r.titulo) x = l.filter(function(k){ return nz(k.b.titulo) && nz(k.b.titulo) === nz(r.titulo); })[0];
      if(!x && !r.n && res.length === con.length) x = con[i];
      if(x && usados[x.b.id]) x = null;
      if(x) usados[x.b.id] = 1;
      return { r: r, x: x || null };
    });
  }
  function guardar(){ try{ window.save(); }catch(e){} }
  function aplicarEnBloque(id, texto){
    var b = null; try{ b = window.findBlock(id); }catch(e){}
    var res = leer(texto); if(!b || !res) return 0;
    var x = bloquesDia().filter(function(k){ return k.b.id === id; })[0], r = res.length === 1 ? res[0] : res.filter(function(k){ return x && k.n === x.n; })[0];
    if(res.length > 1 && !r) return -1;
    deshacible('Pegar objetivo y tips');
    var n = aplicar(b, r); guardar(); pintarEstados();
    if(n) aviso('Listo: ' + resumen(r) + ' en «' + String(b.titulo || 'bloque').slice(0, 40) + '» (Ctrl+Z lo deshace)' + (res.length > 1 ? '. La respuesta traía ' + res.length + ' bloques: para repartirlos usá «Pegar respuesta del día»' : ''));
    return n;
  }
  function aplicarEnDia(texto){
    var res = leer(texto); if(!res) return 0;
    var rep = repartir(res).filter(function(k){ return k.x; }); if(!rep.length) return 0;
    deshacible('Pegar objetivos y tips del día');
    rep.forEach(function(k){ aplicar(k.x.b, k.r); }); guardar(); pintarEstados();
    aviso('Listo: objetivo y tips en ' + rep.length + (rep.length === 1 ? ' bloque' : ' bloques') + ' (Ctrl+Z lo deshace)');
    return rep.length;
  }

  /* ---------- 4 · ventana para pegar (con vista previa) ---------- */
  var UI = { modo: '', id: '', foco: null };
  function cerrarVentana(){ var o = D.getElementById('jpgOv'); if(o) o.remove(); if(UI.foco && UI.foco.isConnected) try{ UI.foco.focus(); }catch(e){} UI.foco = null; }
  function previa(){
    var o = D.getElementById('jpgOv'); if(!o) return;
    var v = o.querySelector('textarea').value, res = leer(v), box = o.querySelector('.jpg-prev'), go = o.querySelector('[data-jpg="aplicar"]'), n = 0, h = '';
    if(!v.trim()) h = '<p>Pegá acá la respuesta completa de Gemini. Se separa sola en objetivo y tips.</p>';
    else if(!res) h = '<p class="no">No encontré «OBJETIVO:» ni «TIPS:» en el texto. Pedile a Gemini la respuesta con la consigna de «Copiar para Gemini».</p>';
    else if(UI.modo === 'dia') repartir(res).forEach(function(k){
      if(k.x) n++;
      var ya = k.x && (esCF() ? (k.x.b.cfCierre && (k.x.b.cfCierre.objetivo || k.x.b.cfCierre.tips)) : (k.x.b.objective || k.x.b.tips));
      h += '<div class="jpg-f' + (k.x ? '' : ' no') + '"><b>' + (k.x ? esc(k.x.n + ' · ' + (k.x.b.titulo || 'Bloque sin título')) : 'Sin bloque para «' + esc(k.r.titulo || ('BLOQUE ' + (k.r.n || '?'))) + '»') + '</b><span>' + esc(resumen(k.r)) + (ya ? ' · reemplaza lo que tiene' : '') + '</span></div>';
    });
    else { n = 1; var r = res[0]; h = '<div class="jpg-f"><b>Objetivo</b><span>' + esc(r.objetivo || 'sin cambios') + '</span></div><div class="jpg-f"><b>Tips</b><span>' + esc(r.tips || 'sin cambios').replace(/\n/g, '<br>') + '</span></div>'; }
    box.innerHTML = h; go.disabled = !n; go.textContent = UI.modo === 'dia' && n ? 'Aplicar en ' + n + (n === 1 ? ' bloque' : ' bloques') : 'Aplicar';
  }
  function abrirVentana(modo, id, texto){
    cerrarVentana(); UI.modo = modo; UI.id = id || ''; UI.foco = D.activeElement;
    var o = D.createElement('div'); o.id = 'jpgOv';
    o.innerHTML = '<div class="jpg-c" role="dialog" aria-modal="true" aria-label="Pegar respuesta de Gemini"><div class="jpg-h"><b>' + (modo === 'dia' ? 'Respuesta de Gemini para el día' : 'Respuesta de Gemini para el bloque') + '</b><button type="button" data-jpg="cerrar" aria-label="Cerrar">&times;</button></div>' +
      '<textarea aria-label="Respuesta de Gemini" placeholder="[BLOQUE 1]&#10;OBJETIVO: …&#10;TIPS:&#10;SET-UP: …"></textarea><div class="jpg-prev" aria-live="polite"></div><div class="jpg-b"><button type="button" class="btn ghost" data-jpg="cerrar">Cancelar</button><button type="button" class="btn gold" data-jpg="aplicar" disabled>Aplicar</button></div></div>';
    D.body.appendChild(o); var ta = o.querySelector('textarea'); ta.value = texto || ''; ta.addEventListener('input', previa); previa(); try{ ta.focus(); }catch(e){}
    return o;
  }
  function aplicarVentana(){
    var o = D.getElementById('jpgOv'); if(!o) return;
    var v = o.querySelector('textarea').value, n = UI.modo === 'dia' ? aplicarEnDia(v) : aplicarEnBloque(UI.id, v);
    if(n === -1){ UI.modo = 'dia'; previa(); return; }
    if(n) cerrarVentana();
  }
  function leerPortapapeles(){ try{ return navigator.clipboard && navigator.clipboard.readText ? navigator.clipboard.readText().catch(function(){ return ''; }) : Promise.resolve(''); }catch(e){ return Promise.resolve(''); } }
  function pegar(modo, id){
    leerPortapapeles().then(function(t){
      var res = leer(t);
      if(modo === 'bloque' && res && res.length === 1){ aplicarEnBloque(id, t); return; }
      abrirVentana(res && res.length > 1 ? 'dia' : modo, id, res ? t : '');
    });
  }

  /* ---------- 5 · Ctrl+V con una respuesta completa ---------- */
  var CAMPOS = '#dayPanel textarea[data-bf="objective"], #dayPanel textarea[data-bf="tips"], #dayPanel textarea[data-bf="cfCierre.objetivo"], #dayPanel textarea[data-bf="cfCierre.tips"]';
  D.addEventListener('paste', function(e){
    var t = e.target; if(!t || !t.matches) return;
    var enPizarra = t.matches('#dayPanel textarea[data-bf="items"]'); if(!enPizarra && !t.matches(CAMPOS)) return;
    var txt = ''; try{ txt = (e.clipboardData || window.clipboardData).getData('text'); }catch(x){}
    var res = leer(txt); if(!res) return;
    if(enPizarra && res.length > 1 && res.some(function(k){ return k.items.some(Boolean); })) return;      /* varios bloques con ejercicios en una pizarra: se pega como siempre (para eso está el importador) */
    if(res.length > 1){ e.preventDefault(); abrirVentana('dia', '', txt); return; }
    var r = res[0]; if(!enPizarra && !(r.objetivo && (r.tips || r.pacing))) return;      /* solo tips o solo objetivo: se pega normal en el campo donde está el cursor */
    e.preventDefault();
    var b = null; try{ b = window.findBlock(t.getAttribute('data-b')); }catch(x){} if(!b) return;
    if(enPizarra && r.items.length){
      deshacible('Pegar bloque completo');
      var i = t.selectionStart, f = t.selectionEnd, v = t.value, ins = r.items.join('\n');
      if(i > 0 && v[i - 1] !== '\n') ins = '\n' + ins;
      t.value = v.slice(0, i) + ins + v.slice(f); t.dispatchEvent(new Event('input', { bubbles: true }));
    }
    aplicarEnBloque(b.id, txt);
  });

  /* ---------- 6 · foco entre campos ---------- */
  var ORDEN = '#dayPanel .block textarea[data-bf="items"], #dayPanel .block textarea[data-bf="objective"], #dayPanel .block textarea[data-bf="tips"], #dayPanel .block [data-bf^="cfCierre."]';
  function mostrarCampo(el){
    var bl = el.closest('.block'); if(bl && bl.classList.contains('jp-col')){ var cv = bl.querySelector('.jp-cv'); if(cv) cv.click(); }
    for(var d = el.closest('details'); d; d = d.parentElement && d.parentElement.closest('details')) d.open = true;
  }
  function saltar(desde, dir){
    var l = [].slice.call(D.querySelectorAll(ORDEN)), i = l.indexOf(desde); if(i < 0) return null;
    var el = l[i + dir]; if(!el) return null;
    mostrarCampo(el);
    try{ el.focus({ preventScroll: true }); if(el.setSelectionRange) el.setSelectionRange(el.value.length, el.value.length); el.scrollIntoView({ block: 'center', behavior: 'smooth' }); }catch(e){}
    return el;
  }
  D.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && D.getElementById('jpgOv')){ e.preventDefault(); e.stopPropagation(); cerrarVentana(); return; }
    if((e.ctrlKey || e.metaKey) && !e.altKey && e.key === 'Enter'){
      if(e.target && e.target.closest && e.target.closest('#jpgOv')){ e.preventDefault(); aplicarVentana(); return; }
      if(e.target && e.target.matches && e.target.matches(ORDEN)){ e.preventDefault(); saltar(e.target, e.shiftKey ? -1 : 1); }
    }
  });

  /* ---------- 7 · fila del bloque y del día ---------- */
  function estado(b){
    var c = esCF() ? (b.cfCierre || {}) : { objetivo: b.objective, tips: b.tips };
    var t = String(c.tips || '').split('\n').filter(function(l){ return l.trim(); }).length, p = [];
    /* v117: dice lo que hay cargado (objetivo, tips, escalado), sin el aviso «Falta el objetivo · sin tips» */
    if(String(c.objetivo || '').trim()) p.push('Con objetivo');
    if(t) p.push(t + (t === 1 ? ' tip' : ' tips'));
    if(String(c.escalado || '').trim()) p.push('escalado');
    return p.length ? p.join(' · ') : 'Objetivo y tips: opcionales';
  }
  function filaBloque(b){ return editable(b) ? '<div class="jpg7" data-b7="' + esc(b.id) + '"><button type="button" data-jpg="copiar">Copiar para Gemini</button><button type="button" data-jpg="pegar">Pegar respuesta</button><small>' + esc(estado(b)) + '</small></div>' : ''; }
  function filaDia(){ return bloquesDia().some(conTexto) ? '<div class="jpg7 dia"><span>Objetivos y tips del día</span><button type="button" data-jpg="copiar-dia">Copiar día para Gemini</button><button type="button" data-jpg="pegar-dia">Pegar respuesta del día</button></div>' : ''; }
  function pintarEstados(){
    [].forEach.call(D.querySelectorAll('#dayPanel .jpg7[data-b7]'), function(f){ var b = null; try{ b = window.findBlock(f.getAttribute('data-b7')); }catch(e){} var s = f.querySelector('small'); if(b && s && s.textContent !== estado(b)) s.textContent = estado(b); });
  }
  D.addEventListener('click', function(e){
    var t = e.target && e.target.closest ? e.target.closest('[data-jpg]') : null;
    if(!t){ if(e.target && e.target.id === 'jpgOv') cerrarVentana(); return; }
    var k = t.getAttribute('data-jpg'), f = t.closest('[data-b7]'), id = f ? f.getAttribute('data-b7') : '';
    e.preventDefault();
    if(k === 'copiar') copiarBloque(id); else if(k === 'pegar') pegar('bloque', id);
    else if(k === 'copiar-dia') copiarDia(); else if(k === 'pegar-dia') pegar('dia', '');
    else if(k === 'aplicar') aplicarVentana(); else if(k === 'cerrar') cerrarVentana();
  });
  D.addEventListener('input', function(e){ if(e.target && e.target.matches && e.target.matches(CAMPOS)) pintarEstados(); });

  /* el primer dibujo del día puede haber salido antes de cargar este archivo */
  setTimeout(function(){ try{ if(D.querySelector('#dayPanel .block') && !D.querySelector('#dayPanel .jpg7')) window.renderBuilder(); }catch(e){} }, 0);

  window.JPG = { leer: leer, consigna: consigna, aplicar: aplicar, aplicarEnBloque: aplicarEnBloque, aplicarEnDia: aplicarEnDia, repartir: repartir, filaBloque: filaBloque, filaDia: filaDia, copiarBloque: copiarBloque, copiarDia: copiarDia, abrirVentana: abrirVentana, cerrarVentana: cerrarVentana, saltar: saltar };
})();

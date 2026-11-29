/* =========================================================
   v39 · ÍCONOS DEL HUD EN LUGAR DE EMOJIS DE SISTEMA (app del alumno)
   Los emojis sueltos que todavía se veían (🔥 de ACTIVACIÓN, ⏱ de los tiempos estimados, 🗣 de «VOZ: ON» del HUD TIMER, ⏸ de pausa, 📖, 📲,
   los de las filas de Ajustes...) pasan a íconos de línea SVG en el color del texto, como el resto del HUD. 083 ya envuelve los emojis del día y
   del encabezado en <span class="jp-emo">; acá se cambian esos y los de los controles fijos (lista SELECTORES). El emoji desconocido se quita.
   Solo presentación: el texto («VOZ: ON», «ACTIVACIÓN · 2 EJERCICIOS»...) y el estado de cada control no cambian. API: window.jpIconosHud.
========================================================= */
(function(){
  'use strict';
  if(window.jpIconosHud) return;
  var P = {
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    timer: '<line x1="10" x2="14" y1="2" y2="2"/><line x1="12" x2="15" y1="14" y2="11"/><circle cx="12" cy="14" r="8"/>',
    hourglass: '<path d="M5 22h14"/><path d="M5 2h14"/><path d="M17 22v-4.17a2 2 0 0 0-.59-1.42L12 12l-4.41 4.41A2 2 0 0 0 7 17.83V22"/><path d="M7 2v4.17a2 2 0 0 0 .59 1.42L12 12l4.41-4.41A2 2 0 0 0 17 6.17V2"/>',
    bulb: '<path d="M9 18h6"/><path d="M10 22h4"/><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.1V17h6v-.2c0-.8.4-1.6 1-2.1A7 7 0 0 0 12 2z"/>',
    voz: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
    mute: '<path d="M11 5 6 9H2v6h4l5 4V5z"/><line x1="22" x2="16" y1="9" y2="15"/><line x1="16" x2="22" y1="9" y2="15"/>',
    bell: '<path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9"/><path d="M10.3 21a1.94 1.94 0 0 0 3.4 0"/>',
    pause: '<rect x="6" y="4" width="4" height="16" rx="1"/><rect x="14" y="4" width="4" height="16" rx="1"/>',
    play: '<polygon points="6 3 20 12 6 21 6 3"/>',
    book: '<path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/>',
    phone: '<rect width="14" height="20" x="5" y="2" rx="2"/><path d="M12 18h.01"/>',
    bar: '<path d="M3 3v18h18"/><path d="M18 17V9"/><path d="M13 17V5"/><path d="M8 17v-3"/>',
    trophy: '<path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/>',
    zap: '<path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/>',
    target: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',
    pin: '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>',
    eye: '<path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>',
    clap: '<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
    check: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    alert: '<circle cx="12" cy="12" r="10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/>',
    dumb: '<path d="M6.5 6.5v11"/><path d="M17.5 6.5v11"/><path d="M3.5 9v6"/><path d="M20.5 9v6"/><path d="M6.5 12h11"/>',
    utensils: '<path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2"/><path d="M7 2v20"/><path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7"/>',
    user: '<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
    wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
    cal: '<path d="M8 2v4"/><path d="M16 2v4"/><rect width="18" height="18" x="3" y="4" rx="2"/><path d="M3 10h18"/>'
  };
  var MAPA = {
    '🔥': 'flame', '⏱': 'timer', '⏲': 'timer', '⏰': 'timer', '⌛': 'hourglass', '⏳': 'hourglass', '💡': 'bulb',
    '🗣': 'voz', '🔊': 'voz', '🔈': 'voz', '🔇': 'mute', '🔔': 'bell', '⏸': 'pause', '▶': 'play', '⏯': 'play',
    '📖': 'book', '📚': 'book', '📲': 'phone', '📱': 'phone', '📊': 'bar', '📈': 'bar', '🏆': 'trophy', '🥇': 'trophy',
    '⚡': 'zap', '🎯': 'target', '📌': 'pin', '👁': 'eye', '🎬': 'clap', '✅': 'check', '⚠': 'alert', '🛑': 'alert',
    '💪': 'dumb', '🏋': 'dumb', '🥗': 'utensils', '🍽': 'utensils', '👤': 'user', '📅': 'cal', '📆': 'cal', '🛠': 'wrench', '🔧': 'wrench'
  };
  /* emojis y símbolos de media (sin la flecha ▶︎ de las miniaturas de video, que no entra en la lista de controles) */
  var RX = /(?:\uD83C[\uDC00-\uDFFF]|\uD83D[\uDC00-\uDFFF]|\uD83E[\uDC00-\uDFFF]|[☀-➿⌀-⏿⭐▶])(?:️|︎)?(?:‍[♀♂]️?)?/g;
  var SELECTORES = '.jp-emo, #cwtVoz, #cfGo, #cwtGo, .hud-ray, .hdp-row-lb, .ses-pause, .hud-btn.hud-play, .jmb-timer, .gcb-ic, .pwa-athlete, .cwt-fs, span.ic, .hdp-uni-b, .jp-brief-dir, .jp-dir-modal h4, .jp-sb-vid-title, .jp-warm-lb, .jp-sb-pauta-lb, .ph-head h3, .ph-tab, .modal-head h2, .nm-modal-overlay h3, .jp-pct-pop-lb, .prhub .ph-sub, .gd-card-btn .gcb-ic, .hdp-acc-summary .ic, .hdp-row-lb, .nm-h, .jp-cf-accrow > .lb';
  function base(ch){ return String(ch).replace(/[️︎]|‍[♀♂]️?/g, ''); }
  function svg(n){ return '<span class="jp-svgi" data-i="' + n + '" aria-hidden="true"><svg viewBox="0 0 24 24" focusable="false">' + P[n] + '</svg></span>'; }
  function esc(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }
  function cambiarNodo(n){
    var t = n.nodeValue; RX.lastIndex = 0; if(!RX.test(t)) return;
    RX.lastIndex = 0;
    var html = '', ult = 0, m;
    while((m = RX.exec(t))){ var k = MAPA[base(m[0])]; html += esc(t.slice(ult, m.index)) + (k ? svg(k) : ''); ult = m.index + m[0].length; }
    html += esc(t.slice(ult));
    var tpl = document.createElement('template'); tpl.innerHTML = html;
    if(n.parentNode) n.parentNode.replaceChild(tpl.content, n);
  }
  function aplicar(raiz){
    raiz = raiz || document;
    var els = [];
    try{ els = Array.prototype.slice.call(raiz.querySelectorAll(SELECTORES)); }catch(e){ return; }
    els.forEach(function(el){
      if(el.closest && el.closest('.jp-ux-vid, .jp-ux-vp, textarea, input')) return;
      /* .jp-emo de 083: el ícono reemplaza al emoji completo */
      if(el.classList.contains('jp-emo')){
        if(el.querySelector('.jp-svgi')) return;      /* ya tiene su ícono */
        var k = MAPA[base(String(el.textContent || '').trim())];
        /* v45 · al cambiar de semana la ACTIVACIÓN se redibuja con su .jp-emo vacío (el emoji ya se había cambiado por el ícono): su ícono es siempre la llama */
        if(!k && !String(el.textContent || '').trim() && el.closest && el.closest('.jp-warm-lb')) k = 'flame';
        if(el.getAttribute('data-svgi') === (k || '-')) return;
        el.setAttribute('data-svgi', k || '-');
        el.innerHTML = k ? svg(k) : '';
        el.classList.toggle('jp-emo-svg', !!k);
        return;
      }
      var tw = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null), n, nodos = [];
      while((n = tw.nextNode())){ if(n.parentNode && n.parentNode.closest && n.parentNode.closest('.jp-svgi, .jp-emo')) continue; RX.lastIndex = 0; if(RX.test(n.nodeValue)) nodos.push(n); }      /* los .jp-emo se cambian enteros (rama de arriba) */
      nodos.forEach(cambiarNodo);
    });
  }
  var obs = null, pend = 0;
  function correr(){
    pend = 0;
    if(obs) obs.disconnect();
    try{ aplicar(document); }catch(e){}
    if(obs) obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  function programar(){ if(!pend) pend = setTimeout(correr, 90); }
  function montar(){
    if(!document.body) return;
    if(!obs && window.MutationObserver) obs = new MutationObserver(programar);
    correr();
  }
  if(document.readyState === 'loading') document.addEventListener('DOMContentLoaded', montar); else montar();
  window.jpIconosHud = { aplicar: aplicar, correr: correr, mapa: MAPA };
})();

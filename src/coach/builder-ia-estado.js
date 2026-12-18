/* =========================================================
   v86 · ESTADO DE LA IA (un solo indicador para todos los generadores)
   callAI() avisa cuándo empieza, avanza y termina cada pedido. Si tarda más de 1,2 s aparece una barra chica abajo con el tiempo, el tope y «Detener»;
   si falla, la misma barra muestra el motivo en una línea y «Reintentar» (vuelve a tocar el botón que lo pidió). No guarda nada.
   API: window.JPIA = { abrir, avance, cerrar, detener, activos, tope }.
========================================================= */
(function(){
  'use strict';
  var vivos = {}, n = 0, reloj = null, retraso = null, caja = null, ocultar = null, ultimo = null, ultimoT = 0, fallo = null;
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  /* tope TOTAL de un pedido, con todos sus reintentos, pausas y cambios de proveedor adentro */
  function tope(maxTok, opts){
    if(opts && opts.totalMs) return opts.totalMs;
    return maxTok <= 1600 ? 75000 : (maxTok <= 6000 ? 150000 : 300000);
  }
  /* el botón que originó el pedido: sirve para «Reintentar» */
  document.addEventListener('click', function(e){
    var b = e.target && e.target.closest ? e.target.closest('button,[role="button"]') : null;
    if(b && !b.closest('#jpiaBarra')){ ultimo = b; ultimoT = Date.now(); }
  }, true);
  function datos(b){ return JSON.stringify(Object.keys(b.dataset || {}).filter(function(k){ return k !== 'iaBusy' && k !== 'iaUno'; }).sort().map(function(k){ return [k, b.dataset[k]]; })); }
  function reencontrar(o){
    if(!o) return null;
    if(o.el && o.el.isConnected) return o.el;
    if(o.id) return document.getElementById(o.id);
    if(o.d === '[]') return null;
    return Array.prototype.filter.call(document.querySelectorAll(o.tag), function(x){ return datos(x) === o.d; })[0] || null;
  }
  function pintar(){
    if(!caja){ caja = document.createElement('div'); caja.id = 'jpiaBarra'; caja.setAttribute('role', 'status'); caja.setAttribute('aria-live', 'polite'); document.body.appendChild(caja);
      caja.addEventListener('click', function(e){
        var b = e.target.closest('[data-jpia]'); if(!b) return; var a = b.getAttribute('data-jpia');
        if(a === 'stop') detener(); else if(a === 'x') esconder();
        else if(a === 're'){ var q = fallo && reencontrar(fallo); esconder(); if(q){ q.disabled = false; q.click(); } else if(typeof toast === 'function') toast('El botón ya no está en pantalla: volvé a abrir el bloque y tocá generar', 'warn'); }
      }); }
    var ids = Object.keys(vivos); if(!ids.length) return;
    var v = vivos[ids[0]], seg = Math.round((Date.now() - v.t0) / 1000);
    caja.className = 'on';
    caja.innerHTML = '<span class="jpia-g" aria-hidden="true"></span><span class="jpia-t"><b>Generando con IA</b><small>' + seg + ' s de ' + Math.round(v.ms / 1000) + ' como máximo' + (ids.length > 1 ? ' · ' + ids.length + ' pedidos' : '') +
      (v.letras ? ' · escribiendo' : '') + '</small></span><button type="button" data-jpia="stop">Detener</button>';
  }
  function esconder(){ clearTimeout(ocultar); if(caja){ caja.className = ''; caja.innerHTML = ''; } fallo = null; }
  function abrir(o){
    var id = ++n, b = ultimo && Date.now() - ultimoT < 6000 ? ultimo : null;
    vivos[id] = { t0: Date.now(), ms: o.ms, cancelar: o.cancelar, letras: 0, origen: b ? { el: b, id: b.id, tag: b.tagName.toLowerCase(), d: datos(b) } : null };
    if(fallo) esconder();
    if(!retraso && !(caja && caja.className)) retraso = setTimeout(function(){ retraso = null; if(Object.keys(vivos).length) pintar(); }, o.demora == null ? 1200 : o.demora);
    if(!reloj) reloj = setInterval(function(){ if(caja && caja.className === 'on') pintar(); }, 1000);
    return id;
  }
  function avance(id, letras){ if(vivos[id]) vivos[id].letras = letras; }
  function cerrar(id, err){
    var v = vivos[id]; if(!v) return; delete vivos[id];
    if(!Object.keys(vivos).length){ clearInterval(reloj); reloj = null; clearTimeout(retraso); retraso = null; esconder(); }
    if(!err || err.cancelado || err.name === 'AbortError') return;
    fallo = v.origen || {}; pintarFallo(String(err.message || err), !!v.origen);
  }
  function pintarFallo(msg, puede){
    if(!caja){ vivos._ = { t0: Date.now(), ms: 0 }; pintar(); delete vivos._; }
    caja.className = 'on mal';
    caja.innerHTML = '<span class="jpia-t"><b>La IA no respondió</b><small>' + esc(msg.length > 150 ? msg.slice(0, 147).replace(/\s+\S*$/, '') + '…' : msg) + '</small></span>' + (puede ? '<button type="button" data-jpia="re">Reintentar</button>' : '') +
      '<button type="button" class="x" data-jpia="x" aria-label="Cerrar aviso"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button>';
    clearTimeout(ocultar); ocultar = setTimeout(esconder, 20000);
  }
  function detener(){ Object.keys(vivos).forEach(function(k){ var v = vivos[k]; try{ v.cancelar && v.cancelar(); }catch(e){} }); if(typeof toast === 'function') toast('Generación con IA detenida', 'info'); }
  window.JPIA = { abrir: abrir, avance: avance, cerrar: cerrar, detener: detener, tope: tope, activos: function(){ return Object.keys(vivos).length; } };
})();

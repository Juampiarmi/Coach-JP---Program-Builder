/* =========================================================
   ETAPA D (Fase 2) · SEMANAS QUE SIGUEN A S1 · campo `prog` del bloque
   «Ondular» escribe S2 a S4 en weekItems, como siempre, y además anota cuáles salieron del motor:
     prog = { v: 1, e: 1 si fue la ondulación estructurada, h: huella de S1, d: { semana: huella de lo que escribió el motor } }
   Si después cambia S1, esas semanas se vuelven a calcular. Una semana que editaste a mano (su huella ya no coincide) pasa a ser tuya y no se toca más.
   Las semanas se siguen guardando escritas: una versión anterior de la app, la sincronización, los respaldos y la exportación las leen igual que hoy.
   Un cambio de reglas del motor no reescribe nada por su cuenta: solo se recalcula cuando cambia S1. Sin `prog`, el bloque funciona exactamente como antes.
   ========================================================= */
(function(){
  'use strict';
  if(window.JPProg) return;
  /* FNV-1a de 32 bits en base 36: identifica un texto en 7 letras como mucho */
  function huella(ls){
    var s = (ls || []).map(function(l){ return String(l == null ? '' : l); }).join('\n'), h = 0x811c9dc5;
    for(var i = 0; i < s.length; i++){ h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(36);
  }
  function piso(b, p){ try{ return typeof jpPisoRir === 'function' ? jpPisoRir(b, p) : 0; }catch(e){ return 0; } }
  function calcular(b, k, p){ return jpOndularBloque(b.items || [], k, !!(b.prog && b.prog.e), piso(b, p)); }
  function valido(b){ return !!(b && b.prog && b.prog.v === 1 && b.prog.d && typeof b.prog.d === 'object' && Array.isArray(b.items)); }
  /* lo llama «Ondular» después de escribir las semanas */
  function marcar(b, estructurado){
    if(!b || !Array.isArray(b.items) || !Array.isArray(b.weekItems)) return;
    var d = {}; [1, 2, 3].forEach(function(k){ if(Array.isArray(b.weekItems[k])) d[k] = huella(b.weekItems[k]); });
    if(Object.keys(d).length) b.prog = { v: 1, e: estructurado ? 1 : 0, h: huella(b.items), d: d }; else delete b.prog;
  }
  /* semana k que todavía sigue a S1 (salió del motor y nadie la editó) */
  function deriva(b, k){ return valido(b) && b.prog.d[k] != null && Array.isArray(b.weekItems) && Array.isArray(b.weekItems[k]) && huella(b.weekItems[k]) === b.prog.d[k]; }
  /* → cuántas semanas se recalcularon. Solo toca bloques con `prog`. p: su plan (v99: el tope de los básicos de las plantillas jp26 depende del día) */
  function sincronizarBloque(b, p){
    if(!b || !b.prog) return 0;
    if(!valido(b)){ delete b.prog; return 0; }
    var n = 0, d = b.prog.d, cambio = huella(b.items) !== b.prog.h;
    Object.keys(d).forEach(function(k){
      if(!deriva(b, k)){ delete d[k]; return; }      /* editada a mano, vuelta a S1 o borrada: ya no es del motor */
      if(!cambio) return;
      var nu = calcular(b, +k, p); if(huella(nu) !== d[k]){ b.weekItems[k] = nu; d[k] = huella(nu); n++; }
    });
    b.prog.h = huella(b.items);
    if(!Object.keys(d).length) delete b.prog;
    return n;
  }
  function sincronizar(p){
    var n = 0; if(!p || !Array.isArray(p.dias) || (p.meta && p.meta.mesoDisc === 'crossfit')) return 0;
    p.dias.forEach(function(x){ ((x && x.bloques) || []).forEach(function(b){ try{ n += sincronizarBloque(b, p); }catch(e){ console.warn('[prog]', e); } }); });
    return n;
  }
  window.JPProg = { huella: huella, marcar: marcar, deriva: deriva, sincronizarBloque: sincronizarBloque, sincronizar: sincronizar };
})();

/* =========================================================
   IDENTIDAD DE LOS EJERCICIOS EN EL PLAN (Fase 1) · b.ejs
   Al exportar anota, en cada bloque de texto de Sports & Bodybuilding, qué ejercicio es cada uno y en qué posición guarda sus cargas la app que se acaba de generar.
   Formato y reglas: src/shared/ejercicio-clave.js y docs/contrato/clave-estable.md. No toca items, weekItems, tips ni nada más, y no viaja al alumno.
   Quedan afuera CrossFit, entradas en calor, formatos abiertos y bloques con campos propios. Si algo falla, la exportación sigue igual.
   ========================================================= */
(function(){
  'use strict';
  var ULT = {}, IND = null, nInd = -1;
  function indice(){ var l = (typeof S !== 'undefined' && S.exercises) || []; if(!IND || nInd !== l.length){ IND = jpEi.indice(l); nInd = l.length; } return IND; }
  function nuevoId(){ var s = ''; while(s.length < 8) s += Math.random().toString(36).slice(2); return 'ei_' + s.slice(0, 8); }
  /* la exportación lleva los nombres de S1 a la biblioteca («Remo con barra» → «Remo con barra inclinado») y deja S2 a S4 como se escribieron: para identificar se usa siempre el traducido */
  function traducido(n){ try{ return String(exLineaAEspanol(String(n || '')) || n); }catch(e){ return n; } }
  /* b: el bloque YA exportado (buildProgramConfig): mismos renglones que lee el alumno → { 0: posiciones de S1, 1..3: solo las semanas con texto propio } o null */
  function semanas(b){
    if(!b || !b.sportsPizarra || b.pizarra || !Array.isArray(b.items) || b.category === 'warmup' || b.modalidad === 'calentamiento') return null;
    var o = {}, n = 0;
    [b.items].concat((b.weekItems || []).slice(1, 4)).forEach(function(ls, w){
      ls = (ls || []).filter(function(l){ return l != null && String(l).trim() !== ''; }); if(!ls.length) return;
      var f = window.jpFormatoBloque ? window.jpFormatoBloque(ls, b.title) : null; if(f && f.libre) return;
      var p = jpEi.posiciones(jpLectorSB.leer(ls, b.title)); if(p.length){ o[w] = p.map(function(x){ return { k: x.k, nombre: traducido(x.nombre) }; }); n += p.length; }
    });
    return n ? o : null;
  }
  function recordar(id, cfg){
    ULT[id] = (cfg.days || []).reduce(function(a, d){ return a.concat((d.blocks || []).map(function(b){ return { id: b.id, title: b.title, category: b.category, modalidad: b.modalidad, sportsPizarra: b.sportsPizarra, pizarra: b.pizarra, items: (b.items || []).slice(), weekItems: b.weekItems }; })); }, []);
  }
  /* → cuántos bloques cambiaron. No guarda: lo hace quien llama */
  function alExportar(id){
    var p = S.plans && S.plans[id], n = 0; if(!p || !Array.isArray(p.dias) || (p.meta && p.meta.mesoDisc === 'crossfit')) return 0;
    if(!ULT[id]){ var a = getAth(id); if(!a) return 0; recordar(id, buildProgramConfig(a)); }
    var por = {}; ULT[id].forEach(function(b){ por[b.id] = b; });
    p.dias.forEach(function(d){ ((d && d.bloques) || []).forEach(function(b){
      try{
        var s = b && b.tipo === 'list' && semanas(por[b.id]); if(!s) return;
        var e = jpEi.actualizar(b.ejs, b.id, s, { indice: indice(), nuevoId: nuevoId }); if(e !== b.ejs){ b.ejs = e; n++; }
      }catch(err){ console.warn('[ejs] bloque ' + (b && b.id), err); }
    }); });
    return n;
  }
  /* «Deshacer» y las versiones del bloque devuelven días viejos: lo anotado después de esa foto no se pierde */
  function conservar(actuales, nuevos){
    var m = {}; (actuales || []).forEach(function(d){ ((d && d.bloques) || []).forEach(function(b){ if(b && b.ejs) m[b.id] = b.ejs; }); });
    (nuevos || []).forEach(function(d){ ((d && d.bloques) || []).forEach(function(b){ if(b && m[b.id]) b.ejs = m[b.id]; }); });
    return nuevos;
  }
  window.jpEjs = { semanas: semanas, recordar: recordar, alExportar: alExportar, conservar: conservar, indice: indice, nuevoId: nuevoId };
})();

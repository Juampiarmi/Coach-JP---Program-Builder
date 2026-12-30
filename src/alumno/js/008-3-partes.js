/* =========================================================
   v120 · TRABAJOS EN PARTES
   Un trabajo que el coach (o el formateador) parte en bloques seguidos con el mismo nombre y un sufijo de parte
   («Push and pull · parte 1» / «· parte 2», «Engine - Part A» / «- Part B», «Snatch (pt. 2)») es UNA unidad del día:
   la Tabla lo muestra como un solo bloque con sus partes, y el contador de bloques, la placa «02 / 04» y el «Sigue» del descanso
   cuentan lo mismo. Regla estructural: sufijo de parte al final del título + mismo nombre base + bloques consecutivos (2 o más).
   v121 · también los superset encadenados que el formateador parte en bloques seguidos («Lower accessory» + «Lower accessory · superset 2»): el primero puede
   no llevar sufijo. El grupo dice su tipo (parte / superset); la Tabla funde en un solo bloque los superset sin descanso entre ellos.
   Solo lee títulos: no guarda nada ni toca el plan.
   API: window.jpPartes = { de(titulo), grupos(titulos), titulo(blockEl), deBloques(blockEls) }
========================================================= */
(function(){
  'use strict';
  var RX = /^(.*?[^\s·:|,–—(-])(?:\s*[·:|,–—-]\s*|\s*\(\s*|\s+)(parte|part|pt\.?|super\s*-?\s*set|superserie)(?![a-záéíóúñ])\s*(\d{1,2}|[A-Za-z])(?:\s*(?:de|of|\/)\s*\d{1,2})?\s*\)?\s*$/i;
  function nrm(t){ return String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  /* «Push and pull · parte 2» -> { base: 'Push and pull', et: 'Parte 2' }; sin sufijo de parte -> null */
  function de(titulo){
    var m = RX.exec(String(titulo || '').replace(/\s+/g, ' ').trim()); if(!m) return null;
    var base = m[1].trim(); if(!/[A-Za-zÁÉÍÓÚÑáéíóúñ]{2,}/.test(base)) return null;
    var sup = /^super/i.test(m[2]);
    return { base: base, clave: nrm(base), tipo: sup ? 'superset' : 'parte', n: m[3].toUpperCase(), et: (sup ? 'Superset ' : 'Parte ') + m[3].toUpperCase() };
  }
  /* v121 · el bloque que abre un superset partido puede no llevar sufijo («Lower accessory» antes de «Lower accessory · superset 2») */
  function cabeza(titulo, sig){
    if(!sig || sig.tipo !== 'superset' || !/^[2B]$/.test(sig.n)) return null;
    var t = String(titulo || '').replace(/\s+/g, ' ').trim(); if(nrm(t) !== sig.clave) return null;
    return { base: t, clave: sig.clave, tipo: 'superset', n: '1', et: 'Superset 1' };
  }
  /* una entrada por unidad del día, en orden: { ini, fin, base, partes: [{ i, et }] } (las unidades de un solo bloque llevan base null) */
  function grupos(titulos){
    var out = [], k = 0, ps = (titulos || []).map(de);
    for(var h = 0; h < ps.length - 1; h++) if(!ps[h]) ps[h] = cabeza(titulos[h], ps[h + 1]);
    while(k < ps.length){
      var p = ps[k], j = k + 1;
      if(p) while(j < ps.length && ps[j] && ps[j].clave === p.clave) j++;
      if(p && j - k >= 2){ var g = { ini: k, fin: j - 1, base: p.base, tipo: ps.slice(k, j).some(function(x){ return x.tipo === 'superset'; }) ? 'superset' : 'parte', partes: [] }; for(var x = k; x < j; x++) g.partes.push({ i: x, et: ps[x].et }); out.push(g); }
      else { j = k + 1; out.push({ ini: k, fin: k, base: null, partes: [] }); }
      k = j;
    }
    return out;
  }
  function plano(el){ return String(el ? el.textContent : '').replace(/\s+/g, ' ').trim(); }
  /* título visible del bloque en la tarjeta (Pizarra Sports o tablero CrossFit) */
  function titulo(b){ return b && b.querySelector ? plano(b.querySelector('.jp-sb-title, .jp-cf-title')) : ''; }
  /* para cada bloque: su número de unidad (1, 2…) y el total de unidades */
  function deBloques(bls){
    var gs = grupos((bls || []).map(titulo)), num = [];
    gs.forEach(function(g, n){ for(var x = g.ini; x <= g.fin; x++) num[x] = { n: n + 1, et: g.base ? g.partes[x - g.ini].et : '' }; });
    return { total: gs.length, num: num, grupos: gs };
  }
  window.jpPartes = { de: de, grupos: grupos, titulo: titulo, deBloques: deBloques };
})();

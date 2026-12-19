/* =========================================================
   CLAVE ESTABLE DE LAS CARGAS · `ejs` (diseño: docs/contrato/clave-estable.md)
   Una carga se guarda por POSICIÓN (semana|día|bloque|exIdx|serie). Una nota arriba del ejercicio, o armar un biset, cambia la posición y el alumno deja de ver lo que
   anotó. Cada ejercicio recibe una identidad (`ei`) y el plan recuerda dónde están sus cargas:
     ejs = { v: 1, b: id del bloque, l: [{ ei, n: nombre, k: posición en S1, w: { semana: posición } si difiere, antes: [posiciones viejas], fuera: 1 si se quitó }] }
   Fase 1 (hoy, solo Builder): `k` acompaña a la última versión exportada, porque la app del alumno todavía guarda por posición. La posición que deja pasa a `antes`.
   Fase 2 (todavía no): la app lee con jpEi.leer y `k` deja de moverse.
   Todo es puro: recibe datos y devuelve datos. Nunca mueve, copia ni borra una carga.
   ========================================================= */
var jpEi = (function(){
  'use strict';
  function plano(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  /* el paréntesis cuenta: «Press banca (agarre cerrado)» no es «Press banca» */
  function norma(s){ return plano(s).replace(/^\s*[a-f]\d{1,2}\s*[.):\-]\s*/, '').replace(/[^a-z0-9]+/g, ' ').trim(); }

  /* las entradas que devuelve parsearPizarraSB (o jpAgruparBisetPorTitulo) → [{ k, nombre }] en el orden en que se ven */
  function posiciones(entradas){
    var out = [];
    (entradas || []).forEach(function(en, i){
      if(!en) return;
      if(en.tipo === 'simple') out.push({ k: 'e' + i, nombre: en.titulo });
      else if(en.tipo === 'biserie') (en.subs || []).forEach(function(s, j){ out.push({ k: s.idxOrig != null ? 'e' + s.idxOrig : 'b' + i + 's' + j, nombre: s.nombre }); });
    });
    return out;
  }

  /* biblioteca [{ id, es, en }] → cuál es un nombre, solo por coincidencia EXACTA («Remo con barra», «Barbell Row» o «Remo con barra (Barbell Row)»); '' si no está o hay dos iguales */
  function indice(lista){
    var m = {}, pal = {};
    (lista || []).forEach(function(e){
      if(!e || !e.id) return;
      [e.es, e.en].forEach(function(n){ var c = norma(n); if(!c) return; m[c] = m[c] && m[c] !== e.id ? '?' : e.id; c.split(' ').forEach(function(p){ pal[p] = 1; }); });
    });
    function uno(n){ var r = m[norma(n)]; return r && r !== '?' ? r : ''; }
    return {
      id: function(n){
        var d = uno(n); if(d) return d;
        var p = /^([^()]+)\(([^()]+)\)\s*$/.exec(String(n || '')); if(!p) return '';
        var a = uno(p[1]), b = uno(p[2]); return a && a === b ? a : '';
      },
      palabra: function(p){ return !!pal[p]; }
    };
  }
  /* ¿se diferencian en UNA letra (cambiada, de más, de menos o dos vecinas invertidas)? */
  function unaLetra(a, b){
    if(a === b || Math.abs(a.length - b.length) > 1) return false;
    var i = 0; while(i < a.length && i < b.length && a[i] === b[i]) i++;
    var x = a.slice(i), y = b.slice(i);
    return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x.length > 1 && x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
  }
  /* corrección de escritura, a propósito estricta: mismas palabras menos una, esa palabra larga, sin números, a una letra de distancia, y la de ANTES no existe en la biblioteca
     mientras que la de AHORA sí («Pres banca» → «Press banca»). «Curl prono» → «Curl prona», «Remo alto» → «Remo bajo» o «Zancada» → «Zancadas» quedan como ejercicios distintos. */
  function corregido(antes, ahora, ind){
    var a = norma(antes).split(' '), b = norma(ahora).split(' '), d = [];
    if(!ind || a.length !== b.length || ind.id(antes)) return false;
    a.forEach(function(p, i){ if(p !== b[i]) d.push(i); });
    if(d.length !== 1) return false;
    var x = a[d[0]], y = b[d[0]];
    return Math.max(x.length, y.length) >= 5 && !/\d/.test(x + y) && !plural(x, y) && !plural(y, x) && unaLetra(x, y) && !ind.palabra(x) && ind.palabra(y);
  }

  function plural(x, y){ return !/s$/.test(x) && x + 's' === y; }      /* «Pres» → «Press» no es un plural */

  function lugar(e, w){ return (e.w && e.w[w]) || e.k || ''; }
  /* previo: el ejs guardado (o nada) · semanas: { 0: [{ k, nombre }] de S1, 1..3: solo las que tienen texto propio } → ejs nuevo. Si nada cambió devuelve el MISMO objeto */
  function actualizar(previo, bloque, semanas, o){
    o = o || {}; var ind = o.indice, nuevoId = o.nuevoId;
    var valido = previo && previo.v === 1 && previo.b === bloque && Array.isArray(previo.l);      /* un bloque copiado trae el ejs de otro: empieza de cero */
    var L = valido ? previo.l.map(function(e){ return { e: e, n: e.n, nombres: [norma(e.n)], pos: {}, orden: 1e6 }; }) : [], nO = 0;
    Object.keys(semanas).map(Number).sort().forEach(function(w){
      var lista = semanas[w], usado = [], sal = lista.map(function(){ return null; });
      function tomar(i, x){ sal[i] = x; usado.push(x); }
      function buscar(f){ lista.forEach(function(a, i){ if(sal[i]) return; var c = L.filter(function(x){ return usado.indexOf(x) < 0 && f(x, a); }); c.sort(function(p, q){ return (p.e && p.e.fuera ? 1 : 0) - (q.e && q.e.fuera ? 1 : 0); }); if(c.length) tomar(i, c[0]); }); }
      buscar(function(x, a){ return x.nombres.indexOf(norma(a.nombre)) >= 0; });                                              /* 1 · mismo nombre */
      if(ind) buscar(function(x, a){ var i = ind.id(a.nombre); return !!i && i === ind.id(x.n); });                           /* 2 · mismo ejercicio de la biblioteca */
      var sueltos = lista.map(function(a, i){ return i; }).filter(function(i){ return !sal[i]; }), falt = L.filter(function(x){ return x.e && !x.e.fuera && usado.indexOf(x) < 0 && !Object.keys(x.pos).length; });
      if(sueltos.length === 1 && falt.length === 1 && corregido(falt[0].n, lista[sueltos[0]].nombre, ind)) tomar(sueltos[0], falt[0]);      /* 3 · salió uno, entró uno y es el mismo mal escrito */
      lista.forEach(function(a, i){
        var x = sal[i]; if(!x){ x = { e: null, n: a.nombre, nombres: [], pos: {}, orden: 1e6 }; L.push(x); }
        if(x.orden === 1e6){ x.orden = nO++; x.n = a.nombre; }
        x.nombres.push(norma(a.nombre)); x.pos[w] = a.k;
      });
    });
    var l = L.slice().sort(function(a, b){ return a.orden - b.orden; }).map(function(x){
      var v = x.e, ws = Object.keys(x.pos), r;
      if(!ws.length){ r = JSON.parse(JSON.stringify(v)); r.fuera = 1; return r; }
      r = { ei: v ? v.ei : nuevoId(), n: x.n }; if(x.pos[0]) r.k = x.pos[0];
      var w = {}, hayW = false; ws.forEach(function(s){ if(s !== '0' && x.pos[s] !== r.k){ w[s] = x.pos[s]; hayW = true; } }); if(hayW) r.w = w;
      if(v){
        var an = (v.antes || []).slice(); [0, 1, 2, 3].forEach(function(s){ var p = lugar(v, s); if(p && p !== lugar(r, s) && an.indexOf(p) < 0) an.push(p); });
        if(!hayW) an = an.filter(function(p){ return p !== r.k; }); if(an.length) r.antes = an;
      }
      return r;
    });
    var ejs = { v: 1, b: bloque, l: l };
    return valido && JSON.stringify(previo) === JSON.stringify(ejs) ? previo : ejs;
  }

  function hay(l){ return !!(l && (l.done || (l.kg != null && l.kg !== '') || (l.reps != null && l.reps !== ''))); }
  /* Fase 2 · doble lectura: primero la posición propia y después las anteriores. El nombre guardado con la carga manda: si es de otro ejercicio, no se muestra.
     visto: el nombre con que la app muestra el ejercicio esa semana (S2 a S4 no pasan por la traducción de S1, así que puede diferir de `n`)
     → { clave, carga, origen: 'propia' | 'anterior' | '' } */
  function leer(loads, base, ej, serie, visto){
    var pos = [lugar(ej, base.w)].concat(ej.antes || []).filter(Boolean), c0 = [base.w, base.d, base.b, pos[0], serie].join('|');
    for(var i = 0; i < pos.length; i++){
      var c = [base.w, base.d, base.b, pos[i], serie].join('|'), l = loads[c], nm = l && l.ex;
      if(hay(l) && (nm ? norma(nm) === norma(ej.n) || (visto && norma(nm) === norma(visto)) : i === 0)) return { clave: c, carga: l, origen: i ? 'anterior' : 'propia' };
    }
    return { clave: c0, carga: null, origen: '' };
  }
  return { posiciones: posiciones, indice: indice, corregido: corregido, actualizar: actualizar, leer: leer, lugar: lugar, norma: norma };
})();

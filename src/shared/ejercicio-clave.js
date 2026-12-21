/* =========================================================
   CLAVE ESTABLE DE LAS CARGAS · `ejs` (diseño: docs/contrato/clave-estable.md)
   Una carga se guarda por POSICIÓN (semana|día|bloque|exIdx|serie). Una nota arriba del ejercicio, o armar un biset, cambia la posición y el alumno deja de ver lo que
   anotó. Cada ejercicio recibe una identidad (`ei`) y el plan recuerda dónde están sus cargas:
     ejs = { v: 1, b: id del bloque, l: [{ ei, n: nombre, k: posición en S1, w: { semana: posición } si difiere, antes: [posiciones viejas], fuera: 1 si se quitó }] }
   Fase 1: `k` acompaña a la última versión exportada; la posición que deja pasa a `antes`. Sigue así si todavía no se pudo guardar el respaldo «antes-de-fase2».
   Fase 2 (o.fijo): `k` no se mueve más. El ejercicio guarda siempre en el mismo lugar y la app recibe la equivalencia en `claves` (src/shared/claves-cargas.js).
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
  function todas(e){ var o = (e.antes || []).slice(); if(e.k) o.push(e.k); Object.keys(e.w || {}).forEach(function(s){ o.push(e.w[s]); }); return o; }
  /* Fase 2 · posición GUARDADA de cada ejercicio. x.pos[w] es la que se ve hoy y pasa a ser la guardada:
       · quien ya tenía lugar lo conserva, salvo que otro haya guardado cargas ahí (posiciones movidas antes de la Fase 2): en ese caso toma una libre y la de antes queda en `antes`;
       · quien no tenía usa la que se ve si nadie la ocupó nunca; si no, una desde e100 (e42 a e99 son de los formatos abiertos).
     Dos ejercicios nunca comparten lugar en la misma semana. Deja en o.p la equivalencia { semana: { en pantalla: guardada } } */
  function fijar(L, o){
    var nuevas = [], n = 100, vivos = L.filter(function(x){ return Object.keys(x.pos).length; }), porSem = {};
    vivos.forEach(function(x){ x.vista = x.pos; x.pos = {}; x.mas = []; for(var w = 0; w < 4; w++) if(x.vista[w] == null && x.vista[0] != null && !o.propias[w]) x.vista[w] = x.vista[0]; });
    function repetido(x, w){ return vivos.some(function(y){ return y !== x && y.vista[w] != null && jpCl.corto(y.n) === jpCl.corto(x.n); }); }
    function ajena(p, x, w){ return L.some(function(y){ return y !== x && y.e && ((y.e.antes || []).indexOf(p) >= 0 || (y.e.fuera && !y.vista && todas(y.e).indexOf(p) >= 0)); }); }
    function ocupada(p, x, w){ return vivos.some(function(y){ return y !== x && (y.pos[w] === p || (y.pos[w] == null && y.e && y.vista[w] != null && lugar(y.e, w) === p)); }); }
    function virgen(p, x){ return nuevas.indexOf(p) < 0 && (o.reserva || []).indexOf(p) < 0 && !L.some(function(y){ return y !== x && ((y.e && todas(y.e).indexOf(p) >= 0) || Object.keys(y.pos).some(function(s){ return y.pos[s] === p; })); }); }
    function libre(x, w){
      var c = [x.pos[0], x.pos[1], x.pos[2], x.pos[3]].filter(function(p){ return p && !ocupada(p, x, w); })[0]; if(c) return c;
      if(!x.e && virgen(x.vista[w], x)) return x.vista[w];
      while(!virgen('e' + n, x)) n++; nuevas.push('e' + n); return 'e' + n;
    }
    [0, 1, 2, 3].forEach(function(w){
      var m = porSem[w] = {};
      vivos.concat().sort(function(a, b){ return (a.e ? 0 : 1) - (b.e ? 0 : 1); }).forEach(function(x){
        if(x.vista[w] == null) return; var p = x.e ? lugar(x.e, w) : '';
        if(p && ((ajena(p, x, w) && !repetido(x, w)) || vivos.some(function(y){ return y !== x && y.pos[w] === p; }))){ if(x.mas.indexOf(p) < 0) x.mas.push(p); p = ''; }
        x.pos[w] = p || libre(x, w); m[x.vista[w]] = x.pos[w];
      });
    });
    o.p = porSem;
  }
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
    if(o.fijo && valido) fijar(L, o);
    else if(o.fijo){ o.p = {}; [0, 1, 2, 3].forEach(function(w){ o.p[w] = {}; }); }      /* primera vez: cada uno guarda donde se ve, como hasta hoy */
    var l = L.slice().sort(function(a, b){ return a.orden - b.orden; }).map(function(x){
      var v = x.e, ws = Object.keys(x.pos), r;
      if(!ws.length){ r = JSON.parse(JSON.stringify(v)); r.fuera = 1; return r; }
      r = { ei: v ? v.ei : nuevoId(), n: x.n }; if(x.pos[0]) r.k = x.pos[0];
      var w = {}, hayW = false; ws.forEach(function(s){ if(s !== '0' && x.pos[s] !== r.k){ w[s] = x.pos[s]; hayW = true; } }); if(hayW) r.w = w;
      if(v && o.fijo){      /* lo que se sabe de otras semanas queda: si vuelven, sus cargas siguen ahí */
        if(!r.k && v.k) r.k = v.k;
        var w2 = {}, hay2 = false; [0, 1, 2, 3].forEach(function(s){ var p = x.pos[s] || lugar(v, s); if(s && p && p !== r.k){ w2[s] = p; hay2 = true; } }); delete r.w; if(hay2) r.w = w2;
        var a2 = (v.antes || []).slice(); x.mas.forEach(function(p){ if(a2.indexOf(p) < 0) a2.push(p); }); if(a2.length) r.antes = a2;
      } else if(v){
        var an = (v.antes || []).slice(); [0, 1, 2, 3].forEach(function(s){ var p = lugar(v, s); if(p && p !== lugar(r, s) && an.indexOf(p) < 0) an.push(p); });
        if(!hayW) an = an.filter(function(p){ return p !== r.k; }); if(an.length) r.antes = an;
      }
      return r;
    });
    var ejs = { v: 1, b: bloque, l: l };
    return valido && JSON.stringify(previo) === JSON.stringify(ejs) ? previo : ejs;
  }

  /* Fase 2 · lo que viaja al alumno en el bloque (formato: src/shared/claves-cargas.js). semanas: lo mismo que recibió actualizar; o.p: lo que dejó; propias: semanas con texto propio; otros: { semana: { en pantalla: nombre con que se exportaba antes } }. null si no hace falta nada */
  function claves(ejs, semanas, p, propias, otros){
    var out = {}, conOtro = {}, vivos = [], duenio = {}, cuenta = {}, nombres = {};
    [0, 1, 2, 3].forEach(function(w){
      var src = semanas[w] || (propias[w] ? [] : semanas[0] || []), m = {};
      src.forEach(function(a){
        var g = p[w][a.k] || a.k, e = ejs.l.filter(function(x){ return !x.fuera && lugar(x, w) === g; })[0]; if(g !== a.k) m[a.k] = g;
        if(!e) return; if(vivos.indexOf(e) < 0){ vivos.push(e); nombres[e.ei] = [e.n]; }
        var c = w + '|' + jpCl.corto(e.n); cuenta[c] = (cuenta[c] || 0) + 1;
        var ot = semanas[w] && otros && otros[w] && otros[w][a.k]; if(ot) conOtro[e.ei] = 1;
        [a.visto || a.nombre, ot].forEach(function(n){ if(n && !nombres[e.ei].some(function(z){ return jpCl.corto(z) === jpCl.corto(n); })) nombres[e.ei].push(n); });
        (duenio[g] = duenio[g] || {})[w] = e;
      });
      out[w] = m;
    });
    var P = {}, hayP = false, b0 = JSON.stringify(out[0]); [0, 1, 2, 3].forEach(function(w){ var s = JSON.stringify(out[w]); if(w ? s !== b0 : s !== '{}'){ P[w] = out[w]; hayP = true; } });
    var A = {}, N = {}, hayA = false, hayN = false;
    Object.keys(duenio).forEach(function(g){
      var ws = Object.keys(duenio[g]), unico = ws.every(function(w){ return duenio[g][w] === duenio[g][ws[0]]; });
      (unico ? ws.slice(0, 1) : ws).forEach(function(w){
        var q = unico ? g : w + '|' + g, e = duenio[g][w]; if(conOtro[e.ei]){ N[q] = nombres[e.ei]; hayN = true; }
        var an = (e.antes || []).filter(function(q){ return q !== g && !(unico ? ws : [w]).some(function(s){ return duenio[q] && duenio[q][s] && duenio[q][s] !== e; }); });      /* que el mismo ejercicio lo use en otra semana no molesta */
        if(!an.length || (unico ? ws : [w]).some(function(s){ return cuenta[s + '|' + jpCl.corto(e.n)] > 1; })) return;      /* en la misma semana, dos ejercicios con el mismo nombre corto: una posición vieja no se puede atribuir */
        A[q] = an; N[q] = nombres[e.ei]; hayA = true;
      });
    });
    var r = {}; if(hayP) r.p = P; if(hayA) r.antes = A; if(hayA || hayN) r.nombres = N;
    return hayP || hayA || hayN ? r : null;
  }
  return { posiciones: posiciones, indice: indice, corregido: corregido, actualizar: actualizar, claves: claves, lugar: lugar, norma: norma };
})();

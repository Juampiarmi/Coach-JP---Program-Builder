/* =========================================================
   DÓNDE ESTÁ CADA CARGA · `claves` (Fase 2 · docs/contrato/clave-estable.md) · Builder y app del alumno
   La clave guardada no cambia (semana|día|bloque|posición|serie). El Builder manda en el bloque, solo si hace falta:
     claves = { p: { semana: { posición en pantalla: posición guardada } }, antes: { posición: [posiciones viejas] }, nombres: { posición: [nombres con que se anotó] } }
     · p[0] vale para todas las semanas que no tengan la suya. Una posición que no figura es igual en pantalla y guardada.
     · antes / nombres: si la misma posición es de otro ejercicio en otra semana, la llave lleva la semana adelante («1|e0»).
   Nada se mueve, se copia ni se borra. Un bloque sin `claves` funciona como siempre.
   ========================================================= */
var jpCl = (function(){
  'use strict';
  /* el nombre como lo guarda la app con cada serie (regNombreCorto): sin «A1.» y sin el ÚLTIMO paréntesis. «Abducción (monster walk) (Banded Monster Walk)» se anota «Abducción (monster walk)» */
  function corto(s){ return plano(String(s || '').replace(/\s*\([^)]*\)\s*$/, '')); }
  function es(anotado, nombre){ var a = plano(anotado); return !!a && (a === corto(nombre) || a === plano(nombre)); }
  function plano(s){
    return String(s || '').replace(/^\s*[a-f]\d{1,2}\s*[.):\-]\s*/i, '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function pos(c, w, visto){ var m = c && c.p && (c.p[w] || c.p[0]); return (m && m[visto]) || visto; }
  function hay(l){ return !!(l && (l.done || (l.kg != null && l.kg !== '') || (l.reps != null && l.reps !== ''))); }
  function de(m, w, k){ return (m && (m[w + '|' + k] || m[k])) || []; }
  function nombreDe(loads, base, k, l){ var u = loads[base + k + '|1']; return (l && (l.ex || l.__ex)) || (u && (u.ex || u.__ex)) || ''; }      /* las micro-series (m1, d1) no llevan nombre: vale el de la serie 1 */
  /* doble lectura · posición donde está (o donde va) una serie: la propia; si está vacía, una vieja que tenga anotado ESTE ejercicio; si no, la propia. Corregir una serie vieja la corrige ahí mismo */
  function lugar(loads, c, w, base, k, serie){
    var an = c && c.antes ? de(c.antes, w, k) : []; if(!an.length || hay(loads[base + k + '|' + serie])) return k;
    var ns = de(c.nombres, w, k);
    for(var i = 0; i < an.length; i++){ var l = loads[base + an[i] + '|' + serie]; if(hay(l) && ns.some(function(n){ return es(nombreDe(loads, base, an[i], l), n); })) return an[i]; }
    return k;
  }
  /* nombre de una carga guardada: el del ejercicio de esa posición; si ya no hay ninguno, el que quedó anotado (con el título de hoy si es uno de los de hoy). mapa: { pre + posición: título } */
  function nombre(mapa, pre, k, l){
    if(mapa[pre + k]) return mapa[pre + k];
    var ex = (l && (l.ex || l.__ex)) || '', hit = ''; if(!ex) return '';
    Object.keys(mapa).some(function(q){ if(q.indexOf(pre) === 0 && es(ex, mapa[q])){ hit = mapa[q]; return true; } return false; });
    return hit || ex;
  }
  /* cargas de un bloque que no son de ningún ejercicio a la vista (uno que el coach sacó o cambió). vivas: posiciones guardadas de los ejercicios de hoy → claves completas */
  function sueltas(loads, c, w, base, vivas){
    if(!c) return [];
    return Object.keys(loads).filter(function(q){
      if(q.indexOf(base) !== 0 || !hay(loads[q])) return false; var r = q.slice(base.length).split('|');
      return vivas.indexOf(r[0]) < 0 && !vivas.some(function(v){ return lugar(loads, c, w, base, v, r[1]) === r[0]; });
    });
  }
  /* los nombres con que pudo quedar anotado un ejercicio, el de hoy primero ([] si tiene uno solo). Para lo que el teléfono guarda por nombre: última vez, marcas y PRs */
  function alias(dias, nombre){
    var r = []; (dias || []).some(function(d){ return ((d && d.blocks) || []).some(function(b){ var m = b && b.claves && b.claves.nombres; return !!m && Object.keys(m).some(function(q){ if(m[q].length > 1 && m[q].some(function(n){ return es(nombre, n) || corto(nombre) === corto(n); })){ r = m[q]; return true; } return false; }); }); });
    return r;
  }
  return { alias: alias, corto: corto, pos: pos, hay: hay, lugar: lugar, nombre: nombre, sueltas: sueltas };
})();

/* =========================================================
   v83 · IMPORTADOR DE SESIONES EN CUALQUIER FORMATO
   El constructor es uno solo: una sesión pegada tal cual se escribe en un mensaje («BLOQUE 1: ...», «WARM UP:», «A:», «D1:») entra entera, con EMOM, For Time,
   rondas, escaleras, trabajo acumulado, penalizaciones y escalado, sin pasar por «series x reps».
     · Solo actúa si el texto trae encabezados de bloque escritos así Y al menos un bloque que jpFormatoBloque reconoce como formato libre; si no, devuelve null
       y el importador de siempre hace su trabajo sin cambios.
     · Un bloque clásico dentro de esa sesión se lee con el importador de siempre (parsearImportacion sobre ese bloque).
     · El objetivo fisiológico y los coaching tips van a sus campos; notas, MODIFYING, penalizaciones y consignas quedan en la prescripción. Ningún renglón se pierde.
   ========================================================= */
(function(){
  'use strict';
  var RX_FASE = /^(?:warm\s*-?\s*up|entrada\s+en\s+calor|calentamiento|activaci[oó]n|movilidad|prep(?:aration|araci[oó]n)?|skill|strength|fuerza|gymnastics?|gimn[aá]sticos?|weightlifting|halterofilia|oly|met\s*-?\s*con|wod|acondicionamiento|conditioning|engine|finisher|cardio|accessor(?:y|ies)|accesorios?|core|zona\s+media|cool\s*-?\s*down|vuelta\s+a\s+la\s+calma|estiramientos?)$/i;
  function limpio(l){ return String(l || '').replace(/^[\s>#*_]+(?=\S)/, function(x){ return /[#*_>]/.test(x) ? '' : x; }).replace(/[*_]+\s*$/, '').replace(/\*\*/g, '').replace(/\s+$/, ''); }
  function sinEmoji(t){ try{ return (typeof impSinEmojiInicial === 'function' ? impSinEmojiInicial(t) : t).trim(); }catch(e){ return String(t).trim(); } }
  /* encabezado de bloque escrito a mano: { cod, tit, libre }. `libre` = no es un corchete, así que el importador clásico no lo abre (o lo abre a medias) */
  function cabecera(t, antesVacio){
    var m;
    if((m = /^bloque\s*(\d+|[a-h])?\s*(?:[:.\-–—·|]\s*(.*))?$/i.exec(t)) && (m[1] || m[2])) return { cod: '', num: m[1] || '', tit: (m[2] || '').trim(), libre: true };
    if((m = /^([A-H])\s*[:.)]\s*$/.exec(t))) return { cod: m[1], tit: '', libre: true };
    if((m = /^([A-H])\s*(?:[:)]|\s[-–—·]\s)\s*(\S.*)$/.exec(t)) && m[2].length <= 80) return { cod: m[1], tit: m[2].replace(/\s*:\s*$/, ''), libre: true };
    var base = t.replace(/\([^()]*\)/g, '').replace(/[\s:.]+$/, '').trim();
    if(RX_FASE.test(base) && (/:\s*$/.test(t) || (antesVacio && t === t.toUpperCase()))) return { cod: '', tit: t.replace(/\s*:\s*$/, ''), libre: true, fase: true };
    if((m = /^(?:\d+[.)]\s*)?\[\s*([^\]]+?)\s*\]\s*[:\-–—|]*\s*(.*)$/.exec(t))){
      if(/^(?:objetivo|coaching|tips?|cues?|notas?|pautas|pacing|escalado|estrategia|foco|nombre|directiva|claves?|consejos)/i.test(m[1])) return null;
      var gen = /^bloque\s*\d*$/i.test(m[1]); return { cod: '', tit: m[2] || (gen ? '' : m[1]), tag: m[1], libre: false };
    }
    return null;
  }
  var RX_OBJ = /^(?:objetivo\s+(?:fisiol[oó]gico|del\s+est[ií]mulo)|est[ií]mulo(?:\s+buscado)?|stimulus|intenci[oó]n\s+del\s+bloque)\s*(?::\s*(.*))?$/i;
  var RX_TIPS = /^(?:coaching(?:\s+tips?)?(?:\s*(?:&|y|\/)\s*(?:estrategia|cues?))?|tips?(?:\s*(?:&|y)\s*estrategia)?|cues?|estrategia|pautas?\s+t[eé]cnicas?|notas?\s+t[eé]cnicas?|notas?\s+(?:cl[ií]nicas?|de\s+prevenci[oó]n)|prevenci[oó]n)\s*(?::\s*(.*))?$/i;
  var RX_CORTA = /^(?:notas?|modifying|modifications?|modificaciones|escalado|scaling|scaled|penalizaci[oó]n[^:]*|penalty[^:]*|time\s*cap|target[^:]*|for\s*time|amrap.*|emom.*|e\d+m?om.*|every\s.*|\d+(?:\s*[-–]\s*\d+)?\s*(?:sets?|rounds?|rondas?|series?))\s*:?/i;

  function partes(lineas){
    var out = { items: [], objetivo: [], tips: [] }, k = 'items', vacio = false;
    lineas.forEach(function(l){
      var t = sinEmoji(limpio(l)), m;
      if(!t){ vacio = true; if(k === 'items') out.items.push(''); return; }
      if((m = RX_OBJ.exec(t)) && (m[1] != null || t.length < 40)){ k = 'objetivo'; if(m[1] && m[1].trim()) out.objetivo.push(m[1].trim()); vacio = false; return; }
      if((m = RX_TIPS.exec(t)) && (m[1] != null || t.length < 40)){ k = 'tips'; if(m[1] && m[1].trim()) out.tips.push(m[1].trim()); vacio = false; return; }
      /* después de un texto de coaching y un renglón en blanco, la prescripción puede seguir */
      if(k !== 'items' && vacio && (RX_CORTA.test(t) || /^[A-H]\d\s*[:.)]/.test(t))) k = 'items';
      vacio = false;
      out[k].push(k === 'items' ? limpio(l).trim() : t);
    });
    while(out.items.length && !out.items[0]) out.items.shift();
    while(out.items.length && !out.items[out.items.length - 1]) out.items.pop();
    out.items = out.items.filter(function(x, i, a){ return x || a[i - 1]; });
    return out;
  }
  function fase(tit, f){
    var t = String(tit || '').toLowerCase();
    if(/warm|calent|calor|activaci|movilidad|\bprep/.test(t)) return { f: 'warmup', m: 'calentamiento' };
    if(/met\s*-?\s*con|\bwod\b|acondicion|conditioning|engine|finisher|for\s*time|amrap|chipper/.test(t)) return { f: 'metcon', m: 'metcon' };
    /* v113: EMOM, intervalos, HIIT o Tabata sin nada de fuerza en el título son acondicionamiento (nunca «hipertrofia») */
    if(/\bemom\b|\be\d+m?om\b|\bintervalos?\b|\bhiit\b|tabata/.test(t) && !/fuerza|strength|clean|snatch|jerk|squat|deadlift|halter|weightlift|\boly\b|hipertrof/.test(t)) return { f: 'metcon', m: 'metcon' };
    if(/cardio|zona\s*2/.test(t)) return { f: 'cardio', m: 'metcon' };
    if(/\bcore\b|zona\s+media|abdominal/.test(t)) return { f: 'accessory', m: 'core' };
    if(/access|accesor|cool|vuelta a la calma|estiramiento/.test(t)) return { f: 'accessory', m: 'hipertrofia' };
    if(f && f.secciones.length && f.secciones.every(function(s){ return /^(?:fortime|amrap|chipper|tabata|onoff)$/.test(s.fmt) || s.k === 'puente'; })) return { f: 'metcon', m: 'metcon' };
    return { f: 'strength', m: /fuerza|strength|clean|snatch|jerk|squat|deadlift|halter|weightlift|oly/.test(t) ? 'fuerza' : 'hipertrofia' };
  }

  window.jpImportarLibre = function(texto){
    if(typeof jpFormatoBloque !== 'function') return null;
    var ls = String(texto || '').split(/\r?\n/), estrictos = ls.some(function(x){ return impMatchDiaEstricto(x); }), esDia = estrictos ? impMatchDiaEstricto : impMatchDia;
    var dias = [], dia = null, b = null, vacio = true, hayLibre = false, pre = [];
    ls.forEach(function(raw, i){
      var t = sinEmoji(limpio(raw)), d = t && esDia(String(raw).trim()), c;
      if(d){ dia = { num: d.num, titulo: d.titulo, foco: [], bloques: [], n: i }; dias.push(dia); b = null; vacio = true; return; }
      if(/^[\s\-=_*~#]{3,}$/.test(raw)){ vacio = true; return; }
      c = t && cabecera(t, vacio);
      if(c){
        /* «A:» y debajo «CLEANS»; «BLOQUE 1» y debajo «WARM UP:»: es el nombre del mismo bloque */
        if(c.fase && b && !b.tit && !b.lineas.some(function(x){ return x.trim(); })){ b.tit = c.tit; vacio = false; return; }
        if(!dia){ dia = { num: null, titulo: '', foco: [], bloques: [], n: i }; dias.push(dia); }
        b = { cod: c.cod, tit: c.tit, tag: c.tag || '', lineas: [], n: i, libre: c.libre }; dia.bloques.push(b); if(c.libre) hayLibre = true; vacio = false; return;
      }
      if(!t){ vacio = true; if(b) b.lineas.push(''); return; }
      vacio = false;
      if(!b){ if(dia) dia.foco.push(t); else pre.push(t); return; }
      b.lineas.push(raw);
    });
    if(!hayLibre || !dias.some(function(x){ return x.bloques.length; })) return null;
    var algunLibre = false;
    dias.forEach(function(dd){
      dd.bloques.forEach(function(x){
        /* sin título en la cabecera: el primer renglón en mayúsculas («CLEANS», «MET-CON») lo es */
        if(!x.tit){
          var k = 0; while(k < x.lineas.length && !x.lineas[k].trim()) k++;
          var p = sinEmoji(limpio(x.lineas[k] || '')), le = p.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, '');
          if(le.length >= 3 && p.length <= 70 && !/^\d/.test(p) && (le === le.toUpperCase() || RX_FASE.test(p.replace(/[\s:]+$/, ''))) && !RX_CORTA.test(p)){ x.tit = p.replace(/\s*:\s*$/, ''); x.lineas = x.lineas.slice(k + 1); }
        }
        x.p = partes(x.lineas); x.f = jpFormatoBloque(x.p.items, x.tit); if(x.f.libre) algunLibre = true;
      });
    });
    if(!algunLibre) return null;
    var avisos = [];
    if(pre.length) avisos.push('«' + pre[0].slice(0, 60) + (pre[0].length > 60 ? '…' : '') + '» está antes del primer bloque -- se guardó en el foco del día');
    var res = dias.map(function(dd, di){
      var bloques = [];
      dd.bloques.forEach(function(x){
        var tit = (x.cod ? x.cod + (x.tit ? ' · ' : '') : '') + x.tit, lineasUtiles = x.p.items.filter(Boolean);
        if(!lineasUtiles.length && !x.p.objetivo.length && !x.p.tips.length && !tit) return;
        if(!x.f.libre && lineasUtiles.length){
          /* bloque clásico: lo lee el importador de siempre, sobre este bloque solo */
          var r = parsearImportacion('[' + (x.tag || 'BLOQUE 1') + '] ' + tit + '\n' + x.lineas.join('\n'), true, true), bs = [];
          r.dias.forEach(function(q){ bs = bs.concat(q.bloques); });
          if(bs.length){ bs.forEach(function(q){ bloques.push(q); }); (r.avisos || []).forEach(function(a){ if(avisos.indexOf(a) < 0) avisos.push(a.replace(/^Línea \d+: /, '')); }); return; }
        }
        /* v113: «Acondicionamiento [EMOM]» -> título «Acondicionamiento» y badge «EMOM» (nunca corchetes pegados al título) */
        var et = typeof impEtiquetasTitulo === 'function' ? impEtiquetasTitulo(tit) : null; if(et && et.titulo) tit = et.titulo;
        var fm = fase(tit + (et && et.mod ? ' ' + et.mod.tag : ''), x.f), cierre = {};
        if(x.p.objetivo.length) cierre.objetivo = x.p.objetivo.join('\n');
        if(x.p.tips.length) cierre.tips = x.p.tips.map(function(l){ return typeof impNormTipLinea === 'function' ? impNormTipLinea(l) : l; }).join('\n');
        if(!lineasUtiles.length) avisos.push('El bloque «' + (tit || 'sin nombre') + '» no tiene prescripción');
        bloques.push({ fase: fm.f, modalidad: fm.m, titulo: tit, subtitulo: (et && et.mod && et.mod.lb) || undefined, items: x.p.items, cierre: (cierre.objetivo || cierre.tips) ? cierre : undefined, tag: x.cod || x.tag || 'BLOQUE ' + (bloques.length + 1), lb: (x.cod || x.tag || 'BLOQUE ' + (bloques.length + 1)).toUpperCase(), estado: 'ok', libre: true, _cerrado: true });
      });
      return { num: dd.num, titulo: dd.titulo, foco: (di === 0 ? pre : []).concat(dd.foco).join('\n').replace(/^\s*(?:foco|briefing)\s*:\s*/i, ''), bloques: bloques };
    });
    return { dias: res.filter(function(d){ return d.bloques.length || d.num || d.titulo; }), avisos: avisos, libre: true };
  };
})();

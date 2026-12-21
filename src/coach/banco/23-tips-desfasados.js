/* =========================================================
   TIPS DESFASADOS (v98) · window.JPTD
   Revisa sin IA, y sin guardar ningún campo nuevo, si el objetivo y los coaching tips de un bloque quedaron desfasados de sus ejercicios y su dosis
   (típico después de cambiar un ejercicio, la dosis o el género de la plantilla). Lo usa la vista previa del Banco:
     · «Actualizar tips desfasados» regenera con IA SOLO los bloques que esta revisión marca; los demás no se tocan;
     · después de cada respuesta de la IA se vuelve a revisar: si el texto nuevo sigue desfasado, se reintenta una vez y si no, queda el texto anterior.
   Las líneas propias del coach («NOTA DEL COACH: …», «NOTA DEL DÍA: …», «NOTA: …») no se revisan ni se reescriben: se conservan tal cual al final de los tips nuevos.
   Qué se marca (cada motivo es una frase corta para mostrarle al coach):
     · pautas de una estación que ya no está (A3 en un biset) o una estación sin pautas;
     · un implemento que el bloque no usa (barra, polea o mancuernas);
     · un RIR o un tempo que contradicen la dosis escrita;
     · concordancia de género (sentado / sentada) con la plantilla;
     · una pauta cortada a la mitad o un bloque de trabajo sin pautas.
   ========================================================= */
(function(){
  'use strict';
  var PB = window.__jpPB || {};
  function nz(s){ return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  var RX_EST = /^([A-F])(\d{1,2})[.):]\s*(.+)$/i;
  var RX_PROPIA = /^\s*(NOTA DEL COACH|NOTA DEL D[IÍ]A|NOTA)\s*:/i;
  var RX_COD = /^([A-F]\d{1,2})\s*·\s*/;
  var RX_CORTADA = /^(?:[A-F]\d{1,2}\s*·\s*)?[A-ZÁÉÍÓÚÑ][A-ZÁÉÍÓÚÑ \/&-]{2,40}:\s*$|\s\/\s*$/;
  var RX_ALTERNATIVA = /si no (hay|ten[eé]s)|alternativa|en lugar de|reemplaz|si est[aá] ocupad/i;

  function limpio(n){ return String(n || '').replace(/\s*\|.*$/, '').replace(/\s*\([^)]*\)\s*$/, '').trim(); }
  /* estaciones del bloque: A1 / A2 … o el ejercicio suelto, con el equipo de la biblioteca */
  function estaciones(b){
    var out = [];
    (b && b.items || []).forEach(function(l){ var m = RX_EST.exec(String(l).trim()); if(m) out.push({ codigo: m[1].toUpperCase() + m[2], nombre: limpio(m[3]) }); });
    if(!out.length){
      var f = (b && b.items || []).map(function(x){ return String(x).trim(); }).filter(function(x){ return x && !/^\d+\s*x/i.test(x) && !/^(rest|descanso)\b/i.test(x) && !/^-/.test(x); })[0];
      if(f) out.push({ codigo: '', nombre: limpio(f) });
    }
    return out.map(function(e){
      var ex = null; try{ ex = PB.exLib ? PB.exLib(e.nombre) : null; }catch(err){}
      e.equipo = ex && ex.equipo ? String(ex.equipo) : '';
      e.es = ex && ex.es ? ex.es : e.nombre;
      return e;
    });
  }
  function implementos(est){
    var t = nz(est.map(function(e){ return e.nombre + ' ' + e.es + ' ' + e.equipo; }).join(' | '));
    return {
      barra: /barra|barbell|multipower|smith|jalon|pulldown|lat pull|dominad|pull-?up|chin-?up|scott|predicador|peso muerto|deadlift|press militar|hip thrust|squat|sentadilla|bench press|clean|snatch|jerk|cargada|arranque|envion|trap bar/.test(t),
      polea: /polea|cable|cuerda|jalon|pulldown|lat pull|face pull|pallof|lenador|woodchopper|crossover/.test(t),
      mancuerna: /mancuerna|kettlebell|pesa rusa|disco/.test(t)
    };
  }
  function numerosRIR(txt){
    var out = [], rx = /RIR\s*(\d+(?:[.,]\d)?(?:\s*(?:-|–|a)\s*\d+)?)/g, m;      /* sin bandera i: «1 a 2» sí, la «A» de «A1» no */
    while((m = rx.exec(String(txt || '')))) String(m[1]).split(/[^0-9]+/).filter(Boolean).forEach(function(n){ out.push(parseInt(n, 10)); });
    return out;
  }
  function tempos(txt){ var out = [], rx = /Tempo\s*([0-9X]{4})/gi, m; while((m = rx.exec(String(txt || '')))) out.push(m[1].toUpperCase()); return out; }
  function lineas(t){ return String(t || '').split(/\r?\n/).map(function(l){ return l.trim(); }).filter(Boolean); }
  function propias(t){ return lineas(t).filter(function(l){ return RX_PROPIA.test(l); }); }
  function deTrabajo(b){
    if(!b || b.tipo !== 'list' || !(b.items || []).some(function(l){ return String(l).trim(); })) return false;
    if(b.modalidad === 'calentamiento' || b.category === 'warmup') return false;
    if(b.optional && b.category === 'metcon') return false;      /* cardio opcional: texto fijo del sistema */
    return true;
  }

  /* revisión de un bloque: { ok, motivos: [frases] }. ctx = { genero: 'm' | 'f' } */
  function revisar(b, ctx){
    ctx = ctx || {};
    var motivos = [], add = function(m){ if(motivos.indexOf(m) < 0) motivos.push(m); };
    if(!deTrabajo(b)) return { ok: true, motivos: [] };
    var est = estaciones(b), codigos = est.map(function(e){ return e.codigo; }).filter(Boolean);
    var todas = lineas(b.tips), revisables = todas.filter(function(l){ return !RX_PROPIA.test(l); });
    if(!revisables.length) return { ok: true, motivos: [] };      /* sin tips no hay nada desfasado (generarlos es otra acción: «Regenerar tips con IA») */
    /* estaciones */
    var conCodigo = {};
    revisables.forEach(function(l){ var m = RX_COD.exec(l); if(m){ conCodigo[m[1]] = 1; if(codigos.indexOf(m[1]) < 0) add('tiene pautas de ' + m[1] + ', que ya no está en el bloque'); } });
    if(codigos.length > 1 && Object.keys(conCodigo).length >= 2) codigos.forEach(function(c){ if(!conCodigo[c]) add('le faltan las pautas de ' + c); });      /* solo si los tips usan los códigos A1 / A2 en al menos dos estaciones */
    /* implementos (sin contar las líneas que proponen una alternativa) */
    /* los rótulos en mayúscula («GEMELO SENTADO:», «A1 · SET-UP:») nombran el ejercicio o el apartado: no cuentan para implementos ni género */
    var sinRotulo = function(l){ return l.replace(/^(?:[A-F]\d{1,2}\s*·\s*)?[A-ZÁÉÍÓÚÑ0-9][A-ZÁÉÍÓÚÑ0-9 \/&()·.-]{1,60}:\s*/, ''); };
    var imp = implementos(est.concat([{ nombre: String(b.titulo || '') + ' ' + (b.items || []).join(' '), es: '', equipo: '' }])), sinAlt = revisables.filter(function(l){ return !RX_ALTERNATIVA.test(l); }).map(sinRotulo).join('\n') + '\n' + String(b.objective || '');
    var nombres = est.map(function(e){ return e.nombre; }).concat(est.map(function(e){ return e.es; }));
    var sinNombres = sinAlt; nombres.forEach(function(n){ if(n) sinNombres = sinNombres.split(n).join(' '); });
    /* «gemelo sentado», «curl femoral acostado», «remo sentado»: el adjetivo es del ejercicio, no de quien entrena */
    var t = nz(sinNombres).replace(/\b(gemelos?|talones|remo|press|curl|femoral|encogimientos|elevacion(?:es)?|extension|abduccion|aduccion|crunch|banco|patada|jalon|cruce|pajaro|hip thrust|hiperextension(?:es)?)((?: [a-z0-9°]+){0,3}) (sentad[oa]s?|acostad[oa]s?|parad[oa]s?)\b/g, ' ');
    if(/\bbarra\b/.test(t) && !imp.barra && !imp.polea) add('nombra una barra y el bloque no usa barra');
    if(/\bpolea\b|\bcable\b/.test(t) && !imp.polea) add('nombra una polea y el bloque no usa polea');
    if(/\bmancuernas?\b/.test(t) && !imp.mancuerna && !imp.barra) add('nombra mancuernas y el bloque no las usa');
    /* RIR y tempo contra la dosis escrita (items y semanas) */
    var dosis = (b.items || []).join('\n') + '\n' + JSON.stringify(b.weekItems || '');
    var rDos = numerosRIR(dosis), rTip = numerosRIR(revisables.join('\n'));
    if(rDos.length && rTip.length){
      var lo = Math.min.apply(null, rDos), hi = Math.max.apply(null, rDos);
      if(rTip.some(function(n){ return n < lo || n > hi + 1; })) add('el RIR de los tips no coincide con la dosis (dosis RIR ' + lo + (hi > lo ? '-' + hi : '') + ')');
    }
    if(rDos.length && Math.min.apply(null, rDos) >= 1){
      var fallo = revisables.some(function(l){ var n = nz(l); return /al fallo/.test(n) && !/(nunca|sin|no|antes del?|lejos del?)\b[^.]{0,30}al fallo/.test(n); });
      if(fallo) add('pide ir al fallo y la dosis no llega a RIR 0');
    }
    var tDos = tempos(dosis), tTip = tempos(revisables.join('\n'));
    /* el tempo solo se compara si la dosis lo escribe (muchas plantillas lo guardan solo en las pautas: tempoANotas) */
    if(tDos.length && tTip.length && tTip.some(function(x){ return tDos.indexOf(x) < 0; })) add('el tempo de los tips no coincide con la dosis (' + tDos.filter(function(x, i){ return tDos.indexOf(x) === i; }).join(', ') + ')');
    /* género: adjetivos que se refieren a quien entrena (los nombres de los ejercicios ya se sacaron) */
    var g = String(ctx.genero || '').toLowerCase();
    if(g === 'f' && /\b(sentado|parado|acostado|recostado|tumbado|listo|cansado)\b/.test(t)) add('habla en masculino en una plantilla de mujer');
    if(g === 'm' && /\b(sentada|parada|acostada|recostada|tumbada|lista|cansada)\b/.test(t.replace(/\b(la|una) (pierna|rodilla|cadera|espalda|mano|barra|mancuerna)\b[^.]{0,20}/g, ' '))) add('habla en femenino en una plantilla de hombre');
    /* cortes */
    if(revisables.some(function(l){ return RX_CORTADA.test(l); })) add('tiene una pauta cortada a la mitad');
    return { ok: !motivos.length, motivos: motivos };
  }
  /* todos los bloques de una plantilla del Banco: [{ di, bi, titulo, motivos }] solo los desfasados */
  function revisarPlantilla(r){
    var out = [], ctx = { genero: r && (r.genero || (r.meta && r.meta.genero)) };
    (r && r.dias || []).forEach(function(d, di){ (d.bloques || []).forEach(function(b, bi){ var v = revisar(b, ctx); if(!v.ok) out.push({ di: di, bi: bi, titulo: b.titulo || '', motivos: v.motivos }); }); });
    return out;
  }
  /* tips nuevos de la IA + las líneas propias del coach que ya estaban (sin repetirlas) */
  function fusionar(nuevos, viejos){
    var keep = propias(viejos), base = lineas(nuevos).filter(function(l){ return !RX_PROPIA.test(l); });
    return base.concat(keep).join('\n');
  }
  /* contexto extra para el pedido a la IA: equipo real, dosis y género, para que no aparezcan cues que contradigan el bloque */
  function contexto(b, ctx){
    ctx = ctx || {};
    var est = estaciones(b), imp = implementos(est), L = [];
    L.push('EQUIPO REAL POR ESTACIÓN: ' + est.map(function(e){ return (e.codigo ? e.codigo + ' ' : '') + e.nombre + (e.equipo ? ' → ' + e.equipo.toLowerCase() : ''); }).join(' · '));
    var no = []; if(!imp.barra && !imp.polea) no.push('barra'); if(!imp.polea) no.push('polea'); if(!imp.mancuerna && !imp.barra) no.push('mancuernas');
    if(no.length) L.push('NO NOMBRES implementos que el bloque no usa: ' + no.join(', ') + '.');
    var rDos = numerosRIR((b.items || []).join('\n'));
    if(rDos.length) L.push('RIR DE LA DOSIS: ' + Math.min.apply(null, rDos) + (Math.max.apply(null, rDos) > Math.min.apply(null, rDos) ? '-' + Math.max.apply(null, rDos) : '') + '. No propongas otro RIR' + (Math.min.apply(null, rDos) >= 1 ? ' ni ir al fallo' : '') + '.');
    var g = String(ctx.genero || '').toLowerCase();
    if(g === 'f') L.push('Quien entrena es mujer: concordá en femenino (sentada, acostada, lista).');
    if(g === 'm') L.push('Quien entrena es hombre: concordá en masculino (sentado, acostado, listo).');
    return L.join('\n');
  }
  window.JPTD = { revisar: revisar, revisarPlantilla: revisarPlantilla, fusionar: fusionar, propias: propias, contexto: contexto, estaciones: estaciones, deTrabajo: deTrabajo, VER: 1 };
  PB.TD = window.JPTD;
})();

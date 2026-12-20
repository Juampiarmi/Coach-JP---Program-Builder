/* ============================================================
   BANCO · BLOQUES POR NIVEL (v94): motor y datos
   ------------------------------------------------------------
   Cada familia se escribe UNA vez en su nivel más alto (L3). L2 y L1 son solo las diferencias; las variantes (hombro, codo, lumbar, casa) cambian
   ejercicios, nunca suman series. Orden: nivel → variante (lesión o equipo) → fatiga acumulada (una serie menos y un RIR más).
   · Al insertarlo es un bloque común de texto: no hay campos nuevos en el plan ni claves nuevas en el navegador.
   · Cambiar de nivel un bloque ya puesto: solo se reemplaza lo que sigue igual a la plantilla. Lo que el coach editó queda y se informa antes de aplicar.
   · Peso muerto L3 (regla aprobada): toma el lugar de la bisagra más pesada de la semana, no se suma; el resto va a 48 h y con RIR 2 o más.
   La pantalla vive en src/coach/builder-bloques-nivel.js. API: window.JPBN.
   ============================================================ */
(function(){
  'use strict';
  if(window.JPBN) return;
  var NIV = { 3: 'Alto rendimiento', 2: 'Intermedio', 1: 'Desarrollo' };
  var NUCA = 'Extensión tríceps tras nuca a 2 manos', EN_BANCO = 'Apoyá las manos en un banco.';
  var ORD = { 1: 'primera', 2: 'segunda', 3: 'tercera', 4: 'cuarta' };

  /* ---------- datos ----------
     piso: RIR mínimo en S2 y S3 al ondular (regla del coach: estos bloques nunca bajan de RIR 1)
     slot: { ej, s (series), r (reps), lado, t (tempo), rir: [mín, máx], hace, cuidado, mas (frase que se suma a EJECUCIÓN), pausa (s hasta la estación siguiente) }
     slot con tramos: [{ s, r, et (etiqueta), rir, rest }]; el último es el volumen (el que pierde una serie con fatiga acumulada) */
  var FAM = [
    { id: 'HT-TRI-01', v: 1, piso: 1, grupo: 'Hombro/Tríceps', modalidad: 'hipertrofia', rest: 90,
      formato: 'Triserie', titulo: 'Triserie · Hombro y tríceps',
      objetivo: 'Mucho trabajo de hombro y tríceps en poco tiempo. El press va primero, fresco.',
      dosis: function(x){ return series(x) + ' Si en A1 perdés más de 2 reps, cerrá en la ' + ORD[x.slots.A1.s - 1] + '.'; },
      base: function(x){ return x.slots.A2.ej === NUCA && x.slots.A3 ? 'La cabeza larga del tríceps cruza el hombro: con el brazo arriba trabaja estirada. Por eso la extensión tras nuca va en el medio, antes de que las flexiones la agoten.' : ''; },
      slots: {
        A1: { ej: 'Press lateral alternado sentado', s: 4, r: '8-10', lado: 1, t: '2010', rir: [2, 2], hace: 'Espalda pegada al respaldo. Una mancuerna espera junto a la oreja mientras sube la otra.', cuidado: 'No arquees la espalda baja ni te inclines hacia un lado.' },
        A2: { ej: NUCA, s: 4, r: '10-12', t: '3110', rir: [1, 1], hace: 'Codos al techo. Bajá en 3 segundos y frená 1 abajo.', cuidado: 'No abras los codos ni levantes las costillas.' },
        A3: { ej: 'Flexiones diamante', s: 4, r: '8-15', t: '2010', rir: [1, 1], hace: 'Cuerpo en línea y codos cerca del torso.', cuidado: 'No hundas la cadera. Si molesta la muñeca, separá las manos.', ultima: 'hasta 8 reps más, manos en un banco. Cortá si se cae la cadera.' } },
      niveles: {
        2: { dosis: function(x){ return series(x) + ' Terminá cada una con ' + x.slots.A2.rir[0] + ' reps guardadas.'; },
          slots: { A1: { s: 3 }, A2: { s: 3, rir: [2, 2] }, A3: { ej: 'Flexiones cerradas para tríceps', s: 3, r: '8-12', rir: [2, 2], hace: 'Manos a ancho de hombros y codos cerca del torso. Si no llegás a 8, apoyá las manos en un banco.', cuidado: 'No hundas la cadera.', ultima: '' } } },
        1: { formato: 'Biset', titulo: 'Biset · Hombro y tríceps', objetivo: 'Aprender a empujar por encima de la cabeza y a extender el codo con control.',
          dosis: function(x){ var n = x.slots.A1.s; return 'Con ' + n + ' rondas alcanza para progresar. Subí el peso cuando llegues al máximo de reps en ' + (n === 2 ? 'las dos' : 'las tres') + '.'; },
          slots: {
            A1: { ej: 'Press de hombros sentado', s: 3, r: '10-12', lado: 0, rir: [3, 3], pausa: 30, hace: 'Espalda pegada al respaldo. Subí los dos brazos a la vez.', cuidado: 'No arquees la espalda baja.' },
            A2: { ej: 'Extensión tríceps polea alta con cuerda', s: 3, r: '12-15', t: '2010', rir: [3, 3], hace: 'Codos pegados al cuerpo. Extendé y separá la cuerda abajo.', cuidado: 'No lleves los codos hacia adelante.' },
            A3: null } } },
      variantes: {
        hombro: { lb: 'Cuidado hombro', rirMin: 2, objetivo: 'Hombro y tríceps sin empujar por encima de la cabeza.',
          slots: { A1: { ej: 'Elevaciones laterales con mancuernas', r: '12-15', lado: 0 }, A2: { ej: 'Patada de tríceps apoyado en banco', r: '12-15', lado: 1, t: '2010' }, A3: { ej: 'Flexiones cerradas para tríceps', r: '8-12', hace: 'Manos a ancho de hombros y codos cerca del torso. Si no llegás a 8, apoyá las manos en un banco.', cuidado: 'No hundas la cadera.', ultima: '' } } },
        codo: { lb: 'Cuidado codo', rirMin: 2, objetivo: 'Hombro y tríceps sin extensión profunda con carga.',
          slots: { A1: { ej: 'Press de hombros sentado', lado: 0, hace: 'Espalda pegada al respaldo. Subí los dos brazos a la vez.', cuidado: 'No arquees la espalda baja.' }, A2: { ej: 'Patada de tríceps apoyado en banco', r: '12-15', lado: 1, t: '2010' }, A3: { ej: 'Flexiones cerradas para tríceps', r: '8-12', hace: 'Manos a ancho de hombros y codos cerca del torso. ' + EN_BANCO, cuidado: 'No hundas la cadera.', ultima: '' } } },
        lumbar: { lb: 'Cuidado lumbar',
          slots: { A1: { ej: 'Press de hombros en máquina', lado: 0 }, A2: { ej: NUCA, t: '3110', hace: 'Sentado, con la espalda en el respaldo y los codos al techo. Bajá en 3 segundos y frená 1 abajo.', cuidado: 'No abras los codos ni levantes las costillas.' }, A3: { mas: EN_BANCO, ultima: '' } } },
        casa: { lb: 'Sin máquinas · Mancuernas', equipo: 1,
          slots: { A1: { r: '10-15', t: '3010', mas: 'Usá una silla firme.' }, A2: { ej: NUCA, r: '12-20', t: '3110', hace: 'Codos al techo. Bajá en 3 segundos y frená 1 abajo.', cuidado: 'No abras los codos ni levantes las costillas.' }, A3: { t: '3010' } } }
      } },

    { id: 'CAD-PM-01', v: 1, piso: 1, grupo: 'Cadera/Espalda', modalidad: 'fuerza', rest: 0,
      formato: 'Fuerza', titulo: 'Fuerza · Peso muerto', bisagra: true,
      objetivo: 'Fuerza máxima: una serie pesada bien hecha y después volumen con menos carga.',
      aprox: '8, 5 y 3 reps subiendo el peso, sin cansarte.',
      dosis: function(){ return 'El Top Set marca la carga del día; los back-off suman volumen lejos del fallo.'; },
      slots: { A: { ej: 'Peso muerto convencional', tramos: [{ s: 1, r: '3', et: 'Aclimatación RPE 7', rest: 120 }, { s: 1, r: '5', et: 'Top Set', rir: [1, 1], rest: 180 }, { s: 3, r: '6', et: 'Back-off -8%', rir: [2, 3], rest: 150 }],
        hace: 'Barra pegada a las tibias y espalda firme. Empujá el piso: cadera y hombros suben juntos.', cuidado: 'No redondees la espalda. Si la cadera sube primero, bajá la carga.' } },
      niveles: {
        2: { objetivo: 'Fuerza con la misma carga en todas las series y la misma técnica en todas.', aprox: '8 y 5 reps subiendo el peso, sin cansarte.',
          dosis: function(x){ var t = volumen(x.slots.A); return 'Con carga fija es más fácil progresar. Subí 2,5 kg cuando las ' + t.s + ' salgan con ' + t.rir[0] + ' reps guardadas.'; },
          slots: { A: { tramos: [{ s: 1, r: '5', et: 'Aclimatación RPE 6', rest: 90 }, { s: 3, r: '6', et: 'Carga fija', rir: [2, 2], rest: 150 }] } } },
        1: { titulo: 'Fuerza · Bisagra de cadera', objetivo: 'Aprender a llevar la cadera atrás con la espalda firme, antes de usar barra.', aprox: '',
          dosis: function(x){ var t = volumen(x.slots.A); return t.s + ' series con ' + t.rir[0] + ' reps guardadas dejan margen para practicar. Primero la técnica, después el peso.'; },
          slots: { A: { ej: 'Peso muerto rumano con mancuernas', tramos: [{ s: 3, r: '8-10', t: '3010', rir: [3, 3], rest: 120 }], hace: 'Rodillas apenas flexionadas. Llevá la cadera atrás y bajá las mancuernas pegadas a las piernas.', cuidado: 'No redondees la espalda: bajá solo hasta donde la mantengas firme.' } } } },
      variantes: {
        lumbar: { lb: 'Cuidado lumbar', titulo: 'Fuerza · Hip thrust', sinBisagra: true, todos: true, objetivo: 'Fuerza de cadera sin cargar la espalda baja.', aprox: '8 y 5 reps subiendo el peso, sin cansarte.',
          dosis: function(x){ var t = volumen(x.slots.A); return t.s + ' series con ' + t.rir[0] + ' reps guardadas. Subí el peso cuando todas lleguen a 8 reps.'; },
          slots: { A: { ej: 'Hip thrust en multipower', tramos: [{ s: 3, r: '6-8', rir: [2, 2], rest: 150 }] } } }
      } }
  ];
  function series(x){ var n = x.slots.A1.s; return n + ' series de hombro y ' + (n * (x.slots.A3 ? 2 : 1)) + ' de tríceps.'; }
  function volumen(sl){ return sl.tramos[sl.tramos.length - 1]; }

  /* ---------- helpers ---------- */
  function clon(o){ var r = {}; Object.keys(o || {}).forEach(function(k){ r[k] = o[k]; }); return r; }
  function plano(s){ return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function nz(s){ return plano(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function sinIngles(s){ return plano(s).replace(/\s*\([^)]*\)\s*$/, ''); }
  function familia(id){ return FAM.filter(function(f){ return f.id === id; })[0] || null; }
  function lista(){ try{ return S.exercises || []; }catch(e){ return []; } }
  function enLib(n){ var Q = window.JPQ; try{ return (Q && Q.enLibreria(sinIngles(n), lista())) || null; }catch(e){ return null; } }
  function txRir(r){ return 'RIR ' + (r[0] === r[1] ? r[0] : r[0] + '-' + r[1]); }
  /* v95: el porqué y la base pueden ser texto con {s} (series de la primera estación), {rir} (su RIR) y {rmax} (su tope de reps) */
  function txt(v, x){
    if(typeof v === 'function') return v(x); if(!v) return '';
    var c = Object.keys(x.slots)[0], sl = x.slots[c] || {}, u = sl.tramos ? volumen(sl) : sl, rm = String(u.r || '').match(/\d+/g);
    return String(v).replace(/\{s\}/g, u.s).replace(/\{rir\}/g, u.rir ? u.rir[0] : '').replace(/\{rmax\}/g, rm ? rm[rm.length - 1] : '');
  }

  /* ---------- nivel → variante → fatiga ---------- */
  function resolver(o){
    var F = familia(o.fam), n = +o.nivel || 3, N = (F && F.niveles[n]) || {}, V = (F && o.variante && F.variantes[o.variante]) || null; if(!F) return null;
    var x = { fam: F, nivel: n, variante: V ? o.variante : '', fatiga: !!o.fatiga, slots: {} }, capas = [F, N].concat(V ? [V] : []);
    ['titulo', 'formato', 'objetivo', 'aprox', 'dosis', 'base'].forEach(function(k){ capas.forEach(function(c){ if(c[k] !== undefined) x[k] = c[k]; }); });
    if(V && n === 1 && N.objetivo && !V.sinBisagra) x.objetivo = V.objetivo || N.objetivo;
    Object.keys(F.slots).forEach(function(c){
      var dn = (N.slots || {})[c], dv = V && V.slots ? V.slots[c] : null;
      if(dn === null) return;      /* ese nivel no lleva esta estación: ninguna variante la vuelve a sumar */
      var sl = Object.assign(clon(F.slots[c]), dn || {}), s = sl.s, rep = sl.r;
      if(dv){
        if(dv.ej && dv.ej !== sl.ej && !dv.hace){ delete sl.hace; delete sl.cuidado; }      /* ejercicio nuevo: pautas cortas del Banco */
        sl = Object.assign(sl, dv); sl.s = s;      /* una variante nunca cambia las series */
        if(n === 1 && !dv.r) sl.r = rep;
        if(n === 1 && !/por lado/.test(sl.ej) && sl.lado && sl.ej === 'Press de hombros sentado') sl.lado = 0;
      }
      if(sl.tramos) sl.tramos = sl.tramos.map(clon);
      if(V && V.rirMin && sl.rir) sl.rir = sl.rir.map(function(v){ return Math.max(v, V.rirMin); });
      x.slots[c] = sl;
    });
    if(x.fatiga) Object.keys(x.slots).forEach(function(c){
      var sl = x.slots[c], mas = function(t){ if(t.rir) t.rir = t.rir.map(function(v){ return v + 1; }); };
      sl.ultima = '';      /* con fatiga acumulada no hay técnica de intensidad */
      if(sl.tramos){ sl.tramos.forEach(mas); volumen(sl).s--; } else { mas(sl); sl.s--; }
    });
    return x;
  }
  function pautas(sl, variante){
    var h = sl.hace, c = sl.cuidado;
    if(!h || !c){
      var ex = enLib(sl.ej), L = []; try{ L = (ex && window.CoachAuto) ? window.CoachAuto.tipsBanco(ex, { ath: null, corto: true }) : []; }catch(e){}
      L.forEach(function(l){ var m = /^(EJECUCIÓN|SET-UP|CUIDADO)[^:]*:\s*(.+)$/.exec(l); if(!m) return; if(m[1] === 'CUIDADO') c = c || m[2]; else h = h || m[2]; });
    }
    if(sl.mas === EN_BANCO) h = String(h || '').replace(/\s*Si no llegás a 8, apoyá las manos en un banco\./, '');      /* ya va siempre en el banco: no se repite */
    if(variante === 'casa') h = String(h || '').replace('un banco', 'una silla firme');
    return { hace: plano((h || 'Movimiento controlado y rango completo.') + (sl.mas ? ' ' + sl.mas : '')), cuidado: c || 'Si algo molesta, cortá la serie y avisale a tu coach.' };
  }
  /* bloque de texto listo para el plan: { titulo, category, modalidad, items, tips, objective } */
  function armar(o){
    var x = resolver(o); if(!x) return null;
    var cs = Object.keys(x.slots), multi = cs.length > 1, it = [], tp = [], F = x.fam;
    if(x.aprox) tp.push('SERIES DE APROXIMACIÓN: ' + x.aprox);
    tp.push('POR QUÉ ESTA CANTIDAD DE SERIES: ' + txt(x.dosis, x));
    cs.forEach(function(c){
      var sl = x.slots[c], pre = multi ? c + ' · ' : '', pa = pautas(sl, x.variante);
      it.push((multi ? c + '. ' : '') + sl.ej);
      if(sl.tramos) sl.tramos.forEach(function(t){ it.push([t.s + 'x' + t.r + (t.et ? ' (' + t.et + ')' : ''), t.t ? 'Tempo ' + t.t : '', t.rir ? txRir(t.rir) : '', t.rest ? 'Rest ' + t.rest + 's' : ''].filter(Boolean).join(' | ')); });
      else it.push([sl.s + 'x' + sl.r + (sl.lado ? ' por lado' : ''), sl.t ? 'Tempo ' + sl.t : '', sl.rir ? txRir(sl.rir) : '', sl.pausa ? 'Rest ' + sl.pausa + 's' : ''].filter(Boolean).join(' | '));
      tp.push(pre + 'EJECUCIÓN: ' + pa.hace); tp.push(pre + 'CUIDADO: ' + pa.cuidado);
      if(sl.ultima) tp.push((F.fmt === 2 ? pre + 'ÚLTIMA ' + (multi ? 'RONDA' : 'SERIE') : 'ÚLTIMA RONDA') + ': ' + (x.variante === 'casa' ? sl.ultima.replace('un banco', 'una silla firme') : sl.ultima));
    });
    if(multi){
      it.push('Rest ' + F.rest + 's');
      var p = x.slots[cs[0]].pausa, nom = cs.slice(0, -1).join(', ') + ' y ' + cs[cs.length - 1];
      tp.push('TRANSICIÓN: ' + (p ? p + ' s entre ' + nom : nom + ' sin pausa') + '; ' + F.rest + ' s al cerrar la ronda.');
    }
    var bc = txt(x.base, x); if(bc) tp.push('BASE CIENTÍFICA: ' + bc);
    return { titulo: x.titulo, category: 'strength', modalidad: F.modalidad, items: it, tips: tp.join('\n'), objective: x.objetivo };
  }
  function nombre(o){
    var x = resolver(o); if(!x) return '';
    var lv = x.variante && x.fam.variantes[x.variante].todos ? 'L1 a L3' : 'L' + x.nivel, lb = x.variante ? x.fam.variantes[x.variante].lb : 'Estándar';
    if(x.fam.fmt === 2) return [lv, x.fam.titulo, lb].join(' · ') + (x.fatiga ? ' · Fatiga acumulada' : '');      /* v95: el título base distingue dos familias del mismo grupo y formato */
    return [lv, x.fam.grupo, x.formato, lb].join(' · ') + (x.fatiga ? ' · Fatiga acumulada' : '');
  }
  function ejercicios(o){ var x = resolver(o); return x ? Object.keys(x.slots).map(function(c){ return { c: c === 'A' ? '' : c, ej: x.slots[c].ej }; }) : []; }
  function totalSeries(o){ var x = resolver(o), n = 0; Object.keys(x.slots).forEach(function(c){ var sl = x.slots[c]; n += sl.tramos ? sl.tramos.reduce(function(a, t){ return a + t.s; }, 0) : sl.s; }); return n; }

  /* ---------- el alumno: nivel, variante sugerida y avisos ---------- */
  function nivelDe(ath){ var n = nz(ath && ath.nivel); return /^avanzad/.test(n) ? 3 : (/^(?:inicial|principiante)/.test(n) ? 1 : 2); }
  function avisos(o, ath){
    var out = []; if(!ath) return out;
    var f = null; try{ f = window.JPQ.cuidado(ath, '', lista()); }catch(e){}
    var G = window.CoachGestion;
    ejercicios(o).forEach(function(e){
      var x = enLib(e.ej), r = (f && x) ? f(x) : null, tag = (e.c ? e.c + ' · ' : '') + e.ej;
      if(r && r.prohibido) out.push({ k: 'prohibido', ej: e.ej, t: tag + ': está en los prohibidos de su ficha («' + r.prohibido + '»).' });
      else if(r && r.zonas.length) out.push({ k: 'zona', ej: e.ej, zonas: r.zonas, t: tag + ': carga una zona lesionada de su ficha (' + r.zonas.join(', ') + ').' });
      /* v95: un ejercicio sin máquina se mira solo por su implemento (la sede «casa» no tiene camilla, pero el curl con deslizadores no la usa) */
      var xs = x && !/maquina|polea|multipower/.test(nz(x.equipo)) ? { equipo: x.equipo, es: '', en: '' } : x;
      try{ if(x && x.equipo && G && typeof G.sedeOk === 'function' && !G.sedeOk(ath, xs)) out.push({ k: 'sede', ej: e.ej, t: tag + ': su sede no tiene el equipo (' + x.equipo.toLowerCase() + ').' }); }catch(e2){}
    });
    return out;
  }
  /* la variante con menos avisos; sin lesiones ni avisos, la estándar */
  function sugerir(fam, nivel, ath){
    var F = familia(fam), Z = {}, mejor = null; if(!F || !ath) return '';
    try{ (ath.tags || []).forEach(function(t){ zonasDeTag(t).forEach(function(z){ Z[z] = 1; }); }); }catch(e){}
    [''].concat(Object.keys(F.variantes)).forEach(function(v){
      var V = v ? F.variantes[v] : null, zs = V ? (V.zonas || (V.equipo ? [] : [v])) : [], toca = zs.some(function(z){ return Z[z]; });
      var n = avisos({ fam: fam, nivel: nivel, variante: v }, ath).length * 4 - (toca ? 2 : 0) + (V && !V.equipo && !toca ? 1 : 0);      /* a igual cantidad de avisos gana la que cuida su lesión; una variante de lesión no se elige porque sí */
      if(!mejor || n < mejor.n) mejor = { variante: v, n: n };
    });
    return mejor.variante;
  }

  /* ---------- peso muerto L3: la bisagra más pesada de la semana ---------- */
  var DOW = { lun: 0, mar: 1, mie: 2, jue: 3, vie: 4, sab: 5, dom: 6 };
  /* 2 = bisagra pesada (peso muerto y parientes: cuenta para el reemplazo y las 48 h); 1 = otro trabajo de cadena posterior con carga (solo se mira el RIR); 0 = no cuenta */
  function bisagraDe(n){
    var x = enLib(n), t = x ? nz(x.es + ' ' + (x.en || '')) : ''; if(!x || x.patron !== 'Cadera dominante' || /swing|balanceo|salto|jump|banda/.test(t)) return 0;
    return /peso muerto|deadlift|buenos dias|good morning|rack pull|(clean|snatch) pull/.test(t) ? 2 : (/hip thrust/.test(t) || (x.riesgo || []).indexOf('lumbar') >= 0 ? 1 : 0);
  }
  /* ejercicios de un bloque de texto, con letra (A1, A2) o sueltos, con la dosis debajo o en el mismo renglón */
  function ejsDe(items){
    var P = partir(items), out = [], act = null;
    if(P.multi) return P.orden.map(function(c){ var m = /^(.+?)\s+(?:[—–|]\s+|(?=\d+\s*[x×]))(.+)$/.exec(P.G[c].nombre); return { nombre: m ? m[1] : P.G[c].nombre, lineas: (m ? [m[2]] : []).concat(P.G[c].lineas) }; });
    (items || []).map(plano).filter(Boolean).forEach(function(l){
      var t = l.replace(/^[-•*]\s*/, ''), m = /^(.+?)\s*(?:[—–|:]\s+|\s(?=\d+\s*[x×]))(.+)$/.exec(t), n = m ? m[1] : t;
      if(/[a-záéíóúñ]{4}/i.test(n) && !/^\d|^(?:rest|descanso|nota|tempo)\b/i.test(n) && enLib(n)){ act = { nombre: n, lineas: m ? [m[2]] : [] }; out.push(act); }
      else if(act) act.lineas.push(l);
    });
    return out;
  }
  function bisagras(p){
    var out = [];
    ((p && p.dias) || []).forEach(function(d, di){
      (d.bloques || []).forEach(function(b){
        if(!b || b.tipo !== 'list' || b.modalidad === 'calentamiento' || (b.category === 'warmup' && !b.modalidad && !/\b(?:RIR|RPE)\b/i.test((b.items || []).join(' ')))) return;
        var g = ejsDe(b.items);
        g.forEach(function(e){
          var tipo = bisagraDe(e.nombre); if(!tipo) return;
          var tx = (e.lineas || []).join('\n'), reps = [], rir = [], m, rx = /\d+\s*[x×]\s*(\d+)/gi, rr = /\bRIR\s*(\d+)/gi;
          while((m = rx.exec(tx))) reps.push(+m[1]);
          while((m = rr.exec(tx))) rir.push(+m[1]);
          out.push({ dia: di, bid: b.id, pesada: tipo === 2, ej: sinIngles(e.nombre), solo: g.length === 1, reps: reps.length ? Math.min.apply(null, reps) : 99, rir: rir.length ? Math.min.apply(null, rir) : null, dow: DOW[nz(d.short).slice(0, 3)] });
        });
      });
    });
    return out;
  }
  function masPesada(a, b){ return a.reps - b.reps || (a.rir == null ? 9 : a.rir) - (b.rir == null ? 9 : b.rir); }
  /* qué pasa en la semana si entra este bloque. { aplica, reemplaza, bloqueado, avisos: [texto] }; bid: el propio bloque cuando se cambia de nivel */
  function revisarSemana(o, p, dia, bid){
    var F = familia(o.fam), V = F && F.variantes[o.variante], r = { aplica: !!(F && F.bisagra && !(V && V.sinBisagra)), reemplaza: null, bloqueado: '', avisos: [] };
    if(!r.aplica) return r;
    var B = bisagras(p), propio = B.filter(function(x){ return x.bid === bid; })[0], otras = B.filter(function(x){ return x.bid !== bid; }).sort(masPesada), destino = dia;
    var pes = otras.filter(function(x){ return x.pesada; });
    if(+o.nivel === 3 && pes.length){
      var h = pes[0], lug = h.ej + ' (Día ' + (h.dia + 1) + ')';
      if(bid){ if(!propio || masPesada(h, propio) <= 0) r.bloqueado = 'En la semana ya hay una bisagra igual o más pesada: ' + lug + '. El peso muerto L3 la reemplaza, no se suma: sacala o bajala antes.'; }
      else if(h.solo){ r.reemplaza = h; destino = h.dia; otras = otras.filter(function(x){ return x !== h; }); }
      else r.bloqueado = lug + ' es la bisagra más pesada de la semana y comparte bloque con otros ejercicios. Sacala de ese bloque antes de sumar el peso muerto L3.';
    }
    if(r.bloqueado) return r;
    var dd = (p.dias[destino] || {}), w = DOW[nz(dd.short).slice(0, 3)];
    otras.forEach(function(x){
      var q = [], n = p.dias.length;
      if(!x.pesada){ /* hip thrust y similares: alcanza con el RIR */ }
      else if(x.dia === destino) q.push('va el mismo día');
      else if(w != null && x.dow != null){ var dif = Math.abs(w - x.dow); if(Math.min(dif, 7 - dif) < 2) q.push('queda a menos de 48 h'); }
      else if(Math.abs(x.dia - destino) === 1 || (n > 2 && Math.abs(x.dia - destino) === n - 1)) q.push('es la sesión de al lado: dejá 48 h');
      if(x.rir != null && x.rir < 2) q.push('tiene RIR ' + x.rir + ' y va con RIR 2 o más');
      if(x.rir == null) q.push('no dice el RIR: va con 2 o más');
      if(q.length) r.avisos.push(x.ej + ' (Día ' + (x.dia + 1) + '): ' + q.join('; ') + '.');
    });
    return r;
  }

  /* ---------- reconocer un bloque y cambiarle el nivel sin pisar lo editado ---------- */
  function partir(items){
    var G = {}, orden = [], cierre = '', act = null, multi = (items || []).some(function(l){ return /^\s*[A-F]\d\s*[.)]/.test(l); });
    (items || []).map(plano).filter(Boolean).forEach(function(l){
      var m = /^([A-F]\d)\s*[.)]\s*(.+)$/.exec(l);
      if(m){ act = m[1]; orden.push(act); G[act] = { nombre: m[2], lineas: [] }; return; }
      if(!multi && !act){ act = 'A'; orden.push(act); G.A = { nombre: l, lineas: [] }; return; }
      if(multi && /^(?:Rest|Descanso)\b/i.test(l) && act === orden[orden.length - 1]){ cierre = l; return; }
      if(act) G[act].lineas.push(l);
    });
    return { G: G, orden: orden, cierre: cierre, multi: multi };
  }
  function mismoSlot(a, b){ return !!a && !!b && nz(sinIngles(a.nombre)) === nz(sinIngles(b.nombre)) && nz(a.lineas.join('|')) === nz(b.lineas.join('|')); }
  function rotulo(l){ var m = /^([^:]{3,60}):/.exec(l); return nz(m ? m[1] : l); }
  function partirTips(t){ return String(t || '').split('\n').map(plano).filter(Boolean).map(function(l){ var k = rotulo(l), m = /^([a-f]\d) ·/.exec(k); return { k: k, l: l, c: m ? m[1].toUpperCase() : (k === 'ultima ronda' ? 'A3' : '') }; }); }
  var COMBOS = null;
  function combos(){
    if(COMBOS) return COMBOS;
    var L = [];
    FAM.forEach(function(F){ [3, 2, 1].forEach(function(n){ [''].concat(Object.keys(F.variantes)).forEach(function(v){ [false, true].forEach(function(f){ var o = { fam: F.id, nivel: n, variante: v, fatiga: f }, b = armar(o), p = partir(b.items); L.push({ o: o, b: b, p: p, t: partirTips(b.tips), ns: p.orden.map(function(k){ return nz(sinIngles(p.G[k].nombre)); }) }); }); }); }); });
    return (COMBOS = L);
  }
  /* de qué plantilla salió el bloque, comparando su texto (no se guarda ninguna marca): tiene que conservar al menos la mitad de las estaciones y algo más de la plantilla */
  function reconocer(b){
    if(!b || b.tipo !== 'list' || !Array.isArray(b.items) || !b.items.length) return null;
    var P = partir(b.items), tips = partirTips(b.tips).map(function(x){ return nz(x.l); }), mejor = null, ns = P.orden.map(function(k){ return nz(sinIngles(P.G[k].nombre)); });
    combos().forEach(function(c){
      if(!c.ns.some(function(n){ return ns.indexOf(n) >= 0; })) return;      /* v95: con 26 familias se descarta rápido la que no comparte ningún ejercicio */
      var cs = c.p.orden, ig = cs.filter(function(k){ return mismoSlot(P.G[k], c.p.G[k]); }).length; if(!ig || ig * 2 < cs.length || P.multi !== c.p.multi) return;
      var t = c.t, it = t.filter(function(x){ return tips.indexOf(nz(x.l)) >= 0; }).length;
      var extra = (nz(b.titulo) === nz(c.b.titulo) ? 1 : 0) + (nz(b.objective) === nz(c.b.objective) ? 1 : 0) + (it * 2 >= t.length ? 1 : 0);
      if(!extra) return;
      var pts = ig * 10 - Math.abs(cs.length - P.orden.length) * 5 + extra * 3 + it;
      if(!mejor || pts > mejor.pts) mejor = { pts: pts, o: c.o, b: c.b };
    });
    return mejor ? { o: mejor.o, b: mejor.b } : null;
  }
  /* el piso no depende de la dosis: alcanza con que conserve la mitad de los ejercicios de la plantilla y un texto que solo tienen estos bloques: el objetivo, el porqué de las series o la base científica (las pautas de ejecución las comparte el Banco y no cuentan) */
  function pisoRir(b){
    var R = reconocer(b); if(R) return familia(R.o.fam).piso || 0;
    if(!b || b.tipo !== 'list' || !Array.isArray(b.items) || !b.items.length) return 0;
    var P = partir(b.items), ns = P.orden.map(function(k){ return nz(sinIngles(P.G[k].nombre)); }), tips = partirTips(b.tips).map(function(x){ return nz(x.l); }), p = 0;
    combos().some(function(c){
      var cs = c.p.orden, ig = c.ns.filter(function(n){ return ns.indexOf(n) >= 0; }).length; if(!ig || ig * 2 < cs.length || ig * 2 < ns.length) return false;
      if(nz(b.objective) !== nz(c.b.objective) && !c.t.some(function(x){ return /^(?:por que|base cientifica)/.test(x.k) && tips.indexOf(nz(x.l)) >= 0; })) return false;
      p = familia(c.o.fam).piso || 0; return true;
    });
    return p;
  }
  /* devuelve el bloque como quedaría y qué cambia / qué queda. No escribe nada */
  function proponer(b, destino){
    var R = reconocer(b), N = armar(destino); if(!R || !N) return null; var pA = familia(R.o.fam).piso, pN = familia(destino.fam).piso;
    var O = R.b, out = { titulo: b.titulo, objective: b.objective }, cambia = [], queda = [], pb = partir(b.items), po = partir(O.items), pn = partir(N.items);
    [['titulo', 'Título'], ['objective', 'Objetivo']].forEach(function(f){
      if(nz(b[f[0]]) === nz(O[f[0]])){ if(nz(N[f[0]]) !== nz(b[f[0]])) cambia.push(f[1]); out[f[0]] = N[f[0]]; } else queda.push(f[1]);
    });
    var tuyo = {}, fin = {}, orden = pn.orden.slice(); pb.orden.forEach(function(c){ if(orden.indexOf(c) < 0) orden.push(c); }); orden.sort();
    orden.forEach(function(c){
      var sb = pb.G[c], so = po.G[c], sn = pn.G[c], rot = c === 'A' ? 'Ejercicio' : c;
      if(sb && !mismoSlot(sb, so)){ tuyo[c] = 1; fin[c] = sb; queda.push(rot + ' · ' + sinIngles(sb.nombre)); return; }
      if(!sb && so){ if(sn){ tuyo[c] = 1; queda.push(rot + ' sigue sin estar'); } return; }
      if(sn){ fin[c] = sn; if(!mismoSlot(sb, sn)) cambia.push((sb ? '' : 'Suma ') + rot + ' · ' + sn.nombre + (sn.lineas.length ? ': ' + sn.lineas.map(function(l){ return l.split(' | ')[0]; }).join(' + ') : '')); }
      else if(sb) cambia.push('Sale ' + rot + ' · ' + sinIngles(sb.nombre));
    });
    var cs = orden.filter(function(c){ return fin[c]; });
    out.items = []; cs.forEach(function(c){ out.items.push((c === 'A' ? '' : c + '. ') + fin[c].nombre); [].push.apply(out.items, fin[c].lineas); });
    if(cs.length > 1 || (cs[0] && cs[0] !== 'A')){ var ci = nz(pb.cierre) === nz(po.cierre) ? pn.cierre : pb.cierre; if(nz(pb.cierre) !== nz(po.cierre)) queda.push('Descanso de la ronda'); if(ci) out.items.push(ci); }
    /* tips: los de una estación siguen a su estación; el resto, renglón por renglón */
    var tb = partirTips(b.tips), to = partirTips(O.tips), tn = partirTips(N.tips), res = [], usados = {}, busca = function(L, k){ return L.filter(function(x){ return x.k === k; })[0]; }, editados = 0;
    tn.forEach(function(n){
      var x = busca(tb, n.k), y = busca(to, n.k); usados[n.k] = 1;
      if(n.c && tuyo[n.c]){ if(x) res.push(x.l); return; }
      if(x && (!y || nz(x.l) !== nz(y.l))){ res.push(x.l); editados++; return; }
      if(!x && y) return;      /* el coach lo borró */
      res.push(n.l);
    });
    tb.forEach(function(x){
      if(usados[x.k]) return; var y = busca(to, x.k);
      if((x.c && tuyo[x.c]) || !y || nz(x.l) !== nz(y.l)){ res.push(x.l); if(!(x.c && tuyo[x.c])) editados++; }
    });
    if(editados) queda.push(editados === 1 ? '1 tip tuyo' : editados + ' tips tuyos');
    out.tips = res.join('\n');
    if(nz(out.tips) !== nz(b.tips)) cambia.push('Pautas');
    /* semanas con texto propio: si eran la ondulación del bloque, se vuelven a calcular; si el coach las editó, quedan */
    out.semanas = {};
    [1, 2, 3].forEach(function(k){
      if(typeof jpSemanaPropia !== 'function' || !jpSemanaPropia(b, k)) return;
      var w = b.weekItems[k].join('\n');
      if(w === jpOndularBloque(b.items, k, false, pA).join('\n')) out.semanas[k] = jpOndularBloque(out.items, k, false, pN);
      else if(w === b.items.join('\n')) out.semanas[k] = out.items.slice();
      else queda.push('Semana ' + (k + 1) + ', con su texto propio');
    });
    /* estaciones con distinta cantidad de series después de respetar lo editado */
    var sr = cs.map(function(c){ var m = /^(\d+)\s*[x×]/.exec(fin[c].lineas[0] || ''); return m ? +m[1] : 0; }), avs = [];
    if(cs.length > 1 && sr.some(function(v){ return v && v !== sr[0]; })) avs.push('Las estaciones quedan con distinta cantidad de series (' + cs.map(function(c, i){ return c + ': ' + sr[i]; }).join(', ') + ').');
    return { de: R.o, a: destino, bloque: out, cambia: cambia, queda: queda, avisos: avs };
  }

  /* ---------- escribir en el plan (con Deshacer) ---------- */
  function cerrar(){ try{ window.save(); }catch(e){} try{ window.renderBuilder(); }catch(e){} }
  function vigilar(t){ try{ if(window.CoachUndo && window.CoachUndo.vigilar) window.CoachUndo.vigilar(t); }catch(e){} }
  function ponerTexto(nb, B){ nb.titulo = B.titulo; nb.category = B.category; nb.modalidad = B.modalidad; nb.items = B.items.slice(); nb.tips = B.tips; nb.objective = B.objective; nb.sportsPizarra = true; return nb; }
  function insertar(o, ath){
    var p = null, d = null; try{ p = window.plan(S.activeId); d = window.curDay(); }catch(e){}
    if(!p || !d) return { error: 'Elegí un alumno y un día.' };
    if(avisos(o, ath).some(function(a){ return a.k === 'prohibido'; })) return { error: 'Tiene un ejercicio prohibido en su ficha.' };
    var R = revisarSemana(o, p, p.dias.indexOf(d)); if(R.bloqueado) return { error: R.bloqueado };
    vigilar('Bloque por nivel ' + nombre(o));
    var nb = ponerTexto(window.newBlock('list'), armar(o)), h = R.reemplaza, di = p.dias.indexOf(d);
    if(h){
      var D = p.dias[h.dia], i = D.bloques.findIndex(function(b){ return b.id === h.bid; });
      if(nz(h.ej) === nz(ejercicios(o)[0].ej)) nb.id = h.bid;      /* mismo ejercicio: conserva su historial de cargas */
      D.bloques.splice(i, 1, nb); di = h.dia; S.ui.day = di;
    } else d.bloques.push(nb);
    cerrar();
    return { bloque: nb, dia: di, reemplazo: h };
  }
  function cambiar(bid, destino, ath){
    var b = null, p = null; try{ b = window.findBlock(bid); p = window.plan(S.activeId); }catch(e){}
    var Q = b && proponer(b, destino); if(!Q) return { error: 'Este bloque ya no se parece a una plantilla por nivel.' };
    if(avisos(destino, ath).some(function(a){ return a.k === 'prohibido'; })) return { error: 'Tiene un ejercicio prohibido en su ficha.' };
    var R = revisarSemana(destino, p, p.dias.indexOf(window.curDay()), bid); if(R.bloqueado) return { error: R.bloqueado };
    vigilar('Cambiar nivel a ' + nombre(destino));
    b.titulo = Q.bloque.titulo; b.objective = Q.bloque.objective; b.items = Q.bloque.items; b.tips = Q.bloque.tips;
    Object.keys(Q.bloque.semanas).forEach(function(k){ b.weekItems[k] = Q.bloque.semanas[k]; });
    cerrar();
    return { bloque: b, propuesta: Q };
  }

  /* ---------- v95: más familias, filtros, alternativa real y sustituir un bloque ---------- */
  function sumar(L){ (L || []).forEach(function(F){ if(F && F.id && !familia(F.id)) FAM.push(F); }); COMBOS = null; }
  /* lesiones que cuida alguna variante de la familia */
  function zonasF(F){ var z = []; Object.keys(F.variantes).forEach(function(v){ var V = F.variantes[v]; (V.zonas || (V.equipo ? [] : [v])).forEach(function(x){ if(z.indexOf(x) < 0) z.push(x); }); }); return z; }
  /* se puede hacer sin máquinas, poleas ni barra: tiene una variante de equipo o el estándar ya no las usa */
  function sinMaquinas(F){
    return Object.keys(F.variantes).some(function(v){ return F.variantes[v].equipo; }) ||
      ejercicios({ fam: F.id, nivel: 3 }).every(function(e){ var x = enLib(e.ej); return !!x && !/maquina|polea|multipower|barra/.test(nz(x.equipo)); });
  }
  function perfilDe(ath){ var g = nz(ath && ath.genero); return /^(f|mujer|femenin)/.test(g) ? 'mujer' : (/^(m|varon|hombre|masculin)/.test(g) ? 'varon' : ''); }
  /* f: { perfil: mujer | varon | neutro, grupo, equipo: 'sinmaq', zona }. Mujer y Varón incluyen los neutros */
  function filtrar(f){
    f = f || {};
    return FAM.filter(function(F){
      var pf = F.perfil || 'neutro';
      if(f.perfil && pf !== f.perfil && !(f.perfil !== 'neutro' && pf === 'neutro')) return false;
      if(f.grupo && F.grupo !== f.grupo) return false;
      if(f.equipo === 'sinmaq' && !sinMaquinas(F)) return false;
      if(f.zona && zonasF(F).indexOf(f.zona) < 0) return false;
      return true;
    });
  }
  function grupos(){ var g = []; FAM.forEach(function(F){ if(g.indexOf(F.grupo) < 0) g.push(F.grupo); }); return g; }
  /* ninguna variante del bloque evita los avisos de la ficha: la familia alternativa que sí (sin máquinas y con la espalda baja lesionada → cadena posterior sin carga en la columna) */
  function alternativas(o, ath){
    var F = familia(o.fam); if(!F || !F.alt || !ath) return [];
    if([''].concat(Object.keys(F.variantes)).some(function(v){ return !avisos({ fam: o.fam, nivel: o.nivel, variante: v }, ath).length; })) return [];
    return F.alt.map(function(id){ var q = { fam: id, nivel: o.nivel, variante: sugerir(id, o.nivel, ath) }; return familia(id) && !avisos(q, ath).length ? { o: q, nombre: nombre(q), titulo: armar(q).titulo } : null; }).filter(Boolean);
  }
  /* sustituir cualquier bloque de la Pizarra por una plantilla: mismo bloque (las cargas de lo que sale quedan guardadas y vuelven si vuelve el ejercicio).
     Las semanas: las que eran la ondulación del bloque se ondulan con el nuevo; las que repetían S1, siguen a S1; las de texto propio se reemplazan y se avisa (Deshacer las recupera) */
  function propuestaSustituir(bid, o){
    var b = null; try{ b = window.findBlock(bid); }catch(e){} if(!b || b.tipo !== 'list' || !b.sportsPizarra) return null;
    var B = armar(o); if(!B) return null;
    var pN = familia(o.fam).piso || 0, pA = 0, sem = {}, avs = [], ond = false, est = !!(b.prog && b.prog.e);
    try{ pA = typeof jpPisoRir === 'function' ? jpPisoRir(b) : 0; }catch(e){}
    [1, 2, 3].forEach(function(k){
      if(typeof jpSemanaPropia !== 'function' || !jpSemanaPropia(b, k)) return;
      var w = b.weekItems[k].join('\n'), it = b.items || [], deriv = (window.JPProg && window.JPProg.deriva(b, k)) || w === jpOndularBloque(it, k, false, pA).join('\n') || w === jpOndularBloque(it, k, true, pA).join('\n');
      if(w === it.join('\n')) sem[k] = null;
      else { sem[k] = jpOndularBloque(B.items, k, est, pN); ond = true; if(!deriv) avs.push('Semana ' + (k + 1) + ' tenía texto propio: pasa a la ondulación del bloque nuevo (Deshacer la recupera).'); }
    });
    return { de: plano(b.titulo) || sinIngles(((ejsDe(b.items)[0] || {}).nombre) || 'Bloque sin título'), bloque: B, semanas: sem, ondula: ond, est: est, avisos: avs };
  }
  function sustituir(bid, o, ath){
    var Q = propuestaSustituir(bid, o), b = null, p = null; try{ b = window.findBlock(bid); p = window.plan(S.activeId); }catch(e){}
    if(!Q || !p) return { error: 'Elegí un bloque de la Pizarra para sustituir.' };
    if(avisos(o, ath).some(function(a){ return a.k === 'prohibido'; })) return { error: 'Tiene un ejercicio prohibido en su ficha.' };
    var R = revisarSemana(o, p, p.dias.indexOf(window.curDay()), bid); if(R.bloqueado) return { error: R.bloqueado };
    vigilar('Sustituir por ' + nombre(o));
    delete b.prog; ponerTexto(b, Q.bloque);
    Object.keys(Q.semanas).forEach(function(k){ b.weekItems[k] = Q.semanas[k]; });
    if(Q.ondula && window.JPProg) window.JPProg.marcar(b, Q.est);
    cerrar();
    return { bloque: b, propuesta: Q };
  }

  window.JPBN = { FAM: FAM, NIV: NIV, familia: familia, resolver: resolver, armar: armar, nombre: nombre, ejercicios: ejercicios, totalSeries: totalSeries, nivelDe: nivelDe, avisos: avisos, sugerir: sugerir,
    ejsDe: ejsDe, bisagras: bisagras, revisarSemana: revisarSemana, reconocer: reconocer, pisoRir: pisoRir, proponer: proponer, insertar: insertar, cambiar: cambiar,
    sumar: sumar, filtrar: filtrar, grupos: grupos, zonasF: zonasF, sinMaquinas: sinMaquinas, perfilDe: perfilDe, alternativas: alternativas, propuestaSustituir: propuestaSustituir, sustituir: sustituir };
})();

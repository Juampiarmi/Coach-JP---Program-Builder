/* =========================================================
   v83 · LECTOR ÚNICO DE FORMATOS DE ENTRENAMIENTO
   Una sola función, pura y autocontenida, para el importador, la planilla del Builder, el PDF y la app del alumno (compile() inyecta
   este MISMO código junto con jpDosisCanon). Lee los renglones de un bloque tal como los escribió el coach y los ordena en secciones:
     · EMOM / E2MOM / Every, AMRAP, For Time, chipper, rondas («3 Rounds:», «x 5 Sets»), trabajo / pausa, tabata, set continuo
     · acumular minutos / reps / metros, máximas reps al fallo, escaleras (10 - 20 - 30, 21-15-9), carga por ronda (65% → 80%)
     · descansos (Rest 1:1, entre sets, «-Rest 4:00-» entre partes), time cap, tiempo objetivo por ronda, penalizaciones, notas y escalado
   NO transforma ni guarda nada: cada dato trae el renglón (l) y la posición (s, e) de donde salió, y ningún renglón se pierde.
   `libre` es verdadero solo si el bloque usa alguno de estos formatos; un bloque clásico («4x8 | RIR 2 | Rest 90s») sigue por su camino de siempre.
   ========================================================= */
function jpFormatoBloque(lineas, titulo){
  var N = '\\d+(?:[.,]\\d+)?', A = 'A-Za-zÁÉÍÓÚÜÑáéíóúüñ';
  var R = N + '(?:\\s*(?:-|–|—|a|to)\\s*' + N + ')?';
  var UT = '(?:segundos?|segs?|seconds?|secs?|s|minutos?|minutes?|mins?|min|horas?|\'|")', UD = '(?:metros|mts?|meters?|m|km)', UC = '(?:calor[ií]as?|calories|cals?)', UR = '(?:repeticiones|reps?|rep)';
  var FIN = '(?![' + A + '0-9])';
  var rx = function(s, f){ return new RegExp(s, f == null ? 'i' : f); };
  var RX_LADO = /(?:\bpor lado\b|\bc\/\s*lado\b|\bcada lado\b|\bper side\b|\beach side\b|\bpor pierna\b|\bpor brazo\b|\bcada pierna\b|\bcada brazo\b)/i;
  var RX_DESC = rx('^(\\s*[-–—•*]*\\s*)(rest|descanso|descansá|descansar|pausa|recuperaci[oó]n|off)' + FIN + '\\s*(.*)$');
  var RX_T = rx('^(' + R + ')\\s*(' + UT + ')?' + FIN), RX_MMSS = /^(\d{1,2})\s*:\s*(\d{2})(?!\d)/;
  var RX_NOTA = /^\s*[-–—•*]*\s*(notas?(?:\s+t[eé]cnicas?)?|notes?|obs(?:ervaci[oó]n(?:es)?)?|modifying|modifications?|modificaciones|escalado|escalamiento|scaling|scaled|rx|adaptaci[oó]n(?:es)?|objetivo fisiol[oó]gico|objetivo del est[ií]mulo|est[ií]mulo|stimulus|coaching(?:\s+tips?)?(?:\s*(?:&|y)\s*estrategia)?|tips?|cues?|estrategia|strategy|pacing|set[- ]?up|ejecuci[oó]n|precauci[oó]n|cuidado|importante|ojo|prevenci[oó]n|control|error com[uú]n|objetivo|goal)\s*(:|$)\s*(.*)$/i;
  var RX_PENAL = /^\s*[-–—•*]*\s*(?:penalizaci[oó]n\b|penalty\b|cada vez que\b|every time you\b|(?:al|si)\s+(?:cort\w*|descans\w*|solt\w*|par[aá]s|fall[aá]s|apoy\w*)\b)/i;
  var out = { libre: false, motivos: [], titulo: String(titulo || ''), secciones: [], lineas: (lineas || []).map(function(x){ return String(x == null ? '' : x); }) };
  var LS = out.lineas, cur = null, nota = null, blanco = true, i, L;
  var motivo = function(m){ if(out.motivos.indexOf(m) < 0) out.motivos.push(m); };
  var tr = function(l, s, v){ v = String(v); var r = v.replace(/\s+$/, ''), a = r.length - r.replace(/^\s+/, '').length; return { l: l, s: s + a, e: s + r.length, v: r.slice(a) }; };

  /* ---------- tiempos: «90s», «4 min», «1:30», «60 a 75 segundos», «45-60s» → { a, b } en segundos ---------- */
  function seg(v){
    var t = String(v || '').trim(), m = RX_MMSS.exec(t); if(m) return { a: +m[1] * 60 + (+m[2]), b: 0, n: m[0].length };
    m = RX_T.exec(t); if(!m || !m[2]) return null;
    var k = /^(?:m|')/i.test(m[2]) ? 60 : (/^h/i.test(m[2]) ? 3600 : 1), p = m[1].split(/\s*(?:-|–|—|a|to)\s*/i).map(function(x){ return Math.round(parseFloat(x.replace(',', '.')) * k); });
    var r = { a: p[0], b: p[1] || 0, n: m[0].length }, x = k === 60 && !r.b && rx('^\\s*(\\d{1,2})\\s*(?:s|seg\\w*|")' + FIN).exec(t.slice(m[0].length));
    if(x){ r.a += +x[1]; r.n += x[0].length; }
    return r;
  }
  function sec(o){ cur = { cod: '', tit: null, fmt: '', cab: null, min: null, cada: 0, rondas: null, cap: null, meta: null, esquema: null, on: 0, off: 0, rest: null, ratio: '', ritmo: null, filas: [], cargas: [], textos: [], ls: [] }; for(var k in o) cur[k] = o[k]; out.secciones.push(cur); nota = null; return cur; }
  function abrir(){ return cur || sec({}); }
  /* una cabecera nueva abre otra parte si la actual ya tiene trabajo (ejercicios, u otra cabecera) */
  function cabecera(){ if(!cur || cur.k === 'puente' || cur.filas.length || cur.fmt || cur.rondas) sec({}); return cur; }

  /* ---------- cantidad al principio de un texto: { tipo, v, n } ---------- */
  function cantidad(t){
    var m;
    if((m = rx('^acumul(?:ar|á|a|en)\\s+(?:un total de\\s+)?((?:\\d{1,2}:\\d{2})|' + R + '\\s*(?:' + UT + '|' + UR + '|' + UD + '|' + UC + ')?' + FIN + ')(?:\\s+(?:en total|totales|total))?').exec(t)) || (m = rx('^accumulate\\s+((?:\\d{1,2}:\\d{2})|' + R + '\\s*(?:' + UT + '|' + UR + '|' + UD + '|' + UC + ')?' + FIN + ')').exec(t))) return { tipo: 'acumular', v: m[1].trim(), n: m[0].length, s: m[0].indexOf(m[1]) };
    if((m = /^(?:a\s+)?(?:m[aá]x(?:im[oa]s?)?\.?\s*(?:de\s+|n[uú]mero de\s+)?(?:repeticiones|reps?|calor[ií]as|cals?|metros|tiempo)?(?:\s+posibles?)?(?:\s+(?:hasta(?:\s+el)?|al)\s+fallo(?:\s+t[eé]cnico|\s+muscular)?)?|(?:al|hasta(?:\s+el)?)\s+fallo(?:\s+t[eé]cnico|\s+muscular)?|max\s+effort|unbroken)(?![A-Za-zÁÉÍÓÚáéíóúñ])/i.exec(t))) return { tipo: 'fallo', v: m[0].trim(), n: m[0].length, s: 0 };
    if((m = rx('^(\\d+(?:\\s*[-–—/]\\s*\\d+){2,})(\\s*' + UR + ')?' + FIN).exec(t))) return { tipo: 'escalera', v: m[1].trim(), n: m[0].length, s: 0 };
    if((m = RX_MMSS.exec(t))) return { tipo: 'tiempo', v: m[0].trim(), n: m[0].length, s: 0 };
    if((m = rx('^(' + N + '(?:\\s*(?:-|–|—|a|/)\\s*' + N + ')?)\\s*(' + UT + '|' + UR + '|' + UC + '|' + UD + ')?' + FIN).exec(t))){
      var u = String(m[2] || ''), tipo = !u ? 'reps' : rx('^' + UR + '$').test(u) ? 'reps' : rx('^' + UC + '$').test(u) ? 'cal' : /^(?:m|mts?|metros|meters?|km)$/i.test(u) ? 'metros' : 'tiempo';
      return { tipo: tipo, v: m[0].trim(), num: m[1].trim(), u: u, n: m[0].length, s: 0 };
    }
    return null;
  }
  /* nombre del ejercicio y lo que lo acompaña: (detalle), carga, ritmo, lado, aclaración */
  function nombre(l, s, t, f){
    var r = t, m, det = [];
    if((m = RX_LADO.exec(r))){ f.lado = m[0]; r = r.slice(0, m.index) + new Array(m[0].length + 1).join(' ') + r.slice(m.index + m[0].length); }
    r = r.replace(/\(([^()]*)\)/g, function(x, d, p){ if(d.trim()){ det.push(d.trim()); f.detT = det.length === 1 ? tr(l, s + p + 1, d) : null; } return new Array(x.length + 1).join(' '); });
    if((m = /\s*@\s*(.+)$/.exec(r))){
      var v = m[1].trim(); if(/\d\s*(?:%|kg|lbs?)/i.test(v) || /^~?\d+(?:\s*[-–]\s*\d+)?\s*%/.test(v)) f.carga = tr(l, s + m.index + m[0].indexOf(m[1]), m[1]); else if(/^(?:rpe|rir)\s*\d/i.test(v)) f.esf = tr(l, s + m.index + m[0].indexOf(m[1]), m[1]); else f.ritmo = tr(l, s + m.index + m[0].indexOf(m[1]), m[1]);
      r = r.slice(0, m.index);
    }
    if((m = /\s*(?:\||·)\s*(.+)$/.exec(r))){ f.nota = f.nota ? f.nota + ' · ' + m[1].trim() : m[1].replace(/\s*\|\s*/g, ' · ').trim(); r = r.slice(0, m.index); }
    if((m = /\s*,\s+(.+)$/.exec(r)) && m.index > 2){ f.nota = f.nota ? m[1].trim() + ' · ' + f.nota : m[1].trim(); r = r.slice(0, m.index); }
    if((m = /\s+(con\s+(?:una?\s+carga|\d|pausa|d[eé]ficit)\b.*|with\s+.+|a (?:ritmo|un ritmo|m[aá]xima)\b.*|al m[aá]ximo\b.*|y\s+(?:aument|sub|baj)\w*\b.*)$/i.exec(r)) && m.index > 2){ f.nota = f.nota ? m[1].trim() + ' · ' + f.nota : m[1].trim(); r = r.slice(0, m.index); }
    if(!f.carga && (m = rx('^(.{2,}?\\s)(~?' + N + '(?:\\s*[/–-]\\s*' + N + ')?\\s*(?:kg|kgs|lbs?))\\s*$').exec(r)) && !/\b(?:de|con|a)\s+$/i.test(m[1])){ f.carga = tr(l, s + m[1].length, m[2]); r = m[1]; }      /* «Power Cleans 61/43kg» */
    if(!f.carga){ var zz = det.join(' ') + ' ' + (f.nota || ''); if((m = rx('(' + R + '(?:\\s*/\\s*' + N + ')?\\s*(?:kg|kgs|lbs?))' + FIN).exec(zz))) f.cargaTxt = m[1].replace(/\s+/g, ' ').replace(/\s*[-–]\s*/, ' - '); }
    f.detalle = det.join(' · ');
    r = r.replace(/[\s:.,;–—-]+$/, '');
    f.nombre = r.trim() ? tr(l, s, r) : null; if(f.nombre) f.nombre.v = f.nombre.v.replace(/\s{2,}/g, ' ');
    return f;
  }
  function corto(t){ var s = t.replace(/\([^()]*\)/g, '').trim(); return s.length <= 64 && s.split(/\s+/).length <= 9 && !/[.;!?]\s+\S/.test(s) && !/[.;]$/.test(s.replace(/(?:reps|min|seg)\.$/i, '')) && s.replace(rx('[^' + A + ']', 'gi'), '').length >= 2; }
  /* último «:» fuera de paréntesis cuya derecha empieza con una cantidad */
  function complejo(t){ var s = t.replace(/\([^()]*\)|@.*$/g, '').trim(); return s.length <= 120 && (/^\d+\s+[A-Za-z].*\+\s*\d+\s+[A-Za-z]/.test(s) || cadena(s)) && !/[.;]\s+\S/.test(s); }
  /* v118 · cadena de estaciones unidas con « + »: dos o más tramos con su propia cantidad («Ski erg 100m + 10 Plank down ups + 20 Band pull aparts»,
     «30s L-sit hold + 15 GHD sit-ups»). Se lee entera, como un complejo: la cantidad de un tramo nunca pasa a ser la de toda la fila */
  function cadena(s){
    var tr2 = s.split(/\s+\+\s+/); if(tr2.length < 2) return false;
    /* v120 · cantidad = número suelto («20», «100m», «10/7 cal») o «Max reps»; un dígito dentro de una palabra («T2B», «C2 Bike») no cuenta */
    var A2 = rx('[' + A + ']{2,}'), conCant = tr2.filter(function(x){ return /(?:^|[\s(])(?:[x×]?\d+(?:[.,\/]\d+)*[a-z"']{0,4}|max)(?=[\s,)]|$)/i.test(x) && A2.test(x); }).length;
    return tr2.every(function(x){ return A2.test(x); }) && conCant >= 2;
  }
  function dosPuntos(t){
    var d = 0, p = -1; for(var k = 0; k < t.length; k++){ var c = t.charAt(k); if(c === '(') d++; else if(c === ')') d = Math.max(0, d - 1); else if(c === ':' && !d && !/^\d{2}(?!\d)/.test(t.slice(k + 1)) && cantidad(t.slice(k + 1).replace(/^\s+/, ''))) p = k; }
    return p;
  }
  /* ---------- un renglón de trabajo; null si es prosa ---------- */
  function fila(l, L0){
    var f = { k: 'ej', l: l, et: '', cant: null, tipo: '', nombre: null, detalle: '', nota: '', lado: '' }, m, p = 0, t, q, c;
    m = /^(\s*(?:[-–—•*]\s+)?)/.exec(L0); p = m[0].length; t = L0.slice(p);
    if((m = /^((?:min(?:uto|ute)?s?\.?)\s*\d+(?:\s*(?:-|–|y|&|,|\/)\s*\d+)*|(?:minutos?\s+)?(?:impar(?:es)?|par(?:es)?|odd|even)|intervalo\s*\d+|en\s+\d{1,2}:\d{2}(?:\s*(?:y|,)\s*\d{1,2}:\d{2})*|(?:station|estaci[oó]n)\s*\d+)\s*[:.)\-–—]+\s*/i.exec(t))){ f.et = m[1].replace(/\s+/g, ' ').trim(); p += m[0].length; t = L0.slice(p); motivo('minutos'); }
    /* v118 · «Ronda 3: 20 Russian twists + 10 Toes to bar»: «Ronda 3» es el rótulo de la fila (qué toca en esa ronda), nunca el nombre ni la cantidad */
    else if((m = /^((?:ronda|round|vuelta|rd)\s*\d{1,2})\s*[:.)\-–—]+\s*(?=\S)/i.exec(t)) && /[A-Za-zÁÉÍÓÚáéíóúñ]{2,}/.test(t.slice(m[0].length))){ f.et = m[1].replace(/\s+/g, ' ').replace(/^(?:round|rd)\b/i, 'Ronda').replace(/^./, function(x){ return x.toUpperCase(); }); p += m[0].length; t = L0.slice(p); motivo('rondas-por-estacion'); }
    else if((m = /^(buy[\s-]*in|cash[\s-]*out|entrada|salida)\s*[:–-]\s*(?=\d)/i.exec(t))){ f.et = m[1]; p += m[0].length; t = L0.slice(p); }
    else if((m = /^([A-F]\d)\s*[.):\-]\s+/i.exec(t))){ f.cod = m[1].toUpperCase(); p += m[0].length; t = L0.slice(p); }
    f.p = p;
    if(!t.trim()) return f.et ? f : null;
    if((m = RX_DESC.exec(t))){      /* «Min 4: Rest, y aumento carga» */
      f.k = 'desc'; q = seg(m[3]); f.seg = q; f.nota = m[3].slice(q ? q.n : 0).replace(/^[\s,.;:–—-]+/, '').replace(/\s+$/, ''); return f;
    }
    if((m = rx('^((?:\\d{1,2}:\\d{2})|' + N + '\\s*' + UT + ')\\s*(?:de\\s+)?(?:rest|descanso|pausa|off)' + FIN + '\\s*(.*)$').exec(t))){ f.k = 'desc'; f.seg = seg(m[1]); f.cant = tr(l, p, m[1]); f.nota = m[2].replace(/^[\s,.;:–—-]+/, '').trim(); return f; }
    /* trabajo / pausa en el mismo renglón: «Assault Bike 40s on : 20s off x 6 minutos» */
    if((m = rx('^(.*?)\\b(' + N + ')\\s*(?:s|seg\\w*|sec\\w*|")?\\s*(?:on|work|trabajo)\\b\\s*[:/,\\-–y]*\\s*(' + N + ')\\s*(?:s|seg\\w*|sec\\w*|")?\\s*(?:off|rest|descanso|pausa)\\b\\s*(.*)$').exec(t))){
      f.on = +m[2]; f.off = +m[3]; f.tipo = 'onoff'; motivo('trabajo-pausa'); f.cant = tr(l, p + m[1].length, t.slice(m[1].length)); if(m[1].trim()) nombre(l, p, m[1], f); return f;
    }
    /* cluster: «Sentadilla: 5x(2+2+2) con 15 s entre mini-series» */
    if((m = /^(.*?)(\d+)(\s*[x×]\s*\(?\s*)(\d+(?:\s*\+\s*\d+)+)(?!\s*[x×\d])\s*\)?(.*)$/i.exec(t)) && (!m[1].trim() || /[\s:|–—-]$/.test(m[1]))){
      f.sets = tr(l, p + m[1].length, m[2]); f.cant = tr(l, p + m[1].length + m[2].length + m[3].length, m[4]); f.tipo = 'cluster'; f.nota = m[5].replace(/^[\s|,·]+/, '').replace(/\s*\|\s*/g, ' · ').trim(); motivo('cluster');
      if(m[1].trim()) nombre(l, p, m[1], f); else f.suelta = true; return f;
    }
    /* series × reps en el renglón («5x3 Power Snatch @ 60kg», «Press 4x8 | RIR 2») */
    if((m = rx('^(.*?)(\\d+)(\\s*[x×]\\s*)(' + R + '(?:\\s*-\\s*\\d+)*(?:\\s*(?:' + UT + '|' + UD + '|' + UC + ')' + FIN + ')?)(\\s*' + UR + FIN + ')?(.*)$').exec(t)) && !/[x×]\s*$/i.test(m[1]) && (!m[1].trim() || /[\s:|–—-]$/.test(m[1]))){
      var a0 = p + m[1].length; f.sets = tr(l, a0, m[2]); f.cant = tr(l, a0 + m[2].length + m[3].length, m[4]); f.tipo = rx(UT + '$').test(m[4]) ? 'tiempo' : rx('(?:' + UD + ')$').test(m[4]) ? 'metros' : 'reps'; f.clasica = true;
      if(m[1].trim()){ f.nota = m[6].replace(/^[\s|,·]+/, '').replace(/\s*\|\s*/g, ' · ').trim(); nombre(l, p, m[1], f); }
      else if(/^\s*(?:$|[|@,(]|rir|rpe|tempo|rest|por lado|c\/)/i.test(m[6])){ f.suelta = true; f.nota = m[6].replace(/^[\s|,·]+/, '').replace(/\s*\|\s*/g, ' · ').trim(); }
      else nombre(l, a0 + m[2].length + m[3].length + m[4].length + (m[5] || '').length, m[6], f);
      return f;
    }
    /* «Plancha frontal: 30 segundos», «DB farmer hold (2 mancuernas de 12 - 15 kg): acumular 3 minutos» */
    if((q = dosPuntos(t)) > 1){
      var d0 = t.slice(q + 1), sp = d0.length - d0.replace(/^\s+/, '').length; c = cantidad(d0.slice(sp));
      var cola = d0.slice(sp + c.n); f.cant = tr(l, p + q + 1 + sp + c.s, c.v); f.tipo = c.tipo; f.num = c.num; f.conPuntos = true;
      nombre(l, p, t.slice(0, q), f);
      if((m = RX_LADO.exec(cola))){ f.lado = m[0]; cola = cola.replace(RX_LADO, ' '); }
      cola = cola.replace(/\(([^()]*)\)/g, function(x, d){ f.detalle = [f.detalle, d.trim()].filter(Boolean).join(' · '); if(!f.cargaTxt && /\d\s*(?:kg|lbs?)/i.test(d)) f.cargaTxt = d.trim(); return ' '; }).replace(/^[\s,.;|·–—-]+/, '').replace(/[\s.]+$/, '');
      if(cola) f.nota = [f.nota, cola.replace(/\s*\|\s*/g, ' · ')].filter(Boolean).join(' · ');
      return f.nombre ? f : null;
    }
    /* «Acumular 3 minutos de plancha», «Máximas reps de dominadas», «7 HSPU @ max deficit», «20m farmer carry», «20/16 Cal Bike» */
    if(complejo(t)){ f.tipo = 'complejo'; return nombre(l, p, t, f); }      /* «1 Power Snatch + 1 Squat Snatch»: un complejo se lee entero */
    c = cantidad(t);
    if(c && c.n < t.length){
      var re = t.slice(c.n), pr = re.length - re.replace(/^\s*(?:(?:totales|en total)\s+)?(?:(?:de|of|en)\s+)?/i, '').length;
      if(/^\s*[+]/.test(re)) return corto(t) ? nombre(l, p, t, f) : null;
      if(corto(re.slice(pr)) && !/^(?:cada|por|entre|veces|minutos? totales)\b/i.test(re.slice(pr).trim())){
        f.cant = tr(l, p + c.s, c.v); f.tipo = c.tipo; f.num = c.num; return nombre(l, p + c.n + pr, re.slice(pr), f);
      }
      if(c.tipo === 'reps' || c.tipo === 'tiempo') return null;
    } else if(c) return c.tipo === 'escalera' ? { k: 'esquema', l: l, t: tr(l, p, c.v) } : (f.suelta = true, f.cant = tr(l, p + c.s, c.v), f.tipo = c.tipo, f);
    /* «Hang squat clean x 3 reps, construyendo carga», «Wall balls x 20» */
    if((m = /^(.{3,90}?)(\s+[x×]\s*)(\S.*)$/i.exec(t)) && (c = cantidad(m[3])) && !/[.;]\s/.test(m[1])){
      f.cant = tr(l, p + m[1].length + m[2].length + c.s, c.v); f.tipo = c.tipo; f.num = c.num; var co = m[3].slice(c.n); if((q = RX_LADO.exec(co))){ f.lado = q[0]; co = co.replace(RX_LADO, ' '); }
      co = co.replace(/^[\s,.;|·–—-]+/, '').replace(/[\s.]+$/, ''); if(co) f.nota = co; return nombre(l, p, m[1], f);
    }
    /* «Assault Bike 250m», «Remo 2 min suave» */
    if((m = rx('^(.{3,60}?)\\s+((?:\\d{1,2}:\\d{2})|' + R + '\\s*(?:' + UT + '|' + UD + '|' + UC + '|' + UR + ')' + FIN + ')\\s*(.*)$').exec(t)) && corto(m[1]) && m[3].length <= 48 && !/^(?:complet|realiz|hac[eé]|repet|empez|arranc|manten|trabaj|busc|sub[ií]|baj[aá]|descans|acumul|sum[aá]|perform|complete|rest)\w*/i.test(m[1]) && !/\b(?:de|con|a|los|las|cada|y|from|at)\s*$/i.test(m[1])){
      c = cantidad(m[2]); if(c){ f.cant = tr(l, p + t.indexOf(m[2], m[1].length), m[2]); f.tipo = c.tipo; f.num = c.num; if(m[3].trim()) f.nota = m[3].replace(/^[\s,@|·–—-]+/, '').trim(); if(/^\s*@/.test(m[3])) f.ritmo = tr(l, p + t.length - m[3].replace(/^\s*@\s*/, '').length, m[3].replace(/^\s*@\s*/, '')), f.nota = ''; return nombre(l, p, m[1], f); }
    }
    return corto(t) && !/:\s*$/.test(t) ? nombre(l, p, t, f) : null;
  }
  /* ---------- cabeceras de formato ---------- */
  function rondasDe(t){ var m = /(\d+(?:\s*[-–]\s*\d+)?)\s*(?:sets?|series?|rondas?|rounds?|vueltas?)\b/i.exec(t); return m ? { v: m[1].replace(/\s+/g, ''), i: m.index, t: m[1] } : null; }
  function formato(l, L0){
    var t = L0.trim(), p = L0.indexOf(t), m, s, r;
    if(!t || t.length > 90) return false;
    /* «then 3 Rounds of:», «Luego 3 rondas de:»: sigue dentro del mismo trabajo */
    if((m = /^((?:y\s+)?(?:then|luego|despu[eé]s|directo a|into)\s*[,:]?\s+)(\d.*)$/i.exec(t))){ s = cur; if(formato(l, new Array(p + m[1].length + 1).join(' ') + m[2])){ cur.luego = true; cur.cab.t = t; return true; } return false; }
    /* EMOM x 16 Minutos · E2MOM 12 min · Every 2:00 x 5 sets · Cada 90 s x 8 */
    if((m = rx('^(?:(\\d+)\\s*(?:min\\w*|\')\\s*)?e(\\d+)?\\s*m?om' + FIN + '\\s*(?:de|x|×|por|for|[-:])?\\s*(?:(' + N + ')\\s*(min\\w*|\'|rondas?|rounds?|sets?)?)?(.*)$').exec(t)) || (m = rx('^()every\\s+minute on the minute()\\s*(?:x|for)?\\s*(?:(' + N + ')\\s*(min\\w*|\'|rounds?|sets?)?)?(.*)$').exec(t))){
      s = cabecera(); s.fmt = 'emom'; s.cada = m[2] ? +m[2] * 60 : 60; var n = m[3] || m[1];
      if(n){ var ps = p + t.indexOf(n, m[1] ? 0 : t.search(/om/i) + 2); if(/^(?:ro|se)/i.test(m[4] || '')) s.rondas = tr(l, ps, n); else s.min = tr(l, ps, n); }
      if((r = rondasDe(m[5] || '')) && !s.rondas) s.rondas = tr(l, p + t.length - m[5].length + r.i, r.t);
      if(!s.min && !s.rondas && m[5] && /\b(\d+)\s*min/i.test(m[5])) s.min = tr(l, p + t.length - m[5].length + m[5].search(/\d+\s*min/i), /(\d+)\s*min/i.exec(m[5])[1]);
      var col = (m[5] || '').replace(/^[\s:.,–—-]+/, '').replace(/[\s:]+$/, ''); if(col && !r && /[A-Za-z]{3}/.test(col)) s.sub = col;
      s.cab = { l: l, t: t }; motivo('emom'); return true;
    }
    if((m = rx('^(?:every|cada)\\s+(\\d{1,2}:\\d{2}|' + N + '\\s*' + UT + ')\\s*(?:(?:x|×|por|for|,|durante)\\s*)?(.*)$').exec(t)) && !/^vez\b/i.test(t.slice(5)) && (m[2] === '' || /^[:\s]*$/.test(m[2]) || /^(\d+)\s*(?:min|sets?|series?|rondas?|rounds?|:|$)/i.test(m[2]))){
      s = cabecera(); s.fmt = 'every'; s.cada = seg(m[1]).a; s.cadaT = tr(l, p + t.indexOf(m[1]), m[1]);
      if((r = /^(\d+)\s*(min\w*)?/i.exec(m[2]))){ var pr = p + t.length - m[2].length; if(r[2]) s.min = tr(l, pr, r[1]); else s.rondas = tr(l, pr, r[1]); var c2 = m[2].slice(r[0].length).replace(/^\s*(?:sets?|series?|rondas?|rounds?)?[\s:.,–—-]*/i, '').replace(/[\s:]+$/, ''); if(c2) s.sub = c2; }
      s.cab = { l: l, t: t }; motivo('every'); return true;
    }
    if((m = rx('^(?:(\\d+)\\s*(?:min\\w*|\')\\s*(?:de\\s+)?)?amrap' + FIN + '\\s*(?:de|x|×|en|in|[-:])?\\s*(?:(\\d+)(?:\\s*(?:min\\w*|\'))?)?(.*)$').exec(t)) || (m = rx('^()as many (?:rounds|reps).*?in\\s+(\\d+)\\s*(?:min\\w*)?(.*)$').exec(t))){
      s = cabecera(); s.fmt = 'amrap'; var na = m[1] || m[2]; if(na) s.min = tr(l, p + (m[1] ? t.indexOf(na) : t.indexOf(na, t.search(/amrap|in/i))), na);
      var ca = (m[3] || '').replace(/^[\s:.,–—-]+/, '').replace(/[\s:]+$/, ''); if(ca) s.sub = ca; s.cab = { l: l, t: t }; motivo('amrap'); return true;
    }
    if((m = /^(?:(\d+)\s*(?:rounds?|rondas?|r|sets?)?\s*)?(for\s*time|rft|por\s*tiempo|contra\s*reloj|chipper|a\s*tiempo)(?![a-z])\s*(.*)$/i.exec(t))){
      s = cabecera(); s.fmt = /chipper/i.test(m[2]) ? 'chipper' : 'fortime'; if(m[1]) s.rondas = tr(l, p, m[1]);
      var resto = m[3]; if((r = /(\d+(?:\s*[-–]\s*\d+){1,})/.exec(resto)) && !/cap/i.test(resto.slice(0, r.index))) s.esquema = tr(l, p + t.length - resto.length + r.index, r[1]);
      if((r = /(?:time\s*)?cap\s*(?:de\s*)?[:\-–]?\s*(\d{1,2}:\d{2}|\d+\s*(?:min\w*|')?)/i.exec(resto))) s.cap = tr(l, p + t.length - resto.length + r.index + r[0].length - r[1].length, r[1]);
      if(!s.rondas && (r = rondasDe(resto))) s.rondas = tr(l, p + t.length - resto.length + r.i, r.t);
      s.cab = { l: l, t: t }; motivo(s.fmt); return true;
    }
    if((m = /^(escalera|ladder|pir[aá]mide)\b([^\d]{0,40}?)(\d+(?:\s*[-–—/]\s*\d+){2,})\s*(?:reps?|repeticiones)?\s*:?$/i.exec(t))){ s = cabecera(); s.fmt = 'escalera'; s.sub = (m[1] + m[2]).replace(/[\s:,(]+$/, ''); s.esquema = tr(l, p + m[1].length + m[2].length, m[3]); s.cab = { l: l, t: t }; motivo('escalera'); motivo('esquema'); return true; }
    /* v118 · «10-1 reps:», «21-1:»: una escalera de dos extremos con «:» es la consigna del bloque (de 10 a 1), nunca la fila 01 */
    if((m = /^(\d{1,3}\s*[-–]\s*\d{1,3})\s*(?:reps?|repeticiones)?\s*:$/i.exec(t)) && +m[1].split(/[-–]/)[0] !== +m[1].split(/[-–]/)[1]){ s = cabecera(); s.fmt = 'escalera'; s.esquema = tr(l, p, m[1].replace(/\s+/g, '')); s.cab = { l: l, t: t }; motivo('escalera'); motivo('esquema'); return true; }
    if((m = /^tabata\b\s*(.*)$/i.exec(t)) && t.length < 60){ s = cabecera(); s.fmt = 'tabata'; s.on = 20; s.off = 10; if((r = rondasDe(m[1]))) s.rondas = tr(l, p + t.length - m[1].length + r.i, r.t); else if(m[1].replace(/[\s:]+/g, '')) s.sub = m[1].replace(/^[\s:–—-]+|[\s:]+$/g, ''); s.cab = { l: l, t: t }; motivo('tabata'); return true; }
    /* v118 · también en minutos: «2 min work / 2 min rest x 5 rounds» (on / off siempre en segundos) */
    if((m = /^(?:(\d+)\s*(?:sets?|series?|rondas?|rounds?)\s*(?:de|of|x|:)?\s*)?(\d+)\s*(s|seg\w*|sec\w*|"|min\w*|')?\s*(?:on|work|trabajo)\b\s*[:\/,\-–y]*\s*(?:de\s+)?(\d+)\s*(s|seg\w*|sec\w*|"|min\w*|')?\s*(?:off|rest|descanso|pausa)\b\s*(.*)$/i.exec(t))){
      m = [m[0], m[1], String(+m[2] * (/^(?:min|')/i.test(m[3] || '') ? 60 : 1)), String(+m[4] * (/^(?:min|')/i.test(m[5] || '') ? 60 : 1)), m[6]];
      s = cabecera(); s.fmt = 'onoff'; s.on = +m[2]; s.off = +m[3]; if(m[1]) s.rondas = tr(l, p, m[1]); else if((r = rondasDe(m[4])) || (r = /(?:x|×)\s*(\d+)/i.exec(m[4]) && { i: m[4].search(/\d/), t: /\d+/.exec(m[4])[0] })){ if(/^\s*(?:x|×)?\s*\d+\s*min/i.test(m[4])) s.min = tr(l, p + t.length - m[4].length + r.i, r.t); else s.rondas = tr(l, p + t.length - m[4].length + r.i, r.t); } else if((r = /(\d+)\s*min/i.exec(m[4]))) s.min = tr(l, p + t.length - m[4].length + r.index, r[1]);
      s.cab = { l: l, t: t }; motivo('trabajo-pausa'); return true;
    }
    /* «2 Sets:», «4-6 Sets:», «3 Rounds:», «Superset 3-4 rounds:», «3 rondas de:», «x 5 Sets», «1 set continuo» */
    if((m = /^(\d+)\s*(?:sets?|series?|vueltas?|rondas?|rounds?)\s+(?:continu[oa]s?|seguid[oa]s?|sin parar)\s*:?$/i.exec(t)) || (m = /^(?:set|circuito|vuelta)\s+continu[oa]\s*:?$/i.exec(t))){ s = cabecera(); s.fmt = 'continuo'; if(m[1]) s.rondas = tr(l, p, m[1]); s.cab = { l: l, t: t }; motivo('continuo'); return true; }
    if((m = /^(?:x|×|por)\s*(\d+(?:\s*[-–]\s*\d+)?)\s*(?:sets?|series?|rondas?|rounds?|vueltas?)\s*[.:]?\s*(.*)$/i.exec(t))){ s = abrir(); s.rondas = tr(l, p + t.indexOf(m[1]), m[1]); if(m[2].trim()) s.ritmo = tr(l, p + t.length - m[2].length, m[2].replace(/^@\s*/, '')); s.ls.push(l); motivo('rondas'); return true; }
    if((m = /^((?:superset|superserie|biserie|biset|triserie|triset|serie gigante|giant set|circuito)\s*(?:de|x|:|[-–])?\s*)?(\d+(?:\s*[-–]\s*\d+)?)\s*(sets?|series?|rondas?|rounds?|vueltas?)\s*(?:de|of|por|each)?\s*(construyendo\s+(?:peso|carga)|building(?:\s+\w+)?|aumentando\s+(?:peso|carga))?\s*:?$/i.exec(t)) && (/:$/.test(t) || m[1] || m[4] || /^(?:ro|vu|set)/i.test(m[3]))){
      /* «For Time:» y en el renglón siguiente «5 Rondas:»: son las rondas de ese mismo trabajo */
      if(cur && /^(?:fortime|amrap|chipper)$/.test(cur.fmt) && !cur.filas.length && !cur.rondas && !m[1]){ cur.rondas = tr(l, p, m[2]); return true; }
      s = cabecera(); s.fmt = 'rondas'; s.rondas = tr(l, p + (m[1] || '').length, m[2]); if(m[1]) s.sub = m[1].replace(/[\s:\-–]+(?:de|x)?\s*$/i, '').trim(); if(m[4]) s.sub = m[4]; s.cab = { l: l, t: t }; motivo('rondas'); return true;
    }
    return false;
  }
  /* ---------- datos sueltos de la parte: cap, objetivo por ronda, carga por ronda, descanso, escalera ---------- */
  function dato(l, L0){
    var t = L0.trim(), p = L0.indexOf(t), m, s, q;
    if((m = /^(?:time\s*cap|tc|cap|tiempo\s*(?:l[ií]mite|tope))\s*(?:de\s*)?[:\-–=]?\s*(\d{1,2}:\d{2}|\d+\s*(?:min\w*|'|s|seg\w*)?)\s*\.?$/i.exec(t))){ s = abrir(); s.cap = tr(l, p + t.indexOf(m[1]), m[1]); s.ls.push(l); motivo('cap'); return true; }
    if((m = /^(?:target(?:\s+round)?(?:\s+time)?|round\s+target|tiempo\s+(?:objetivo|meta)(?:\s+por\s+(?:ronda|vuelta|set))?|objetivo\s+por\s+(?:ronda|vuelta|set))\s*[:\-–]\s*(.+?)\s*$/i.exec(t)) && m[1].length < 60){ s = abrir(); s.meta = tr(l, p + t.length - m[1].length, m[1].replace(/\.$/, '')); s.ls.push(l); motivo('tiempo-objetivo'); return true; }
    if((m = /^(?:carga\s*(?:de\s*)?)?((?:round|ronda|rd|set|serie|vuelta|r)\s*\d+(?:\s*(?:-|–|y|&)\s*\d+)?)\s*[:=\-–]\s*(?:@\s*)?(~?\d+(?:[.,]\d+)?(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?\s*(?:%(?:\s*(?:de\s+)?1?\s*rm)?|kg|lbs?)(?:\s.*)?)$/i.exec(t))){ s = abrir(); s.cargas.push({ et: m[1].replace(/\s+/g, ' ').replace(/^(?:round|rd|r)\b/i, 'Ronda').replace(/^(?:ronda|set|serie|vuelta)/i, function(x){ return x.charAt(0).toUpperCase() + x.slice(1).toLowerCase(); }), t: tr(l, p + t.length - m[2].length, m[2]) }); s.ls.push(l); motivo('carga-por-ronda'); return true; }
    if((m = RX_DESC.exec(L0)) || (m = /^(\s*[-–—•*]*\s*)(biserie[^.]*\.\s*descanso|descans[aá]\w*)\s*(.*)$/i.exec(L0))){
      if(/^bi/i.test(m[2])){ var pre = /^(.*?\.)\s*descanso$/i.exec(m[2]); s = abrir(); s.sub = (pre ? pre[1] : m[2]).replace(/\.$/, ''); if(!s.cab) s.cab = { l: l, t: t }; }      /* «Biserie continua en polea. Descanso: 60 a 75 segundos» */
      var ini = L0.length - m[3].length, val = m[3], z = /^[\s:=\-–—]*/.exec(val)[0].length; ini += z; val = val.slice(z);
      var guion = /^\s*[-–—]/.test(L0) && /[-–—]\s*$/.test(L0); val = val.replace(/\s*[-–—]+\s*$/, '');
      if((q = /^(\d)\s*:\s*(\d)(?!\d)\s*(.*)$/.exec(val))){ s = abrir(); s.ratio = q[1] + ':' + q[2]; s.ratioT = tr(l, ini, val.slice(0, val.length - q[3].length)); if(q[3].trim()) s.restNota = q[3].trim(); s.ls.push(l); motivo('descanso-relativo'); return true; }
      q = seg(val); if(!q && /^\d+\s*$/.test(val)) q = { a: +val, b: 0, n: val.length };
      var cola = q ? val.slice(q.n).replace(/^[\s,.;]+/, '').replace(/\.$/, '') : val.replace(/\.$/, ''), sig = siguiente(l);
      if(q && cur && cur.filas.length && sig && (guion || /^(?:antes|before|y despu[eé]s|then)/i.test(cola)) && !/(?:e\/|entre|between|c\/|cada)/i.test(cola) && (sig.fmt || guion && sig.sep)){ sec({ k: 'puente', rest: { t: tr(l, ini, val.slice(0, q.n)), a: q.a, b: q.b }, restNota: cola }); cur.ls.push(l); motivo('descanso-entre-partes'); return true; }
      if(!q && cola.length > 50) return false;
      s = abrir(); var rs;
      if(q && (rs = /^(?:x|×|por)\s*(\d+(?:\s*[-–]\s*\d+)?)\s*(?:sets?|series?|rondas?|rounds?|vueltas?)?\s*(?:@\s*(.+))?$/i.exec(cola))){ s.rondas = tr(l, ini + val.indexOf(rs[1], q.n), rs[1]); if(rs[2]) s.ritmo = tr(l, ini + val.lastIndexOf(rs[2]), rs[2]); cola = ''; motivo('rondas'); }
      if(s.rest && q){ s.filas.push({ k: 'desc', l: l, seg: q, nota: cola, et: '' }); return true; }
      if(q) s.rest = { t: tr(l, ini, val.slice(0, q.n)), a: q.a, b: q.b };
      if(cola) s.restNota = cola; s.ls.push(l); return true;
    }
    if((m = rx('^\\s*(\\d+(?:\\s*[-–—/]\\s*\\d+)+)\\s*(?:' + UR + ')?\\s*(?:(?:de|of)\\s*)?(?:cada uno|each)?\\s*:?\\s*$').exec(L0)) && m[1].split(/[-–—/]/).length >= 2 && (m[1].split(/[-–—/]/).length > 2 || (cur && cur.fmt === 'fortime' && !cur.filas.length))){ s = cur && !cur.filas.length ? cur : cabecera(); s.esquema = tr(l, L0.indexOf(m[1]), m[1]); s.ls.push(l); motivo('escalera'); motivo('esquema'); return true; }
    return false;
  }
  /* qué viene después de un renglón: otra cabecera de formato (sin modificar el resultado) */
  function siguiente(l){
    for(var k = l + 1; k < LS.length; k++){ if(!LS[k].trim()) continue; var t = LS[k].trim(); return { fmt: /^(?:\d+\s*(?:rounds?|rondas?|sets?|series?|min\w*)\b.*|for\s*time|rft|por\s*tiempo|chipper|amrap|e\d*m?om|every|cada\s+\d|tabata|[A-F]\d?\s*[:.)]\s*$)/i.test(t), sep: k > l + 1 }; }
    return null;
  }
  function esTitulo(t){ var s = t.replace(/\([^()]*\)/g, '').replace(/[:\s]+$/, ''), le = s.replace(/[^A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/g, ''); return le.length >= 4 && s.length <= 70 && le === le.toUpperCase() && !/^\d/.test(s); }

  /* ---------- pasada principal ---------- */
  for(i = 0; i < LS.length; i++){
    L = LS[i]; var t = L.trim(), m, f, s;
    if(!t){ blanco = true; if(nota && nota.ls.length) nota.corte = true; continue; }
    var antes = blanco; blanco = false;
    /* «D1:», «D2: ...» abren una parte con su letra */
    if((m = /^\s*([A-F]\d?)\s*[:.)]\s*$/.exec(L))){ sec({ cod: m[1].toUpperCase() }); cur.ls.push(i); cur.codL = i; motivo('partes'); continue; }
    if((m = /^(\s*([A-F]\d?)\s*[:)]\s*)(\S.*)$/.exec(L)) && (/^(?:\d+\s*(?:rounds?|rondas?|sets?|series?)\b\s*:?\s*$|for\s*time|amrap|\d+\s*min\w*\s*amrap|e\d*m?om|every|tabata|chipper)/i.test(m[3]))){ sec({ cod: m[2].toUpperCase() }); cur.ls.push(i); motivo('partes'); var re0 = new Array(m[1].length + 1).join(' ') + m[3]; if(formato(i, re0)) continue; }
    if(RX_PENAL.test(L)){ s = abrir(); s.textos.push(nota = { k: 'penal', tit: 'Al cortar', ls: [i], s: 0 }); if((m = /^\s*[-–—•*]*\s*(penalizaci[oó]n[^:]{0,60}|penalty[^:]{0,40})\s*:\s*/i.exec(L))){ nota.tit = m[1].trim(); nota.s = m[0].length; } motivo('penalizacion'); continue; }
    if((m = RX_NOTA.exec(L)) && !(/^rx$/i.test(m[1]) && !m[2])){
      var ini = L.length - m[3].length, tarea = /^(?:objetivo|goal)$/i.test(m[1]) && m[3].trim() ? cantidad(m[3].trim()) : null;
      if(tarea && tarea.tipo === 'acumular'){      /* «Objetivo: Acumular 3 minutos totales de plancha» es LA tarea; «... en cada ejercicio...» es la regla del bloque */
        var resto = m[3].trim().slice(tarea.n).replace(/^\s*(?:de|en|con)?\s*/i, ''); motivo('acumular');
        if(resto && corto(resto.replace(/\.$/, '')) && !/^(?:cada|todos|total)/i.test(resto)){ s = abrir(); f = { k: 'ej', l: i, et: '', cant: tr(i, ini + tarea.s, tarea.v), tipo: 'acumular', detalle: '', nota: '', lado: '' }; s.filas.push(nombre(i, ini + m[3].trim().length - resto.length, resto.replace(/\.$/, ''), f)); nota = null; continue; }
      }
      s = abrir(); s.textos.push(nota = { k: /^(?:objetivo|goal)$/i.test(m[1]) ? 'meta' : 'nota', tit: m[1].replace(/\s+/g, ' ').trim(), ls: [i], s: m[3].trim() ? ini : L.length });
      if(/^(?:modif|escal|scal|adapt)/i.test(m[1])) motivo('escalado'); continue;
    }
    /* la prosa que sigue a una nota es suya, hasta un renglón en blanco seguido de trabajo */
    if(nota && nota.k === 'meta' && (f = fila(i, L)) && f.k === 'ej' && f.cant && f.nombre) nota = null;      /* tras «Objetivo: ...» vienen los ejercicios */
    if(nota && nota.k !== 'penal' && !nota.corte && !formatoSuelto(L) && !/^\s*(?:rest|x\s*\d)/i.test(L)){ nota.ls.push(i); continue; }
    if(formato(i, L)){ cur.ls.push(i); nota = null; continue; }
    if(dato(i, L)){ nota = null; continue; }
    if(esTitulo(t) && (antes || !cur || !cur.filas.length)){
      var sg = siguiente(i), sinTrabajo = !cur || (!cur.filas.length && !cur.fmt && !cur.tit);
      if((sg && (sg.fmt || sg.sep) && (antes || sinTrabajo)) || (/:\s*$/.test(t) && antes)){ s = sinTrabajo ? abrir() : sec({}); s.tit = tr(i, L.indexOf(t), t.replace(/\s*:\s*$/, '')); s.ls.push(i); nota = null; continue; }
    }
    f = fila(i, L);
    if(f && f.k === 'esquema'){ s = abrir(); if(s.filas.length) s = sec({}); s.esquema = f.t; s.ls.push(i); motivo('escalera'); motivo('esquema'); nota = null; continue; }
    if(f){
      s = cur && cur.k !== 'puente' ? cur : sec({}); nota = null;
  if(/^(?:cash|salida)/i.test(f.et) && cur && cur.luego) s = sec({ luego: true });
      if(f.suelta && s.filas.length && !s.filas[s.filas.length - 1].cant){ var ul = s.filas[s.filas.length - 1]; ul.cant = f.cant; ul.sets = f.sets; ul.tipo = f.tipo; ul.clasica = f.clasica; ul.nota = [ul.nota, f.nota].filter(Boolean).join(' · '); ul.l2 = i; continue; }
      if(f.tipo === 'acumular' || f.tipo === 'fallo') motivo(f.tipo); if(f.tipo === 'escalera') motivo('escalera'); if(f.conPuntos && !f.clasica && !/\d\s*(?:s|seg\w*|min\w*)\b/i.test(f.nota) && f.nota.length <= 40) motivo('nombre-dosis');
      s.filas.push(f); continue;
    }
    /* prosa: consigna de la parte; si trae el descanso («Biserie continua. Descanso: 60 a 75 segundos al terminar»), también se usa como dato */
    s = abrir(); s.textos.push(nota = { k: 'regla', tit: '', ls: [i], s: 0 });
    if(!s.rest && (m = rx('\\b(?:descanso|rest|pausa)\\s*:?\\s*(?:de\\s+)?((?:\\d{1,2}:\\d{2})|' + R + '\\s*' + UT + ')').exec(L))){ var g = seg(m[1]); if(g) s.rest = { t: tr(i, m.index + m[0].length - m[1].length, m[1]), a: g.a, b: g.b, enTexto: true }; }
    nota = null;
  }
  function formatoSuelto(x){ var y = x.trim(); return /^(?:(?:\d+(?:\s*[-–]\s*\d+)?\s*(?:rounds?|rondas?|sets?|series?)\s*:)|for\s*time|amrap\b|\d+\s*min\w*\s*amrap|e\d*m?om\b|every\s+\d|tabata\b|time\s*cap|-+\s*rest|penalizaci[oó]n)/i.test(y) || /^\s*[A-F]\d?\s*[:.)]\s*$/.test(x); }

  /* lo que dice el título: «(3 SETS)», «(1 SET CONTINUO)», «EN ESCALERA (10 - 20 - 30)» */
  var T = out.titulo, prim = out.secciones.filter(function(x){ return x.k !== 'puente' && x.filas.length; }), z;
  if(prim.length === 1){
    z = prim[0];
    if(!z.rondas && !z.esquema && (m = /\(?\b(\d+(?:\s*[-–]\s*\d+)?)\s*(?:sets?|series?|rondas?|rounds?|vueltas?)\b\s*(continu\w+)?/i.exec(T))){ z.rondas = { l: -1, s: 0, e: 0, v: m[1].replace(/\s+/g, '') }; if(m[2]){ z.fmt = z.fmt || 'continuo'; motivo('continuo'); } else if(!z.filas.some(function(x){ return x.clasica; })) motivo('rondas-titulo'); }
    if(!z.fmt && (m = /\b(emom|amrap|for\s*time)\b\s*(?:de|x|:)?\s*(\d+)?/i.exec(T))){ z.fmt = m[1].toLowerCase().replace(/\s+/g, ''); if(m[2]) z.min = { l: -1, s: 0, e: 0, v: m[2] }; if(z.fmt === 'emom') z.cada = 60; motivo(z.fmt); }
  }
  out.secciones.forEach(function(x){
    if(!x.fmt && x.filas.length === 1 && x.filas[0].tipo === 'onoff'){ var o1 = x.filas[0]; x.fmt = 'onoff'; x.on = o1.on; x.off = o1.off; m = /(?:x|×|por|durante)\s*(\d+)(?:\s*[-–]\s*\d+)?\s*(min|rondas?|rounds?|sets?|series?)?/i.exec(o1.cant.v); if(m){ var tm = { l: -1, s: 0, e: 0, v: m[1] }; if(/^min/i.test(m[2] || '')) x.min = tm; else x.rondas = tm; } }
    if(x.fmt === 'rondas' && x.esquema) x.fmt = 'escalera';
    if(!x.fmt && x.filas.length && x.filas.every(function(y){ return y.tipo === 'escalera' || y.k === 'desc'; })) x.fmt = 'escalera';
    if(!x.fmt && x.esquema) x.fmt = 'escalera';
    if(!x.fmt && x.filas.length && x.filas.every(function(y){ return y.tipo === 'acumular'; })) x.fmt = 'acumular';
    if(!x.fmt && x.rondas) x.fmt = 'rondas';
    if(x.fmt === 'emom' && !x.min && x.rondas) x.min = { l: -1, s: 0, e: 0, v: String(Math.round(parseInt(x.rondas.v, 10) * x.cada / 60)) };
    if(x.k !== 'puente' && x.fmt === 'fortime' && !x.esquema && !x.rondas && x.filas.filter(function(y){ return y.k === 'ej'; }).length >= 5) x.chipper = true;
  });
  out.secciones = out.secciones.filter(function(x){ return x.filas.length || x.textos.length || x.ls.length; });
  var ejs = []; out.secciones.forEach(function(x){ x.filas.forEach(function(y){ if(y.k === 'ej') ejs.push(y); }); });
  /* minutos que lleva el bloque, para la duración del día: el reloj manda; si no hay, trabajo + descanso de cada ronda */
  var num = function(x, d){ var q = /\d+(?:[.,]\d+)?/.exec(String(x && x.v || '')); return q ? parseFloat(q[0].replace(',', '.')) : d; };
  var dur = function(y, pasos){ if(y.k === 'desc') return y.seg ? y.seg.a : 60; var c = y.cant ? y.cant.v : '', g = y.tipo === 'tiempo' || y.tipo === 'acumular' ? seg(c) : null; if(g) return g.a * (y.tipo === 'acumular' ? 1.35 : 1) * (/lado|pierna|brazo|side/i.test(y.lado || '') ? 2 : 1); var n = num(y.cant, 10); if(y.tipo === 'metros') return Math.max(15, n / 3); if(y.tipo === 'cal') return n * 4; if(y.tipo === 'fallo') return 50; if(y.tipo === 'escalera') return y.cant.v.split(/[-–—\/]/).reduce(function(a, b){ return a + (parseFloat(b) || 0); }, 0) * 3.5 / Math.max(1, pasos); return Math.max(12, n * 3.2); };
  out.minutos = 0;
  out.secciones.forEach(function(x){
    if(x.k === 'puente'){ out.minutos += x.rest.a / 60; return; }
    var e2 = x.esquema && x.fmt === 'escalera' ? x.esquema.v.match(/\d+/g) || [] : [];      /* v118: «10-1» son 10 rondas, no 2 */
    var pas = e2.length === 2 ? Math.abs(+e2[0] - +e2[1]) + 1 : x.esquema ? x.esquema.v.split(/[-–—\/]/).length : (x.filas[0] && x.filas[0].tipo === 'escalera' ? x.filas[0].cant.v.split(/[-–—\/]/).length : 0), rd = num(x.rondas, pas || 1), mn = num(x.min, 0);
    if(mn){ out.minutos += mn; return; }
    if(x.cada && x.rondas){ out.minutos += x.cada * rd / 60; return; }
    var cp = x.cap && (seg(x.cap.v) || { a: num(x.cap, 0) * 60 }).a; if(cp){ out.minutos += cp / 60; return; }
    if(x.on){ var porRonda = x.filas.length > 1 && x.filas.every(function(y){ return /^ronda\s*\d/i.test(y.et || ''); });      /* v118: «Ronda 1 … Ronda 5» es una fila por ronda: 5 × (2 + 2) = 20 min, no 100 */
      out.minutos += (x.on + x.off) * rd * (porRonda ? 1 : Math.max(1, x.filas.length)) / 60; return; }
    var tr0 = x.filas.reduce(function(a, y){ return a + dur(y, pas) * (y.sets ? num(y.sets, 1) : 1); }, 0), ds = x.rest ? (x.rest.b ? (x.rest.a + x.rest.b) / 2 : x.rest.a) : (x.ratio ? tr0 : (rd > 1 && x.fmt !== 'fortime' ? 45 : 0));
    out.minutos += x.fmt === 'acumular' ? tr0 / 60 : (tr0 * rd + ds * Math.max(0, rd - 1)) / 60;
  });
  out.minutos = Math.max(1, Math.round(out.minutos));
  /* clásico: todo el trabajo son series × reps y no hay formato por tiempo, rondas ni reglas */
  var blandos = { 'partes': 1, 'escalera': ejs.length ? 0 : 1, 'nombre-dosis': 0 };
  var fuertes = out.motivos.filter(function(x){ return !blandos[x]; });
  /* plantillas del Banco («- SkiErg x 40 s a ritmo fuerte»): la app y el Builder ya las leen con su propio motor */
  out.banco = ejs.some(function(y){ return /^\s*[-•]\s/.test(LS[y.l]); }) && ejs.every(function(y, n){ return n === 0 || /^\s*[-•]\s/.test(LS[y.l]) && /\s[x×]\s*\d|rest|descanso|pausa/i.test(LS[y.l]); });
  /* dosis en su propio renglón debajo del nombre («3 Series: 10-12 reps | Tempo 3011 | RIR 2»): es el formato de siempre de los planes guardados */
  out.dosada = LS.some(function(x, n){ return n > 0 && /^\s*(?:[-•]\s*)?\d+\s*(?:series?|sets?)\s*(?::|[x×]|de\b)\s*\S/i.test(x); });
  /* «Sentadilla» y debajo «4-6-8-10 reps»: la escalera clásica de un ejercicio, también de siempre */
  var RX_ESCD = /^\s*\d+(?:\s*[-–]\s*\d+){2,}\s*(?:reps?|repeticiones)?\s*(?:\||$)/i;
  if(!out.dosada && fuertes.every(function(x){ return /^(?:escalera|esquema|nombre-dosis|rondas-titulo)$/.test(x); })) out.dosada = LS.some(function(x, n){
    var sig = LS[n + 1] || ''; return n > 0 && RX_ESCD.test(x) && /[a-záéíóúñ]{3}/i.test(LS[n - 1]) && !/[:.]\s*$/.test(LS[n - 1]) && (!sig.trim() || RX_DESC.test(sig) || /^\s*(?:rir|rpe|tempo)\b/i.test(sig) || RX_ESCD.test(LS[n + 2] || ''));
  });
  out.clasico = ejs.length > 0 && ejs.every(function(y){ return y.clasica; });
  out.libre = fuertes.length > 0 && !out.banco && !out.dosada && !(out.clasico && !fuertes.some(function(x){ return !/^(?:rondas|rondas-titulo|nombre-dosis|escalera)$/.test(x); }));
  return out;
}

/* v83 · el bloque en palabras, para el PDF, el mensaje de WhatsApp y la ficha: una parte por sección, con su cabecera («EMOM de 16 min · ronda 1: 65%»),
   los ejercicios con su cantidad y las notas. Solo lee. → [{ cod, cab, tit, filas:[{ et, nombre, cant, det }], notas:[] }] */
function jpFormatoPartes(f){
  var v = function(x){ return x ? String(x.v).trim() : ''; }, min = function(x){ x = v(x); return /[a-z':]/i.test(x) ? x : x + ' min'; };
  return f.secciones.map(function(s){
    var c = [], rd = v(s.rondas), n = rd && (rd === '1' ? '1 ronda' : rd + ' rondas');
    if(s.k === 'puente') return { puente: true, cab: 'Descanso de ' + v(s.rest.t) + ' entre partes', filas: [], notas: [] };
    if(s.fmt === 'emom') c.push((s.cada > 60 ? 'E' + Math.round(s.cada / 60) + 'MOM' : 'EMOM') + (s.min ? ' de ' + min(s.min) : ''));
    else if(s.fmt === 'every') c.push('Cada ' + (v(s.cadaT) || s.cada + ' s') + (rd ? ', ' + rd + ' series' : ''));
    else if(s.fmt === 'amrap') c.push('AMRAP' + (s.min ? ' de ' + min(s.min) : ''));
    else if(s.fmt === 'fortime' || s.fmt === 'chipper') c.push(s.chipper ? 'Chipper por tiempo' : 'For Time', n);
    else if(s.fmt === 'onoff') c.push(jpSegTexto(s.on) + ' de trabajo y ' + jpSegTexto(s.off) + ' de pausa', n);
    else if(s.fmt === 'tabata') c.push('Tabata', n);
    else if(s.fmt === 'continuo') c.push('Todo seguido, sin pausa', rd && rd !== '1' ? n : '');
    else if(s.fmt === 'acumular') c.push('Volumen acumulado', n);
    else if(s.fmt === 'escalera') c.push('Escalera');
    else c.push(n);
    if(s.esquema) c.push(v(s.esquema) + (/rep/i.test(v(s.esquema)) ? '' : ' reps'));
    s.cargas.forEach(function(x){ c.push(x.et.toLowerCase() + ': ' + v(x.t)); });
    if(s.meta) c.push('objetivo por ronda: ' + v(s.meta));
    if(s.cap) c.push('tope ' + min(s.cap));
    if(s.rest && !s.rest.enTexto) c.push('descanso ' + v(s.rest.t) + (s.restNota ? ' ' + s.restNota : ''));
    if(s.ratio) c.push('descanso ' + s.ratio + ' (igual al tiempo de trabajo)'.slice(0, s.ratio === '1:1' ? 99 : 0));
    if(s.ritmo) c.push('ritmo ' + v(s.ritmo));
    var notas = []; if(s.sub) notas.push(s.sub);
    s.textos.forEach(function(x){ var t = x.ls.map(function(l, i){ return (i ? f.lineas[l] : f.lineas[l].slice(x.s || 0)).trim(); }).filter(Boolean).join(' ').replace(/^[:.\s]+/, ''); if(t) notas.push((x.tit && x.k !== 'meta' ? x.tit + ': ' : '') + t); });
    return { cod: s.cod || '', tit: v(s.tit), cab: c.filter(Boolean).join(' · '), notas: notas, filas: s.filas.map(function(y){
      if(y.k === 'desc' || !y.nombre) return { et: y.et || '', desc: true, nombre: y.k === 'desc' ? ('Descanso' + (v(y.cant) ? ' ' + v(y.cant) : '')) : f.lineas[y.l].trim(), cant: '', det: y.nota || '' };
      var q = v(y.cant); if(y.sets && q) q = v(y.sets) + ' × ' + q;
      return { et: y.et || y.cod || '', nombre: v(y.nombre), cant: q, sets: v(y.sets), det: [y.detalle, v(y.carga), v(y.ritmo), v(y.esf), y.lado, y.nota].filter(function(a, i, z){ return a && z.indexOf(a) === i; }).join(' · ') };
    }) };
  });
}
/* v118 · segundos para leer: 120 → «2 min», 90 → «90 s» */
function jpSegTexto(x){ x = +x || 0; return x >= 60 && x % 60 === 0 ? (x / 60) + ' min' : x + ' s'; }

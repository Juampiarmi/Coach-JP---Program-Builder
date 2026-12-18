/* =========================================================
   v86 · VENTANA «PROGRESIÓN Y CARGAS» (Builder)
   Por día: arriba se pega lo que mandó el alumno (pesos, reps, RPE) y abajo queda la propuesta de S2, S3 y S4 de cada ejercicio, lista para editar.
   Lo marcado se escribe con «Aplicar» (Ctrl+Z lo deshace). Una semana con dosis propia aparece como «Tuya», sin marcar. El texto pegado vive solo en la pestaña (sin claves nuevas);
   los 1RM van a la ficha (ath.marcas, el formato de siempre) únicamente con su botón. Cálculo: progresion-calculo.js (window.JPX).
   ========================================================= */
(function(){
  'use strict';
  var X = window.JPX; if(!X || X.abrir) return;
  var D = document, UI = { texto: {}, modo: 'auto', dia: 0, celdas: {}, rep: null }, cm = X.cm, num = X.num;
  function S_(){ try{ return window.eval('S'); }catch(e){ return null; } }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function aviso(t, k){ try{ window.toast(t, k); }catch(e){} }
  function ath_(){ var S = S_(); return S && (S.athletes || []).filter(function(a){ return a.id === S.activeId; })[0]; }
  function nombreDia(d, i){ var t = d.title && !/^d[ií]a\s*\d+$/i.test(d.title) ? ' · ' + esc(d.title) : ''; return 'Día ' + (i + 1) + t; }

  function kgDe(m, texto){
    if(!m) return ''; var o = X.leer(texto); if(o.k !== 'dosis' || !o.d.reps) return '';
    if(o.carga && /%/.test(o.carga.v)){ var ps = o.carga.v.replace('%', '').split(/\s*[-–]\s*/).map(num); return X.rango(X.kilos(m.rm * ps[0] / 100), X.kilos(m.rm * ps[ps.length - 1] / 100)) + ' kg'; }
    var x = /^(\d+)(?:\s*[-–]\s*(\d+))?$/.exec(o.d.reps.v); if(!x || !o.rir) return '';
    var e = X.efecto(o, [8, 8]); return cm(X.kilos(m.rm * X.pct((+x[1] + +(x[2] || x[1])) / 2, (e.lo + e.hi) / 2) / 100)) + ' kg';
  }
  function celda(r, c, m){
    var q = [r.di, r.b, r.i, c.k].join('|'), u = UI.celdas[q] || {}, fija = c.est === 'base' || c.est === 'otra', on = !fija && (u.on != null ? u.on : c.est !== 'tuya');
    var tx = u.tx != null ? u.tx : on ? c.sug : c.est === 'sug' ? r.celdas[0].actual : c.actual, kg = kgDe(m, tx);
    var lb = c.est === 'base' ? 'Base' : c.est === 'otra' ? 'Otro ejercicio' : on ? (c.est === 'tuya' ? 'Reemplaza la tuya' : 'Sugerencia') : c.est === 'tuya' ? 'Tuya' : c.k ? 'Igual a S1' : 'Base';
    return '<div class="jpx-c' + (on ? ' on' : '') + '" data-q="' + esc(q) + '"><div class="jpx-ch"><b>S' + (c.k + 1) + '</b>' +
      (fija ? '<span>' + lb + '</span>' : '<label><input type="checkbox" data-jpx="on"' + (on ? ' checked' : '') + '><span>' + lb + '</span></label>') + '</div>' +
      (on ? '<textarea rows="2" data-jpx="tx" aria-label="' + esc(r.nombre) + ', semana ' + (c.k + 1) + '" spellcheck="false">' + esc(tx) + '</textarea>' : '<p>' + esc(tx || 'Esta semana usa otro ejercicio') + '</p>') + '<small>' + (kg ? '≈ ' + esc(kg) : '') + '</small></div>';
  }
  function marcaTxt(m, r){
    if(!m) return 'Sin carga de referencia';
    var x = '', o = m.de === 'reporte' && m.s.rpe ? X.leer(r.celdas[0].actual) : null;
    if(o && o.k === 'dosis' && o.rir){ var e = X.efecto(o, [8, 8]); x = m.s.rpe > e.hi + 0.4 ? ' · salió más duro que lo pautado' : m.s.rpe < e.lo - 0.4 ? ' · salió más liviano que lo pautado' : ''; }
    return '1RM ' + m.conf + ' ' + Math.round(m.rm) + ' kg · ' + (m.de === 'ficha' ? 'ficha ' : 'reporte ') + cm(m.s.kg) + ' × ' + m.s.reps + (m.s.rpe ? ' a RPE ' + cm(m.s.rpe) : '') + x;
  }
  function contar(ov){ var n = ov.querySelectorAll('.jpx-c.on').length, b = ov.querySelector('[data-jpx="aplicar"]'); b.disabled = !n; b.textContent = n ? 'Aplicar ' + n + (n === 1 ? ' cambio' : ' cambios') : 'Nada marcado para aplicar'; }
  function tabla(ov){
    var a = ath_(), p = plan(S_().activeId), h = '', ant = null, ds = UI.dia === 'todos' ? p.dias.map(function(_, i){ return i; }) : [UI.dia];
    ds.forEach(function(di){ X.filas(p, di, { modo: UI.modo }).forEach(function(r){
      if(UI.dia === 'todos' && ant !== di){ ant = di; h += '<h4>' + nombreDia(p.dias[di], di) + '</h4>'; }
      var m = X.marca(a, r.nombre, UI.rep);
      h += '<section class="jpx-f"><header><b>' + esc(r.nombre.replace(/\s*\([^()]*\)\s*$/, '')) + '</b><small>' + esc(marcaTxt(m, r)) + '</small></header><div class="jpx-g">' + r.celdas.map(function(c){ return celda(r, c, m); }).join('') + '</div></section>';
    }); });
    ov.querySelector('.jpx-t').innerHTML = h || '<p class="jpx-v">Este día no tiene ejercicios con series y reps.</p>'; contar(ov);
  }
  function reporte(ov){
    var t = UI.texto[S_().activeId] || '', r = UI.rep = t.trim() ? X.leerReporte(t) : null, h = '';
    if(r){
      h = r.ejercicios.map(function(e){ return '<li><b>' + esc(e.nombre) + '</b><span>1RM ' + e.conf + ' ' + Math.round(e.rm) + ' kg</span><small>' + cm(e.mejor.kg) + ' kg × ' + e.mejor.reps + (e.mejor.rpe ? ' a RPE ' + cm(e.mejor.rpe) : ', sin RPE: cálculo prudente') + '</small></li>'; }).join('');
      h = (h ? '<ul>' + h + '</ul>' : '<p>No encontré pesos y reps. Probá con «Press de banca 80x8 RPE 8».</p>') +
        (r.rpeSesion || r.nota ? '<p>' + (r.rpeSesion ? 'RPE de la sesión: ' + cm(r.rpeSesion) + '. ' : '') + (r.nota ? 'Nota: ' + esc(r.nota) : '') + '</p>' : '') +
        (r.sinLeer.length ? '<p class="mal">Sin leer: ' + esc(r.sinLeer.slice(0, 4).join(' · ')) + (r.sinLeer.length > 4 ? ' y ' + (r.sinLeer.length - 4) + ' más' : '') + '</p>' : '') +
        (r.ejercicios.length ? '<button type="button" data-jpx="ficha">Guardar 1RM en la ficha</button>' : '');
    }
    ov.querySelector('.jpx-r').innerHTML = h;
  }
  function pintar(ov){
    var S = S_(), p = plan(S.activeId), a = ath_(), t = UI.texto[S.activeId] || '';
    ov.innerHTML = '<div class="jpx" role="dialog" aria-modal="true" aria-label="Progresión y cargas"><div class="jpx-h"><div><b>Progresión y cargas</b><small>' + esc(fullName(a)) + '</small></div>' +
      '<button type="button" data-jpx="cerrar" aria-label="Cerrar"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div><div class="jpx-s">' +
      '<div class="jpx-o"><label>Día<select data-jpx="dia">' + p.dias.map(function(d, i){ return '<option value="' + i + '"' + (UI.dia === i ? ' selected' : '') + '>' + nombreDia(d, i) + '</option>'; }).join('') + '<option value="todos"' + (UI.dia === 'todos' ? ' selected' : '') + '>Todos los días</option></select></label>' +
      '<label>Escribir con<select data-jpx="modo"><option value="auto">Lo que usa la semana 1</option><option value="rpe">RPE</option><option value="rpepct">RPE y %</option></select></label></div>' +
      '<details class="jpx-d"' + (t ? ' open' : '') + '><summary>Cargas y reporte del alumno</summary><textarea data-jpx="rep" rows="5" spellcheck="false" aria-label="Cargas y reporte del alumno" placeholder="Pegá el reporte de WhatsApp o escribí:&#10;Press de banca 80x8 RPE 8&#10;Sentadilla 100 kg x 5 (RPE 9)&#10;Remo con barra 60 kg 10, 10, 9">' + esc(t) + '</textarea><div class="jpx-r"></div></details>' +
      '<div class="jpx-t"></div><details class="jpx-d"><summary>Cómo se calcula</summary><p>S2 llega al tope del RPE de S1, S3 suma un punto (9-10 solo en aislamiento y máquinas) y S4 descarga a RPE 6-7 con menos series. Cuando sube el RPE, bajan un poco las reps.</p><p>% = 1 / (1 + (reps + reps en reserva) / 30), redondeado a 2,5. Los kilos salen de ese % y del 1RM. Con más de 12 reps el 1RM es solo orientativo.</p></details></div>' +
      '<div class="jpx-p"><button type="button" class="sec" data-jpx="ondular">Ondular todo el mesociclo</button><button type="button" data-jpx="aplicar"></button></div></div>';
    ov.querySelector('[data-jpx="modo"]').value = UI.modo; reporte(ov); tabla(ov);
  }
  function cerrar(){ clearTimeout(UI.T); var o = D.getElementById('jpxOv'); if(o) o.remove(); }
  function guardarFicha(){
    var a = ath_(), n = 0, alta = 0; if(!a || !UI.rep) return 0; a.marcas = Array.isArray(a.marcas) ? a.marcas : [];
    UI.rep.ejercicios.forEach(function(e){
      if(e.conf === 'orientativo') return; var v = Math.round(e.rm * 2) / 2, i = -1; a.marcas.forEach(function(m, j){ if(normEx(m.nombre) === normEx(e.nombre)) i = j; });
      if(i >= 0 && X.rm(num(a.marcas[i].kg), parseInt(a.marcas[i].reps, 10) || 1, 10) >= v){ alta++; return; }      /* nunca baja una marca ya cargada */
      var nu = { nombre: e.nombre, kg: v, reps: 1, fecha: new Date().toISOString().slice(0, 10) }; if(i >= 0) a.marcas[i] = nu; else a.marcas.push(nu); n++;
    });
    if(n) save(); aviso(n + (n === 1 ? ' marca guardada' : ' marcas guardadas') + ' en la ficha' + (alta ? ' · ' + alta + ' ya tenía' + (alta > 1 ? 'n' : '') + ' una igual o más alta' : '')); return n;
  }
  function escribir(ov){
    var cs = []; ov.querySelectorAll('.jpx-c.on').forEach(function(c){ var q = c.getAttribute('data-q').split('|'), tx = c.querySelector('textarea'); if(tx) cs.push({ di: +q[0], b: q[1], i: +q[2], k: +q[3], texto: tx.value }); });
    if(window.CoachUndo && CoachUndo.vigilar) CoachUndo.vigilar('Progresión S1–S4');
    var n = X.aplicar(plan(S_().activeId), cs); UI.celdas = {}; if(n){ save(); renderBuilder(); } tabla(ov); aviso(n + (n === 1 ? ' dosis escrita' : ' dosis escritas') + '. Ctrl+Z lo deshace'); return n;
  }
  function abrir(){
    var S = S_(); if(!S || !S.activeId || !plan(S.activeId)){ aviso('Elegí un alumno primero', 'err'); return null; }
    if(esPlanCFActivo(plan(S.activeId))){ aviso('En CrossFit cada semana se escribe aparte. Esta ventana es para fuerza e hipertrofia', 'warn'); return null; }
    cerrar(); UI.dia = S.ui.day || 0; UI.celdas = {}; var ov = D.createElement('div'); ov.id = 'jpxOv'; D.body.appendChild(ov); pintar(ov);
    ov.addEventListener('click', function(e){
      if(e.target === ov) return cerrar(); var b = e.target.closest('button[data-jpx]'), k = b && b.getAttribute('data-jpx');
      if(k === 'cerrar') cerrar(); else if(k === 'ficha') guardarFicha(); else if(k === 'aplicar') escribir(ov);
      else if(k === 'ondular'){ var bo = D.querySelector('#dayPanel [data-ondularmeso]'); if(bo){ cerrar(); bo.click(); } else aviso('Este día no tiene bloques para ondular', 'warn'); }
    });
    ov.addEventListener('input', function(e){
      var k = e.target.getAttribute('data-jpx');
      if(k === 'rep'){ UI.texto[S_().activeId] = e.target.value; clearTimeout(UI.T); UI.T = setTimeout(function(){ reporte(ov); tabla(ov); }, 250); }
      else if(k === 'tx') UI.celdas[e.target.closest('.jpx-c').getAttribute('data-q')] = { on: true, tx: e.target.value };
    });
    ov.addEventListener('change', function(e){
      var k = e.target.getAttribute('data-jpx');
      if(k === 'on') UI.celdas[e.target.closest('.jpx-c').getAttribute('data-q')] = { on: e.target.checked };
      else if(k === 'dia' || k === 'modo'){ UI.celdas = {}; if(k === 'modo') UI.modo = e.target.value; else UI.dia = e.target.value === 'todos' ? 'todos' : +e.target.value; } else return;
      tabla(ov);
    });
    return ov;
  }
  D.addEventListener('keydown', function(e){ if(e.key === 'Escape') cerrar(); });
  D.addEventListener('click', function(e){ if(e.target.closest && e.target.closest('[data-jpxabrir]')) abrir(); });
  X.abrir = abrir; X.cerrar = cerrar;
  if(window.JPP && typeof window.JPP.sumarComandos === 'function') window.JPP.sumarComandos(function(){ return [{ g: 'Acción', t: 'Progresión S1–S4 y cargas del alumno (RPE y %)', run: abrir }]; });
})();

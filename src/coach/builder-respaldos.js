/* =========================================================
   v58 · RESPALDO ANTES DE FUSIONAR (Builder) — IndexedDB «coachjp_respaldos» › store «fusiones» (clave aprobada por el coach)
   Antes de cada «Fusionar» (y de «Reemplazar lo local») se guarda una foto de lo que tiene ESTE equipo: alumnos, biblioteca, planes, sedes y borrados.
     · No cuenta para los ~5 MB de localStorage y sobrevive a cerrar la app en el celular.
     · Se guardan los últimos 5, más los FIJOS (antes-de-fase2), que nunca se borran solos; restaurar uno guarda antes una foto del estado actual (también se puede deshacer).
     · Si en la fusión hubo planes editados en los dos lados, la versión de la nube que NO se aplicó queda anexada al respaldo (conflictos).
   No toca localStorage ni ninguna clave existente. API: window.JPRes = { guardar, listar, anexar, restaurar, abrir }.
   Registro: { id: ms, motivo: 'fusion' | 'reemplazo' | 'antes-de-restaurar', equipo: 'celular' | 'pc', resumen, datos: {...}, conflictos?: { athId: planDeLaNube } }
========================================================= */
(function(){
  'use strict';
  if(window.JPRes) return;
  var DB = 'coachjp_respaldos', ST = 'fusiones', MAX = 5, FIJOS = { 'antes-de-fase2': 1 }, D = document;
  function S_(){ try{ return window.eval('S'); }catch(e){ return null; } }
  function esc(s){ return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function aviso(t, k){ try{ if(typeof window.toast === 'function') window.toast(t, k); }catch(e){} }
  function clon(x){ return x == null ? x : JSON.parse(JSON.stringify(x)); }
  function abrirDB(){
    return new Promise(function(res, rej){
      if(!window.indexedDB) return rej(new Error('Este navegador no tiene IndexedDB'));
      var q = indexedDB.open(DB, 2);      /* v59: versión 2 = 'fusiones' + 'rescate' (copias de rescate, index.src.html) */
      q.onupgradeneeded = function(){ var db = q.result; ['fusiones', 'rescate'].forEach(function(n){ if(!db.objectStoreNames.contains(n)) db.createObjectStore(n, { keyPath: 'id' }); }); };
      q.onsuccess = function(){ res(q.result); };
      q.onerror = function(){ rej(q.error || new Error('No se pudo abrir los respaldos')); };
    });
  }
  function tx(modo, fn){
    return abrirDB().then(function(db){
      return new Promise(function(res, rej){
        var t = db.transaction(ST, modo), out = fn(t.objectStore(ST));
        t.oncomplete = function(){ db.close(); res(out && 'result' in out ? out.result : out); };
        t.onerror = t.onabort = function(){ db.close(); rej(t.error || new Error('No se pudo escribir el respaldo')); };
      });
    });
  }
  function equipo(){ return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent || '') ? 'celular' : 'pc'; }
  function foto(){
    var S = S_() || {};
    return { athletes: clon(S.athletes || []), exercises: clon(S.exercises || []), plans: clon(S.plans || {}), sedes: clon(S.sedes || []),
      borrados: clon(S.borrados || {}), planesBorrados: clon(S.planesBorrados || {}), activeId: S.activeId || null };
  }
  function resumen(d){ return (d.athletes || []).length + ' alumnos · ' + Object.keys(d.plans || {}).length + ' planes'; }
  function listar(){
    return tx('readonly', function(st){ return st.getAll(); }).then(function(all){
      return (all || []).map(function(r){ return { id: r.id, motivo: r.motivo, equipo: r.equipo, resumen: r.resumen, conflictos: r.conflictos ? Object.keys(r.conflictos).length : 0 }; })
        .sort(function(a, b){ return b.id - a.id; });
    });
  }
  function podar(){
    return listar().then(function(l){ var viejos = l.filter(function(r){ return !FIJOS[r.motivo]; }).slice(MAX); if(!viejos.length) return; return tx('readwrite', function(st){ viejos.forEach(function(r){ st.delete(r.id); }); }); });
  }
  function guardar(motivo){
    var d = foto(), reg = { id: Date.now(), motivo: motivo || 'fusion', equipo: equipo(), resumen: resumen(d), datos: d };
    return tx('readwrite', function(st){ st.put(reg); }).then(podar).then(function(){ return reg.id; });
  }
  function leer(id){ return tx('readonly', function(st){ return st.get(id); }); }
  function anexar(id, extra){
    return tx('readwrite', function(st){ var g = st.get(id); g.onsuccess = function(){ var r = g.result; if(r){ Object.keys(extra || {}).forEach(function(k){ r[k] = extra[k]; }); st.put(r); } }; });
  }
  function repintarTodo(){ ['renderAthletes', 'renderLibrary', 'renderBuilder', 'renderSedes', 'renderHome', 'renderAgenda', 'renderMetricas'].forEach(function(f){ if(typeof window[f] === 'function'){ try{ window[f](); }catch(e){} } }); }
  /* restaurar: primero una foto del estado actual (por si fue un error), después se vuelve a lo respaldado; al guardar, lo restaurado queda como edición de ESTE equipo */
  function restaurar(id){
    return leer(id).then(function(r){
      if(!r || !r.datos) throw new Error('No encontré ese respaldo');
      return guardar('antes-de-restaurar').then(function(){
        var S = S_(), d = r.datos; if(!S) throw new Error('El Builder no está listo');
        window.__jpBorradoOk = true;      /* vuelta atrás deliberada */
        S.athletes = clon(d.athletes || []); S.exercises = clon(d.exercises || []); S.plans = clon(d.plans || {}); S.sedes = clon(d.sedes || []);
        S.borrados = clon(d.borrados || {}); S.planesBorrados = clon(d.planesBorrados || {}); if(d.activeId) S.activeId = d.activeId;
        try{ if(typeof window.save === 'function') window.save(); }catch(e){}
        repintarTodo();
        return r;
      });
    });
  }
  /* ---------- UI: aviso con «Deshacer» después de fusionar y lista en la configuración de la nube ---------- */
  function cuando(id){ var d = new Date(id); return d.toLocaleDateString('es-AR', { day: '2-digit', month: '2-digit' }) + ' ' + d.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' }); }
  var MOT = { fusion: 'Antes de fusionar', reemplazo: 'Antes de reemplazar con la nube', 'antes-de-restaurar': 'Antes de restaurar un respaldo', 'antes-de-tipsdic': 'Antes de guardar los tips una sola vez', 'antes-de-fase2': 'Antes de fijar el lugar de las cargas' };
  function avisoFusion(id, conflictos){
    var v = D.getElementById('jpResAviso'); if(v) v.remove();
    v = D.createElement('div'); v.id = 'jpResAviso'; v.className = 'jpres-aviso'; v.setAttribute('role', 'status');
    v.innerHTML = '<div><b>Fusión aplicada · respaldo guardado</b><small>' + (conflictos ? conflictos + (conflictos === 1 ? ' plan editado en los dos lados: quedó tu versión de este equipo y la de la nube, en el respaldo.' : ' planes editados en los dos lados: quedaron tus versiones de este equipo y las de la nube, en el respaldo.') : 'Si algo no quedó como esperabas, podés volver atrás.') + '</small></div>' +
      '<button type="button" data-jpres="deshacer" data-id="' + id + '">Deshacer</button><button type="button" class="x" data-jpres="cerrar-aviso" aria-label="Cerrar">&times;</button>';
    D.body.appendChild(v);
    setTimeout(function(){ var a = D.getElementById('jpResAviso'); if(a && a === v) a.remove(); }, 30000);
  }
  function pintarLista(cont){
    if(!cont) return;
    listar().then(function(l){
      cont.innerHTML = '<div class="jpres-t"><b>Respaldos antes de fusionar</b><small>Los últimos ' + MAX + ', guardados en este equipo (no ocupan la memoria de 5 MB).</small></div>' +
        (l.length ? l.map(function(r){ return '<div class="jpres-f"><div><b>' + esc(MOT[r.motivo] || r.motivo) + ' · ' + esc(cuando(r.id)) + '</b><small>' + esc(r.resumen) + ' · ' + esc(r.equipo) + (r.conflictos ? ' · ' + r.conflictos + ' en conflicto' : '') + (FIJOS[r.motivo] ? ' · fijo, no se borra solo' : '') + '</small></div>' +
          '<button type="button" data-jpres="restaurar" data-id="' + r.id + '">Restaurar</button></div>'; }).join('') : '<p class="jpres-v">Todavía no hay respaldos: se crean solos antes de cada fusión.</p>');
    }, function(e){ cont.innerHTML = '<p class="jpres-v">No se pudieron leer los respaldos: ' + esc(e && e.message || e) + '</p>'; });
  }
  function montarLista(){
    var mb = D.querySelector('#mCloud .modal-b'); if(!mb) return null;
    var c = D.getElementById('jpResLista'); if(!c){ c = D.createElement('div'); c.id = 'jpResLista'; c.className = 'jpres-lista'; mb.appendChild(c); }
    pintarLista(c); return c;
  }
  function abrir(){ try{ if(typeof window.openModal === 'function') window.openModal('mCloud'); }catch(e){} return montarLista(); }
  function confirmarRestaurar(id){
    if(!confirm('¿Volver a como estaba este equipo en ese momento? Antes se guarda un respaldo de lo que hay ahora, así que también se puede deshacer.')) return;
    restaurar(id).then(function(){ aviso('Respaldo restaurado · lo de antes quedó guardado por si querés volver'); var a = D.getElementById('jpResAviso'); if(a) a.remove(); montarLista(); },
      function(e){ aviso('No se pudo restaurar: ' + (e && e.message || e), 'err'); });
  }
  D.addEventListener('click', function(e){
    var b = e.target && e.target.closest && e.target.closest('[data-jpres]'); if(!b) return;
    var k = b.getAttribute('data-jpres'), id = parseInt(b.getAttribute('data-id'), 10);
    if(k === 'cerrar-aviso'){ var a = D.getElementById('jpResAviso'); if(a) a.remove(); return; }
    if(k === 'deshacer' || k === 'restaurar'){ e.preventDefault(); confirmarRestaurar(id); }
  });
  /* la lista se refresca cada vez que se abre la configuración de la nube */
  (function(){
    var m = D.getElementById('mCloud'); if(!m || !window.MutationObserver) return;
    new MutationObserver(function(){ if(m.classList.contains('on')) montarLista(); }).observe(m, { attributes: true, attributeFilter: ['class'] });
  })();
  if(window.JPP && typeof window.JPP.sumarComandos === 'function') window.JPP.sumarComandos(function(){ return [{ g: 'Acción', t: 'Respaldos antes de fusionar (restaurar)', run: abrir }]; });
  window.JPRes = { guardar: guardar, listar: listar, anexar: anexar, restaurar: restaurar, abrir: abrir, avisoFusion: avisoFusion, leer: leer };
})();

/* Coach JP · Service Worker de la app del alumno (y del panel).
   - Network-first: siempre trae la versión fresca; usa la caché sólo sin conexión.
   - Push remoto (infraestructura lista) y click de notificación.
   - Aviso de timer en segundo plano: la página manda
       { tipo:'jp-timer', accion:'programar', at:<epoch ms>, titulo, cuerpo }
     o { tipo:'jp-timer', accion:'cancelar' }. A la hora `at` se muestra la
     notificación local "tiempo cumplido" SÓLO si ninguna ventana de la app
     está visible (si el alumno la está mirando, el propio timer ya avisó).
     Best effort: el sistema operativo puede dormir el SW antes de tiempo. */
/* Voz del timer (voz/manifest.json + voz/<idioma>/<frase>.mp3?v=<hash>): caché PROPIA, que no se borra al subir de versión (su nombre no empieza con "coachjp-athlete-").
   Los mp3 se sirven cache-first (el hash ?v= del manifest cambia la URL cuando una frase cambia); el manifest, network-first con respaldo en esta caché.
   La página manda { tipo:'jp-voz', accion:'precachear', urls:[...] } al activar la voz: se guardan todos los clips del idioma y se descartan los que ya no están en la lista. */
const VOZ = 'coachjp-voz-v1';
const esVoz = u => /\/voz\/(manifest\.json|[a-z]{2}\/[\w-]+\.mp3)$/.test(u.pathname);
const CACHE = 'coachjp-athlete-v106';      /* v123: videos del bloque en la pestaña «Videos» del pie (plegada, miniaturas oscuras y el mismo reproductor), fuera del renglón; foquito solo junto al nombre del ejercicio que tiene tip (los «A2 · EJECUCIÓN» del bloque van al 2.º ejercicio); nota del bloque al foquito de la cabecera; Warm up en 2 partes con columnas parejas, «5+5» en REPS y la pausa de la ronda en su renglón; series de bajada con SETS · REPS · CARGA en una fila */
// const CACHE = 'coachjp-athlete-v105';      /* v121b: días viejos escritos en notación CrossFit leídos como canónicos (sin «01» suelto, FUERZA en vez de hipertrofia por defecto, cada bloque con su categoría), títulos y cargas con corte parejo, barra del día con fundido */
// const CACHE = 'coachjp-athlete-v104';      /* v121: sin Estándar / Extendida en días CrossFit e híbridos, Warm up compacto, fuerza sin «01» ni pausa repetida, accesorios encadenados en un bloque, tips de CrossFit al foquito, intervalo «Cada 1:30» y barra del día sin filtraciones */
// const CACHE = 'coachjp-athlete-v98';      /* v115: notas y explicaciones del coach (CrossFit) y el objetivo / tips escritos dentro de un bloque libre van al foquito, como en Bodybuilding */
// const CACHE = 'coachjp-athlete-v97';      /* v113: importador con columnas «|», badge de modalidad junto a la categoría, intervalos con su descanso y superset de zona media en el naranja de los bisets */
// const CACHE = 'coachjp-athlete-v96';      /* v112 · header en el dorado del escudo, trabajos especiales (EMOM, AMRAP, Every, 1:1 / 2:1, circuitos, core) leídos por la Tabla */
/* v95 · 'coachjp-athlete-v95';   /* v111: recuadros HUD (escuadras de la placa SEMANA) en semana/día, descansos y número de bloque; descanso con la paleta de la Tabla; cierre sin halo, Story secundaria y resumen con barra; Core/cardio/EMOM siempre abiertos en la Tabla  */
/* v94 ·    /* v110b: letra Chica / Normal / Grande (Chica = el Normal de antes; la tabla sigue a la escala, 139-escala-letra.css) y el ícono de imprimir deja la hoja A4 en pantalla cuando el navegador no abre la impresión */
/* v93 · v110: la sesión se ve directo en tabla (sin selector Detalle / Tabla; Imprimir queda como ícono), el video de cada fila muestra su miniatura (jpMiniatura) con play sutil y «Volver a la tabla» va arriba, debajo de la barra del día; botón «+» en la cabecera con la ventana «Registro del día» (solo ejercicios con carga en la lista y el contador; los sin kg plegados en «Sin carga / Notas»; cada serie abre la misma hoja de registro de la tarjeta: mismas claves, historial y KG / LBS; CrossFit: cuerda, shoulder taps y HSW sin kg, «Barbell Row» con kg; nombres sin la «x» suelta) y la hoja de registro sin la leyenda fija «80 sugerido · 82,5 ajustado por vos», rótulos SETS / REPS / CARGA / PAUSA con tinte y filete degradado bajo la cabecera. v109: vista Tabla opcional (selector Detalle / Tabla e Imprimir sobre los bloques: la sesión como planilla con bloques numerados y solo las columnas que usa cada bloque, alineadas; lleva a la tarjeta para registrar, abre el video, los tips de coaching, el descanso y el reloj del WOD) y hoja A4 para imprimir; «Ver foco del día» en lugar de «directiva táctica»; solo presentación, no guarda nada (las cargas, el historial y el plan no cambian). v99: encabezados «Abductores máquina» y «Tríceps a una mano» sin «sentado» (solo el nombre corto de la tarjeta; el nombre completo, las cargas y el plan no cambian). v98: encabezado «Femoral boca abajo» en lugar de «Femoral acostado» (solo el nombre corto de la tarjeta; el nombre completo, las cargas y el plan no cambian). v97: encabezado sin «sentado» en el curl femoral y la elevación de talones sentados de la biblioteca (solo el nombre corto de la tarjeta; el nombre completo, las cargas y el plan no cambian). v96: nombres cortos de los bloques nuevos de pecho, espalda y hombro (solo el encabezado de la tarjeta). v95: nombres cortos de los bloques nuevos de glúteo, pierna, isquios y core (solo el encabezado de la tarjeta). v92: encabezado corto del ejercicio (código, nombre corto y un solo chip) con tempo, RIR y semana anterior en las pautas. v91: pautas cortas del Banco (la hoja de registro lee EJECUCIÓN); v89: cada ejercicio guarda sus cargas siempre en el mismo lugar aunque el coach agregue notas, cambie el orden o arme un biset (campo claves), y se buscan también donde estaban antes. v88: tramos completos en bisets, dos renglones de dosis como un solo ejercicio y la pausa de la repetición como nota, sin mover cargas. v87: estilo premium del alumno (una superficie por bloque, encabezado del ejercicio en una fila, pautas en lista plana, Modo Claro con carácter). v81: arranque en frío sin saltos (la pantalla de carga espera a que el diseño esté quieto), RPE y % leídos como parte de la dosis, textos largos con «Ver más». v77: bloque y biset más limpios (un solo margen, encabezado alineado, sin recuadros repetidos, A1 y A2 más juntos), video y Cambiar iguales, COMPLETAR BLOQUE con más presencia; v76: el RIR escrito con decimales («RIR 1,5») se lee entero. v75: el descanso solo aparece (y el reloj solo arranca) si el coach lo escribió, con el valor exacto: series rectas, escaleras, bisets y WOD; «al fallo» centrado con la dosis. v74: superficies en capas (bloque con brillo cálido tenue, tarjetas internas en vidrio liviano), rótulo del bloque en dos renglones sin «·» ni «]» sueltos, ACTIVACIÓN con aire, Cambiar y video parejos, REGISTRO DEL WOD legible con RX / SCALED activo en naranja y cierre con un mismo ritmo y la firma más cerca. v73: fondo en capas: una sola grilla tenue y abierta sobre un degradado azul noche, bloques y tablero con brillo y sombra sin tramas propias, biset con cuerpo sin renglones. v72: biset con fondo azul noche con profundidad, rótulos sin «· FUERZA ]» suelto, conector, registro y tips armonizados. v70: bloque más limpio: la placa «[ 06 / 07 ]» va dentro del encabezado del bloque (ya no montada sobre el borde), el biset con menos líneas (un recuadro tenue, una sola guía naranja fina, sin rayas sobre las cifras ni junto a SIN PAUSA) y nombre, video y Cambiar alineados como un grupo de 44 px. v65: la placa «01 / 08» de la Activación ya no queda mordida, bloques con biset con el borde exterior desvanecido y un solo contenedor interno, y panel SESIÓN COMPLETA sin emojis y en vidrio: marcar el día ya no abre WhatsApp en el mismo toque (primero RPE y comentarios, después enviar), el RPE elegido viaja en el reporte y al volver queda REPORTE ENVIADO. v64: cada bloque con su posición en el día («01 / 07» en una placa dorada fina), COMPLETAR BLOQUE sin salto de la vista, dorado sutil en filetes de las pautas, SET-UP / EJECUCIÓN / CUIDADO con el mismo vidrio, Criterio del día en oraciones, pie con aire sobre el botón flotante y Story Card sin la barrita blanca cuando todavía no hay cargas (botones en vidrio). v63: placa de marca: cifras en blanco + naranja Coach JP (#EE5A12) en lugar de dorado (reps, escalera, número de estación, D1 y el botón flotante), rondas pendientes en vidrio neutro y angulares con cargas más legibles, miniaturas encuadradas al centro (sin los títulos del video), nombre centrado en su caja y botón flotante con más margen que se aparta también de Cambiar, el video y el descanso. v62: fondo azul noche / pizarra (antes casi negro) con paneles de vidrio que se separan mejor; fichas SERIE y rondas del biset más livianas (serie hecha en vidrio con tinte naranja, sin resplandores); hoja de carga sin «sugerido» repetido y con Registrar / y descansar en vidrio; DROP-SET más suave y FINALIZAR DÍA Y ENVIAR REPORTE en vidrio con tinte naranja. v61: refinado HUD: header con más aire (escudo y ACTIVO sobrios, filete cian sobre los selectores), barra fija con el título del día en hasta dos renglones y TIMER en vidrio fino, ESTÁNDAR / EXTENDIDA con la opción activa en vidrio oscuro (sin relleno naranja sólido), métricas parejas, INICIAR DESCANSO más fino (44 px), nombres largos sin palabras partidas («Cambiar» como ícono bajo el video), SIN PAUSA, ícono de pautas y miniaturas de video en vidrio fino. v60: entre estaciones seguidas de Fuerza / Hipertrofia (01 → 02) un conector sobrio en vidrio oscuro «BLOQUES CONSECUTIVOS · PASÁ AL SIGUIENTE». v59: INICIAR DESCANSO como píldora compacta y centrada (44 px, filete cian fino), botón de ACTIVACIÓN más visible (naranja, cian al completar) y videos de la activación junto a cada ejercicio. v58: rondas del biset / triset en vidrio táctico (HECHA con filete y barra naranja, EN CURSO cian, PENDIENTE punteada; letras A1/A2 en contorno), INICIAR DESCANSO y COMPLETAR BLOQUE finos, y nombres largos de estación que entran enteros en el celular. v56: en la escalera todos los números van en el mismo dorado y los guiones separadores en cian. v55: la escalera se lee en un solo renglón centrado (20 - 18 - 16 - 14 - 12 REPS), sin casillas, sin cuadro ronda por ronda ni 20 → 12; el número que sigue va en cian y el biset sigue enlazado. v54: escalera numerada #1, #2… (no S1, que son semanas), más sobria y con el escalón que sigue marcado; dos ejercicios con la misma escalera y sin pausa propia van como biset con el cuadro RONDA POR RONDA (A1 → A2 en cada escalón). v53: pirámides y escaleras como tira centrada (ESCALERA · N SERIES, un escalón por serie) y bisets enlazados también con título «Biserie», letras con guion (C1 - …) o pausa 0 explícita entre ejercicios. v52: al completar el último día de la última semana, la tarjeta de fin de sesión suma «CIERRE DEL MESOCICLO» (sesiones cumplidas, tonelaje total y por semana, mejores marcas y una lectura para el próximo bloque). v51: «máquina ocupada»: cada ejercicio con alternativas trae «Cambiar» (solo por esa sesión: hoja con las alternativas de su familia, «Hoy en lugar de …» y «Volver al original»); las cargas del reemplazo no se mezclan con las del ejercicio original y el coach lo ve en su tablero. v50: la hoja de registro muestra «SUGERIDO HOY» en la serie que decide la carga del día (el mismo peso que ya proponía el casillero, con su razón: subís, mismo peso, descarga, según tu marca o primera vez) y el RPE de la semana junto al objetivo de reps. v47: el selector ESTÁNDAR · 60 MIN / EXTENDIDA · 90 MIN solo aparece en los días con cardio (sin él, el día muestra todos sus bloques) y el coach puede forzarlo desde el Builder. v45: rótulos de tips tolerantes, video siempre al lado del ejercicio (equivalencias español / inglés), selectores y menús de Semana y Día con piel HUD y filas en columnas, RPE objetivo por semana gradual y el ícono de ACTIVACIÓN que no se pierde al cambiar de semana. v44: hoja de registro con referencias de carga (Última vez, discos por lado y aproximación con barra), «✓ y descansar» en un toque y paso al ejercicio siguiente al completar uno. v43: la misma piel HUD en CrossFit & Hyrox (tableros con grilla y vidrio, Chakra Petch, INICIAR WOD naranja, SCORE vidriado, pautas sin emojis, estaciones naranja / cian) y el ícono de ACTIVACIÓN de CrossFit con su medida. v42: sesión más ágil (hoja de registro con KG / LBS, −5 / +5, «Repetir» y «% RM»; Cargas de RM y % integrada; descanso con −/+ tiempo, Pausa / Seguir, Saltar y «Sigue»), la misma piel HUD (vidrio + grilla, Chakra Petch, naranja / cian) en todo lo que se abre y pirámides 4x12-10-8-8 con el bloque centrado. v41: reloj con grilla y vidrio, tips sin cortes, EMOM alineado, Perfil más directo con la Guía arriba. v40: tips del bloque agrupados por tema en ESTRATEGIA BIOMECÁNICA & TIPS (Nota del día · Programación y carga · Técnica · Transición, el Objetivo del bloque sigue arriba), más aire en los encabezados de bloque y de biset / triset en el teléfono, y la Guía abre en «La app» con preguntas frecuentes plegables sobre cómo se usa la app hoy. v39: RPE objetivo del día (lo que pautan los ejercicios, con la progresión del mesociclo), íconos de línea en lugar de emojis (ACTIVACIÓN, tiempos estimados, VOZ: ON, pausa), textos de duración más cortos, objetivo y RPE del bloque una sola vez en las pautas, biset / triset táctico con placas A1-A3 y UNILATERAL como indicador, timer grande con barra dentro del escudo, rayo sutil y botón naranja. v38: selectores de semana y día centrados con «SEMANA» completo y escudo amarillo (dorado, como el del encabezado) en la Story Card. v37: cada tip de las pautas (NOTA DEL DÍA, APROXIMACIÓN, POR QUÉ, CUIDADO, TEMPO...) plegado por separado y completo al abrirlo, SEM / DÍA con más jerarquía y repeticiones centradas. v36: el alumno ve RPE (esfuerzo del 1 al 10) en lugar de RIR en el encabezado, las pautas y «Cómo te fue» (mismo dato guardado), y el registro de cargas arranca plegado detrás de «Registrar cargas» (fichas, Cómo te fue y rondas del biset). v35: vista para principiantes: bajo la dosis solo descanso y fichas; el panel «Cómo te fue · reps que te sobraron» aparece después de la primera serie, plegado y solo con el RIR; el tempo pasa a las pautas (y vuelve a armarse su caja). v34: limpieza «menos es más»: sin «+ AGREGAR SERIE», ficha activa liviana, botón INICIAR DESCANSO con ícono vectorial, UNILATERAL · POR LADO como chip, pautas de a 3 renglones como mucho y completas al desplegarse, cierre sin emojis de sistema. v33: fichas «Serie 1 … Serie 4» y pautas cortas (sin POR QUÉ ESTÁ ACÁ ni SET-UP; quedan NOTA DEL DÍA, aproximación y la última indicación clave, a una frase). v32: series × reps grandes y protagonistas (también en las estaciones del biset), el RIR con su aclaración pasa a «Pautas técnicas & tips del bloque» y sale de la tarjeta, sin referencias a otras semanas en la hoja, la pastilla y la pista de carga, y rondas sin etiquetas repetidas. v31: refinamiento de la vista: header con disciplina · nivel y SEM / DÍA parejos (sin el ícono de calendario), título hero y métricas con barra lateral, barra de dosis integrada en chips, RIR explicado («te guardás 1 rep»), fichas en 4 columnas con etiquetas cortas, biset / triset con dosis propia por estación, un solo «sin pausa», rondas con el valor de cada estación y «Más del registro» plegado, cierre de la sesión en la paleta de la Revisión 4 y botón flotante que no tapa. v30: registro de cargas como tablero de series (fichas con la sugerencia tenue, rondas del biset / triset en filas anchas con estado y resumen) y hoja rápida abajo (±2,5 kg / ±1 rep, «✓ Registrar» fijo); capa visual azul marino casi negro con grilla, títulos en placa y vidrio naranja en bisets; Story Card en HD (2160×3840, foto reducida en pasos, fuentes cargadas antes de pintar y exportar). v29: la miniatura del video queda siempre dentro de su botón junto al nombre del ejercicio (en v28 se estiraba sobre toda la tarjeta y tapaba series, dosis, descanso y RIR). v28: bisets y trisets siempre en naranja (también los heredados y los titulados «Biset» sin A1/A2), registro de carga al final del biset, casilleros neutros hasta completarlos (naranja al completar), video siempre junto al nombre del ejercicio y líneas / esquinas unificadas. v27: tarjeta del ejercicio más limpia: sin la celda RITMO · CONTROL inventada cuando no hay tempo pautado (olímpicos, banda, isométricos) y sin la fila de pastillas NOTAS · COACHING · OBJETIVO · TEMPO bajo «Registrar carga»; las notas de cada ejercicio pasan a «Pautas técnicas & tips del bloque». v26: biset más prolijo (transición entre estaciones como pastilla nítida que nombra la siguiente, celda RITMO · CONTROL cuando no hay tempo y badge unilateral propio con ⇄). v25: bisets y trisets en el naranja de la marca (#EE5A12): recuadro, pastilla, línea guía, letras A1/A2, conector «sin pausa» y aviso de transición. v24: la voz del timer viene activa por defecto (el alumno la puede apagar en Ajustes o en el chip del timer) y el Cool-Down puede traer rutinas de Body Maintenance. v23: la voz del timer nunca cae al pitido viejo (con la voz activa solo suena la voz) y al reiniciar o cerrar un timer se corta lo que quedaba sonando o agendado; aclaración de duración estimada bajo el selector ESTÁNDAR / EXTENDIDA. v22: header del atleta refinado (escudo con aire, ACTIVO sobrio, nombre estilo ficha con disciplina · nivel, controles con el mismo contorno). v21: sin filete recto sobre Pautas técnicas, fila de notas del ejercicio con rótulo (Coaching en vez de Tips), firma sin nombre repetido y con un solo acento. v20: selector ESTÁNDAR · 60 MIN / EXTENDIDA · 90 MIN en el día de Sports, notas del ejercicio en una fila compacta (Tips · Objetivo · Tempo) y plan de cargas por semana con el peso real del alumno. v19: marca COACH JP pareja y escudo sin recuadro, timers con descanso en cyan y ronda sin pastilla, escudo de fondo dorado, sin filetes sobre las cajas del día. v18: pulido fino (esquinas nítidas, JP con más presencia, pautas alineadas, timer sin marco estático con números naranja, Perfil & Ajustes y Guía legibles, Story Card solo con datos registrados). v17: vista del entrenamiento pulida (márgenes, subtítulos naranja, pautas desplegables, encabezado de cardio, firma), videos sin repetir, menú de Perfil que abre y pantalla completa del timer con marco del escudo y color por fase. v16: avisos por fase con el teléfono bloqueado (tope 60 min) y aviso de pantalla encendida en iPhone. v15: pantalla completa del timer con el diseño del HUD, voz con «Go / Rest / Stop» al cerrar la cuenta y avisos de transición sin ráfagas al volver de segundo plano. v14: voz del timer (caché propia coachjp-voz-v1). v13: rótulos de la tarjeta del bloque desde el diccionario (i18n), vocabulario acostado/tibias. v12: invalida las cachés v11 al activarse (circuitos de cardio / metabólico con todas las estaciones iguales: número, nombre, cantidad y aclaración) */
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(Promise.all([
  caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE && k.indexOf('coachjp-athlete-') === 0).map(k => caches.delete(k)))),
  self.clients.claim()
])));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== self.location.origin) return;
  const uV = new URL(e.request.url);
  if (esVoz(uV)) {
    if (/manifest\.json$/.test(uV.pathname)) {
      e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => {
        if (res && res.status === 200) { const c = res.clone(); caches.open(VOZ).then(k => k.put(e.request, c)); }
        return res;
      }).catch(() => caches.open(VOZ).then(k => k.match(e.request)).then(r => r || Response.error())));
    } else {
      e.respondWith(caches.open(VOZ).then(k => k.match(e.request).then(r => r || fetch(e.request).then(res => {
        if (res && res.status === 200) k.put(e.request, res.clone());
        return res;
      }))));
    }
    return;
  }
  /* cache:'no-cache' = revalidar siempre contra el servidor (ETag): así nunca se sirve del caché HTTP una versión vieja de la app mientras arranca */
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(res => {
    if(!res || res.status !== 200 || res.type === 'opaque') return res;
    const c = res.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return res;
  }).catch(() => caches.match(e.request).then(r => r || caches.match(self.location.origin + '/'))));
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (err) {}
  const title = d.title || 'Coach JP';
  const opts = { body: d.body || '', icon: d.icon, badge: d.badge, vibrate: d.vibrate || [200, 100, 200], data: d.data || d, tag: d.tag || 'coachjp' };
  e.waitUntil(self.registration.showNotification(title, opts));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) { if ('focus' in c) return c.focus(); }
    if (self.clients.openWindow) return self.clients.openWindow('./');
  }));
});
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.tipo !== 'jp-voz' || d.accion !== 'precachear' || !Array.isArray(d.urls)) return;
  e.waitUntil(caches.open(VOZ).then(async k => {
    for (const u of d.urls) { try { if (!(await k.match(u))) { const r = await fetch(u); if (r && r.status === 200) await k.put(u, r); } } catch (err) {} }
    /* clips de versiones anteriores (otro ?v=) o frases que ya no existen: se descartan (los de otros idiomas ya guardados se conservan) */
    const base = u => u.split('?')[0];
    const vivos = new Set(d.urls), porBase = new Map(d.urls.map(u => [base(u), u]));
    for (const r of await k.keys()) { if (porBase.has(base(r.url)) && !vivos.has(r.url)) await k.delete(r); }
  }));
});
/* Avisos por cambio de fase del timer de WOD: la página manda { tipo:'jp-timer', accion:'programar-fases', eventos:[{ at, titulo, cuerpo }] } cuando la app pasa a segundo plano
   (o el teléfono se bloquea). El SW arma una cola y dispara cada aviso a su hora (solo si NINGUNA ventana de la app está visible), todos con la misma etiqueta: cada uno reemplaza al
   anterior y no se apilan. jpPlanFases es una función pura (la prueban los tests): descarta lo inválido, lo que ya pasó hace más de 2,5 s y lo que cae más allá del tope.
   Tope: 60 min (antes 10). Es el margen que le pedimos al navegador: el sistema puede dormir o cerrar el SW antes (más en iPhone), así que es "mejor esfuerzo", no una garantía. */
const TOPE_AVISOS_MS = 60 * 60 * 1000, VENCIDO_MS = 2500;
function jpPlanFases(eventos, ahora, tope, vencido) {
  return (Array.isArray(eventos) ? eventos : []).filter(ev => ev && typeof ev.at === 'number' && isFinite(ev.at) && ev.at > ahora - vencido && ev.at - ahora <= tope)
    .sort((a, b) => a.at - b.at).slice(0, 400);
}
let jpT = null, jpRes = null, jpFasesT = null, jpFasesRes = null, jpFasesCola = [];
function jpFasesCancelar() {
  if (jpFasesT) { clearTimeout(jpFasesT); jpFasesT = null; }
  jpFasesCola = [];
  if (jpFasesRes) { jpFasesRes(); jpFasesRes = null; }
}
function jpFasesSiguiente() {
  if (jpFasesT) { clearTimeout(jpFasesT); jpFasesT = null; }
  jpFasesCola = jpPlanFases(jpFasesCola, Date.now(), TOPE_AVISOS_MS, VENCIDO_MS);
  if (!jpFasesCola.length) { if (jpFasesRes) { jpFasesRes(); jpFasesRes = null; } return; }
  const ev = jpFasesCola[0];
  jpFasesT = setTimeout(() => {
    jpFasesT = null; jpFasesCola.shift();
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
      if (list.some(c => c.visibilityState === 'visible')) return;
      return self.registration.showNotification(ev.titulo || 'Coach JP', { body: ev.cuerpo || '', vibrate: [200, 100, 200], tag: 'coachjp-timer', renotify: true });
    }).then(jpFasesSiguiente, jpFasesSiguiente);
  }, Math.max(0, ev.at - Date.now()));
}
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.tipo !== 'jp-timer') return;
  if (d.accion === 'programar-fases') {
    if (jpT) { clearTimeout(jpT); jpT = null; }
    if (jpRes) { jpRes(); jpRes = null; }
    jpFasesCancelar();
    jpFasesCola = jpPlanFases(d.eventos, Date.now(), TOPE_AVISOS_MS, 0);
    if (!jpFasesCola.length) return;
    e.waitUntil(new Promise(res => { jpFasesRes = res; jpFasesSiguiente(); }));
    return;
  }
  jpFasesCancelar();
  if (jpT) { clearTimeout(jpT); jpT = null; }
  if (jpRes) { jpRes(); jpRes = null; }
  if (d.accion !== 'programar') return;
  const ms = d.at - Date.now();
  if (!(ms > 0) || ms > TOPE_AVISOS_MS) return;    /* antes 10 min; ahora el mismo tope de 60 min que las fases */
  e.waitUntil(new Promise(res => {
    jpRes = res;
    jpT = setTimeout(() => {
      jpT = null; jpRes = null;
      self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
        if (list.some(c => c.visibilityState === 'visible')) return;
        return self.registration.showNotification(d.titulo || 'Coach JP', { body: d.cuerpo || '', vibrate: [200, 100, 200], tag: 'coachjp-timer', renotify: true });
      }).then(res, res);
    }, ms);
  }));
});

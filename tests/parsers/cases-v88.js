/* ============================================================
   CASOS · v88: errores 1 a 4 del mapa de lectores, auto-formato sin romper isométricos ni acumulados, y clave estable de las cargas (ejs)
   ============================================================ */
(function(){
  var A = 'Alumno · dosis completa sin mover cargas (v88)', P = 'PDF, planilla y exportación (v88)', F = 'Auto-formato · isométricos, acumulados y escaleras (v88)', E = 'Clave estable de las cargas · ejs en el plan (Fase 1)';
  function al(id, t, l, expect, nota){ return { id: id, area: A, fn: 'v88', input: { que: 'alumno', titulo: t, lineas: l }, expect: expect, modo: 'subset', nota: nota }; }
  function af(id, input, expect, nota){ return { id: id, area: F, fn: 'v88', input: { que: 'formato', texto: input }, expect: { lineas: expect || input.split('\n'), segundaPasada: true }, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    al('v88.al.01', 'Fuerza', ['A1. Press banca', '1x8 (Aclimatación) + 1x5 (Carga alta) + 1x3 (Top Set) + 2x5 (Back-off -10%)', 'A2. Remo', '3x10 | RIR 2', 'Rest 120s'],
      { b0s0: 'Press banca · 5 · 1x8 (Aclimatación) + 1x5 (Carga alta) + 1x3 (Top Set) + 2x5 (Back-off -10%)', b0s1: 'Remo · 3 · 10', n: 2 }, 'Error 1: la estación del biset lleva todos sus tramos; la otra conserva sus 3 series'),
    al('v88.al.02', 'Fuerza', ['A1. Press banca: 1x8 (Aclimatación) + 2x5 (Back-off)', 'A2. Remo: 3x10'], { e0: 'A1. Press banca · 3 · 1x8 (Aclimatación) + 2x5 (Back-off)', b1s0: 'Remo · 3 · 10', n: 2 }, 'Con nombre y tramos en el mismo renglón la dosis sale completa, pero A1 y A2 no se agrupan: ya era así y agruparlos correría las cargas (e0 → b0s0). Queda para la Fase 2, con la clave estable'),
    al('v88.al.03', 'Core', ['Hip thrust', '4x10-12 | RIR 3-4 | pausa 2 s arriba', 'Rest 90s', 'Prensa', '3x10'], { e0: 'Hip thrust · 4 · 10-12', e2: 'Prensa · 3 · 10', n: 2, notas: ['Pausa 2 s arriba'], descanso: 90 },
      'Error 2: la pausa es parte de la repetición (queda como nota). Prensa sigue en e2, donde ya tenía sus cargas'),
    al('v88.al.04', 'Fuerza', ['Sentadilla', '3x5 | RPE 8', '2x8 | RPE 7', 'Rest 180s', 'Prensa', '3x10'], { e0: 'Sentadilla · 5 · 3x5 + 2x8', e2: 'Prensa · 3 · 10', n: 2, rirs: ['2', '3'], descanso: 180 },
      'Error 3: dos renglones de dosis son un solo ejercicio de 5 series, cada parte con su esfuerzo. Prensa sigue en e2'),
    al('v88.al.05', 'Fuerza', ['Sentadilla', '3x5 | 80%', 'Rest 180s', '2x8-10 | 70%', 'Rest 90s', 'Remo', '3x10'], { e0: 'Sentadilla · 5 · 3x5 + 2x8-10', e2: 'Remo · 3 · 10', n: 2, cargas: ['80 %', '70 %'], descansos: [180, 90] }, 'Error 3, cada parte con su % y su descanso'),
    al('v88.al.06', 'Fuerza', ['Sentadilla', '3x5', '2x8', '1x12', 'Prensa', '3x10', 'Remo', '4x10 | pausa 2 s abajo', '2x12', 'Curl', '3x12'], { e0: 'Sentadilla · 6 · 3x5 + 2x8 + 1x12', e2: 'Prensa · 3 · 10', e3: 'Remo · 6 · 4x10 + 2x12', e6: 'Curl · 3 · 12', n: 4 },
      'Posiciones: la lectura anterior metía el tercer renglón dentro del ejercicio fantasma; cada ejercicio vuelve exactamente a su lugar'),
    al('v88.al.07', 'Biset · Pecho', ['Press banca', '3x5 | RPE 8', '2x8 | RPE 7', 'Remo', '3x10', 'Rest 90s'], { e0: 'Press banca · 5 · 3x5 + 2x8', e2: 'Remo · 3 · 10', n: 2 }, 'Biset armado por el título del bloque: mismas claves e0 y e2'),
    al('v88.al.08', 'Fuerza', ['Sentadilla', '3x5', 'PUMP FINAL', '2x15'], { e0: 'Sentadilla · 3 · 5' }, 'Una dosis debajo de un título de fase no se suma al ejercicio de arriba'),
    al('v88.al.09', 'Fuerza', ['Remo', '4x10 | pausa 90 s', 'Curl', '3x12'], { e0: 'Remo · 4 · 10', e2: 'Curl · 3 · 12', descanso: 90 }, '«pausa 90 s» en la dosis sigue siendo un descanso'),
    { id: 'v88.al.10', area: A, fn: 'v88', input: { que: 'cargas' }, expect: { prensa: ['103', '103', '103'], fantasmaALaVista: true, sinTocar: true, tramosA1: ['8', '5', '3', '5', '5'], seriesA2: 3, sinErrores: true }, modo: 'subset',
      nota: 'En la tarjeta real: las cargas de Prensa (e2) siguen donde estaban, lo anotado en el fantasma (e1) se ve en «Lo que ya anotaste» y ninguna carga se mueve ni se borra' },

    { id: 'v88.pdf.01', area: P, fn: 'v88', input: { que: 'pdf', lineas: ['Hip thrust', '4x10-12 | RPE 7 | pausa 2 s arriba', 'Rest 90s'] }, expect: { series: 4, reps: '10-12', rest: 90, extra: ['RPE 7', 'pausa 2 s arriba'], planillaRest: 90, planillaExtra: 'pausa 2 s arriba' }, modo: 'subset',
      nota: 'Error 2 en el PDF y la planilla: el descanso es 90 s, no 2 s' },
    { id: 'v88.pdf.02', area: P, fn: 'v88', input: { que: 'pdf', lineas: ['Sentadilla', '3x5 | RPE 8', '2x8 | RPE 7', 'Rest 180s'] }, expect: { series: 5, reps: '5-5-5-8-8', rest: 180, extra: ['3 × 5 · RPE 8 + 2 × 8 · RPE 7'] }, modo: 'subset', nota: 'Error 3 en el PDF: cinco series' },
    { id: 'v88.pdf.03', area: P, fn: 'v88', input: { que: 'pdf', lineas: ['Remo', '4x10 | pausa 90 s'] }, expect: { series: 4, rest: 90, planillaRest: 90 }, modo: 'subset', nota: 'Una pausa de 90 s es un descanso' },
    { id: 'v88.tit.01', area: P, fn: 'v88', input: { que: 'titulo', titulo: 'Seated Leg Curl', lineas: ['3x12-15 | RIR 1 | Drop-set', 'Rest 60s'] }, expect: { exportado: ['Seated Leg Curl', '3x12-15 | RIR 1 | Drop-set', 'Rest 60s'], alumno: 'Seated Leg Curl · 3 · 12-15' }, modo: 'subset',
      nota: 'Error 4: con «Drop-set» en la dosis la exportación también completa el nombre desde el título' },
    { id: 'v88.tit.02', area: P, fn: 'v88', input: { que: 'titulo', titulo: 'Seated Leg Curl', lineas: ['[DROPSET] última serie al fallo', '3x12'] }, expect: { exportado: ['[DROPSET] última serie al fallo', '3x12'] }, modo: 'subset', nota: 'Un renglón que no arranca con la dosis no cambia' },

    af('v88.af.01', 'Plancha frontal\n3x30-45 s\nRest 45s', ['Plancha frontal', '3 Series: 30-45 seg', 'Rest 45s'], 'Segundos siguen siendo segundos y la plancha frontal no pasa a ser una RKC'),
    af('v88.af.02', 'Plancha lateral 3x20-30 s por lado', ['Plancha lateral', '3 Series: 20-30 seg por lado']),
    af('v88.af.03', 'Hollow hold 3x20 seg rir 2', ['Hollow hold', '3 Series: 20 seg | RIR 2']),
    af('v88.af.04', 'Wall sit 3x30-45 segundos', ['Wall sit', '3 Series: 30-45 seg']),
    af('v88.af.05', 'Bici 3x2 min', ['Bici', '3 Series: 2 min']),
    af('v88.af.06', 'Plancha frontal: acumular 60 reps', null, 'Un acumulado no se multiplica por 3: queda como está'),
    af('v88.af.07', 'Press banca 4x8 rir 2\nDB farmer hold 15 kg: acumular 3 minutos', ['Press banca', '4 Series: 8 reps | RIR 2', 'DB farmer hold 15 kg: acumular 3 minutos'], 'Acumulado al lado de una dosis común: se formatea solo la común'),
    af('v88.af.08', 'Acumular 60 reps\nFlexiones\nRemo invertido'),
    af('v88.af.09', '10 - 20 - 30 reps\nSentadilla\nFlexiones\nCompletar 10 reps de cada uno, luego 20 y cerrar con 30', null, 'Escalera abierta: no se abre en 1x10 + 1x20 + 1x30'),
    af('v88.af.10', 'Caminá 10 minutos y volvé a evaluar', null, 'Una consigna en prosa no es un ejercicio'),
    af('v88.af.11', 'Sled push / Trineo\n4x25 m | Rest 90s', ['Sled push / Trineo', '4 Series: 25 m', 'Rest 90s'], 'Un nombre de la biblioteca con «/» es un solo ejercicio, también en la segunda pasada'),
    af('v88.af.12', 'Plancha RKC 3x20s', ['Plank RKC', '3 Series: 20 seg']),
    af('v88.af.13', 'Press banca 4x8 / Remo con barra 4x8', ['A1. Press banca', '4 Series: 8 reps', 'A2. Remo con barra', '4 Series: 8 reps'], 'Dos ejercicios separados con «/» siguen siendo un biset'),

    { id: 'ctr.ei.01', area: E, fn: 'v88', input: { que: 'ei', caso: 'primera' }, expect: { ejs: ['Sentadilla e0', 'Remo con barra inclinado e1'], bloque: 'tb1', formaEi: true, soloEjs: true, noViaja: true, segundaVez: 0, sinReescribir: true }, modo: 'subset', nota: 'Al exportar, cada ejercicio recibe su ei y su posición; el plan no cambia en nada más, no viaja al alumno y exportar otra vez no reescribe' },
    { id: 'ctr.ei.02', area: E, fn: 'v88', input: { que: 'ei', caso: 'nota' }, expect: { ejs: ['Sentadilla e1 antes e0', 'Remo con barra inclinado e2 antes e1'], mismos: true }, modo: 'subset', nota: 'Error 5: con una nota arriba son los mismos ejercicios y queda anotado dónde estaban' },
    { id: 'ctr.ei.03', area: E, fn: 'v88', input: { que: 'ei', caso: 'biset' }, expect: { ejs: ['Sentadilla b0s0 antes e0', 'Remo con barra inclinado b0s1 antes e1'], mismos: true }, modo: 'subset', nota: 'Error 5: armar un biset no cambia la identidad' },
    { id: 'ctr.ei.04', area: E, fn: 'v88', input: { que: 'ei', caso: 'reemplazo' }, expect: { ejs: ['Sentadilla e0', 'Prensa 45° e1', 'Remo con barra inclinado e1 fuera'], otroEi: true, siVuelve: true, alVolver: ['Sentadilla e0', 'Remo con barra inclinado e1', 'Prensa 45° e1 fuera'] }, modo: 'subset', nota: 'Un reemplazo es otro ejercicio; si el anterior vuelve, recupera su identidad' },
    { id: 'ctr.ei.05', area: E, fn: 'v88', input: { que: 'ei', caso: 'corregido' }, expect: { si: [true, true], no: 0 }, modo: 'subset', nota: 'Cruce conservador: solo una letra de diferencia, en una palabra que antes no existía en la biblioteca y ahora sí. Prono / supino, alto / bajo, 35 / 45, plural o un agregado son ejercicios distintos' },
    { id: 'ctr.ei.06', area: E, fn: 'v88', input: { que: 'ei', caso: 'parentesis' }, expect: { otroEi: true }, modo: 'subset', nota: 'Lo que va entre paréntesis cuenta: «Remo con barra (agarre supino)» no es «Remo con barra»' },
    { id: 'ctr.ei.07', area: E, fn: 'v88', input: { que: 'ei', caso: 'semanas' }, expect: { ejs: ['Sentadilla e0 w{"1":"e1"} antes e0', 'Remo con barra inclinado e1 w{"1":"e0"} antes e1', 'Curl martillo - w{"3":"e1"}'], mismos: true, tres: 3 }, modo: 'subset', nota: 'Semanas con otro orden: un solo ei por ejercicio y la posición de cada semana' },
    { id: 'ctr.ei.08', area: E, fn: 'v88', input: { que: 'ei', caso: 'copia' }, expect: { otros: true, de: 'tb2', original: true }, modo: 'subset', nota: 'Un bloque copiado recibe identidades nuevas; el original conserva las suyas' },
    { id: 'ctr.ei.09', area: E, fn: 'v88', input: { que: 'ei', caso: 'afuera' }, expect: { con: 0, cf: 0 }, modo: 'subset', nota: 'CrossFit, calentamiento, formatos abiertos y bloques con campos propios quedan afuera' },
    { id: 'ctr.ei.10', area: E, fn: 'v88', input: { que: 'ei', caso: 'leer' }, expect: { porNombre: 'anterior 80', porSemana: 'propia 82', ajeno: '', intactas: true }, modo: 'subset', nota: 'Doble lectura para la Fase 2: el nombre guardado con la carga manda y ninguna carga se mueve' },
    { id: 'ctr.ei.11', area: E, fn: 'v88', input: { que: 'ei', caso: 'mismoLector' }, expect: { suficientes: true, distintos: [] }, modo: 'subset', nota: 'El Builder calcula las mismas posiciones que la app del alumno en el corpus y en todo el Banco' },
    { id: 'ctr.ei.12', area: E, fn: 'v88', input: { que: 'ei', caso: 'deshacer' }, expect: { conserva: true }, modo: 'subset', nota: 'Deshacer o volver a una versión no pierde lo anotado' }
  ]);
})();

/* ============================================================
   CASOS · v89 (Fase 2, etapa A): cada ejercicio guarda siempre en el mismo lugar (ejs + claves) y la app del alumno lo busca también donde estaba antes
   ============================================================ */
(function(){
  var B = 'Posición fija de las cargas · Builder (Fase 2 A)', A = 'Posición fija de las cargas · app del alumno (Fase 2 A)';
  function b(id, caso, expect, nota){ return { id: id, area: B, fn: 'f2', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  function a(id, caso, expect, nota){ return { id: id, area: A, fn: 'f2', input: { alumno: caso }, expect: expect, modo: 'subset', nota: nota }; }
  function al(id, t, l, expect, nota){ return { id: id, area: 'Alumno · aclimatación, tramos y bisets (Fase 2 B)', fn: 'v88', input: { que: 'alumno', titulo: t, lineas: l }, expect: expect, modo: 'subset', nota: nota }; }
  var N = 'Nombres de S2 a S4 e historial (Fase 2 B)';
  function nb(id, caso, expect, nota){ var x = b(id, caso, expect, nota); x.area = N; return x; }
  function na(id, caso, expect, nota){ var x = a(id, caso, expect, nota); x.area = N; return x; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    al('v89.al.01', 'Fuerza', ['Barbell Deadlift', '1 Set × 3 reps (Aclimatación pesada RPE 7-8) | Tempo 21X0 | RIR 2-3 | Rest 120s', '1 Set × 6 reps (Top Set) | Tempo 21X0 | RIR 1 | Rest 180s', '2 Sets × 6-8 reps (Back-off Sets al -10%) | Tempo 21X0 | RIR 1 | Rest 150s'],
      { e0: 'Barbell Deadlift · 4 · 1x3 (Aclimatación pesada) + 1x6 (Top Set) + 2x6-8 (Back-off Sets al -10%)', n: 1, rirs: ['2-3', '1', '1'], descansos: [120, 180, 150] }, 'Peso muerto: la aclimatación con el RPE entre paréntesis es su primer tramo; cada tramo con su RIR y su descanso'),
    al('v89.al.02', 'Fuerza', ['Overhead Press', '1 Set × 3 reps (Aclimatación pesada RPE 7-8) | RIR 2-3 | Rest 120s', '1 Set × 6-8 reps (Top Set) | RIR 1 | Rest 180s', '2 Sets × 8-10 reps (Back-off) | RIR 0-1 | Rest 150s', 'Barbell Deadlift', '1 Set × 3 reps (Aclimatación pesada RPE 7-8) | RIR 2-3 | Rest 120s', '1 Set × 6 reps (Top Set) | RIR 1 | Rest 180s', '2 Sets × 6-8 reps (Back-off) | RIR 1 | Rest 150s', 'Remo', '3x10'],
      { e0: 'Overhead Press · 4 · 1x3 (Aclimatación pesada) + 1x6-8 (Top Set) + 2x8-10 (Back-off)', e2: 'Barbell Deadlift · 4 · 1x3 (Aclimatación pesada) + 1x6 (Top Set) + 2x6-8 (Back-off)', e4: 'Remo · 3 · 10', n: 3 }, 'Dos seguidos en el mismo bloque: ninguno toma la dosis del de arriba y el que sigue no cambia de lugar'),
    al('v89.al.03', 'Fuerza', ['Sentadilla', '1x3 (Aclimatación RPE 8)', '3x6 (Top Set) | RIR 1'], { e0: 'Sentadilla · 4 · 1x3 (Aclimatación) + 3x6 (Top Set)', n: 1, rirs: ['2', '1'] }, 'Sin RIR escrito, el RPE de la etiqueta es el esfuerzo de ese tramo (RPE 8 = RIR 2)'),
    al('v89.al.04', 'Fuerza', ['- BARBELL DEADLIFT × 1x3 (Aclimatación RPE 8) + 1x6 (Top Set Pesado) + 2x8 (Back-off -10%) | TEMPO 21X0 | REST 180s'], { e0: 'BARBELL DEADLIFT · 4 · 1x3 (Aclimatación RPE 8) + 1x6 (Top Set Pesado) + 2x8 (Back-off -10%)', n: 1, descanso: 180 }, 'Todo en un renglón: el Top Set no se pierde (la v88 mostraba 3 series)'),
    al('v89.al.05', 'Fuerza', ['A1. ARNOLD PRESS × 1x3 (Aclimatación RPE 8) + 1x6-8 (Top Set) + 2x8-10 (Back-off -10%) | TEMPO 2110 | REST 0s', 'A2. INCLINE DUMBBELL PRESS ×', '4x8-10 | Tempo 3110 | RIR 1', 'Rest 90s'], { b0s0: 'ARNOLD PRESS · 4 · 1x3 (Aclimatación RPE 8) + 1x6-8 (Top Set) + 2x8-10 (Back-off -10%)', b0s1: 'INCLINE DUMBBELL PRESS · 4 · 8-10', n: 2 }, 'Biset con tramos en A1: 4 y 4 series'),
    al('v89.al.06', 'Fuerza', ['Remo', '4x8 (RPE 8) | Rest 90s', 'Curl', '3x12 (pausa arriba) | RPE 9'], { e0: 'Remo · 4 · 8', e1: 'Curl · 3 · 3x12 (pausa arriba)', n: 2 }, 'El RPE solo entre paréntesis y el paréntesis común se leen como siempre'),
    nb('f2.b.18', 'arnold', { ejs: ['Press Arnold e0', 'Press inclinado b1s0'], claves: { p: { 0: { b0s0: 'e0', b0s1: 'b1s0' } } } }, 'Biset con tramos que la v88 exportó como suelto: la primera exportación nueva parte de los lugares viejos'),
    nb('f2.b.19', 'nombresS2', { s2: 'Remo con barra inclinado', nombres: { e1: ['Remo con barra inclinado', 'Remo con barra'] }, p: null, planIgual: true }, 'S2 sale con el nombre de la biblioteca, como S1; el texto del plan no cambia y el nombre anterior viaja en claves'),
    na('f2.a.10', 'historial', { prog: ['60×10', '65×10'], ultima: 65, ajeno: null, marca: 100, cierre: ['Remo con barra inclinado 80'], guardado: true }, 'Progreso, última vez, mejor marca y PRs del cierre reconocen lo anotado con el nombre viejo; nada se renombra'),
    na('f2.a.11', 'huecoAcl', { previa: ['Barbell Deadlift', true], tarjeta: ['3', '6', '6', '6'] }, 'Lo anotado en la tarjeta falsa de la aclimatación sigue a la vista en «Lo que ya anotaste» y no se mezcla con las series del peso muerto'),
    b('f2.b.01', 'primera', { ejs: ['Sentadilla e0', 'Remo con barra inclinado e1'], claves: null, enHtml: false, planIgual: true }, 'Primera exportación: todo guarda donde se ve y `claves` no viaja'),
    b('f2.b.02', 'nota', { ejs: ['Sentadilla e0', 'Remo con barra inclinado e1'], claves: { p: { 0: { e1: 'e0', e2: 'e1' } } }, enHtml: true, otraVez: 0 }, 'Una nota arriba: el ejercicio se ve en e1 y sigue guardando en e0. Exportar otra vez no reescribe'),
    b('f2.b.03', 'biset', { ejs: ['Sentadilla e0', 'Remo con barra inclinado e1'], claves: { p: { 0: { b0s0: 'e0', b0s1: 'e1' } } } }, 'Armar un biset no mueve las cargas'),
    b('f2.b.04', 'orden', { ejs: ['Remo con barra inclinado e1', 'Sentadilla e0'], claves: { p: { 0: { e0: 'e1', e1: 'e0' } } } }, 'Cambiar el orden tampoco'),
    b('f2.b.05', 'reemplazo', { ejs: ['Sentadilla e0', 'Prensa 45° e100', 'Remo con barra inclinado e1 fuera'], claves: { p: { 0: { e1: 'e100' } } }, alVolver: ['Sentadilla e0', 'Remo con barra inclinado e1', 'Prensa 45° e100 fuera'], clavesAlVolver: null }, 'Un ejercicio nuevo no usa el lugar de uno que se fue; si el anterior vuelve, vuelve a su lugar'),
    b('f2.b.06', 'agregado', { ejs: ['Sentadilla e0', 'Curl martillo e100', 'Remo con barra inclinado e1'], claves: { p: { 0: { e1: 'e100', e2: 'e1' } } } }, 'Agregado en el medio: el nuevo toma un lugar que nadie usó'),
    b('f2.b.07', 'final', { ejs: ['Sentadilla e0', 'Remo con barra inclinado e1', 'Curl martillo e2'], claves: null }, 'Agregado al final: usa el lugar que se ve'),
    b('f2.b.08', 'semana', { ejs: ['Sentadilla e0', 'Remo con barra inclinado e1'], claves: { p: { 1: { e1: 'e0', e2: 'e1' } } } }, 'Texto propio en S2 con una nota: solo S2 lleva equivalencia'),
    b('f2.b.09', 'semanaVuelve', { ejs: ['Sentadilla e0 w{"1":"e1"}', 'Remo con barra inclinado e1 w{"1":"e2"}'], claves: { p: { 1: { e0: 'e1', e1: 'e2' } } } }, 'S2 tenía su texto y vuelve a seguir a S1: sus cargas siguen donde estaban'),
    b('f2.b.10', 'notaYS2', { claves: { p: { 0: { e1: 'e0', e2: 'e1' }, 1: {} } } }, 'S1 con nota y S2 sin ella: cada semana con lo suyo'),
    b('f2.b.11', 'movidasAntes', { ejs: ['Sentadilla e100 antes e0,e1', 'Remo con barra inclinado e2 antes e1'], antes: { e100: ['e0', 'e1'], e2: ['e1'] }, nombres: { e100: ['Sentadilla'], e2: ['Remo con barra inclinado'] }, distintos: true }, 'Movido por una exportación de la v88: dos ejercicios pasaron por e1. Ninguno vuelve a escribir ahí y los dos leen lo suyo por nombre'),
    b('f2.b.17', 'movidaUnaSemana', { ejs: ['Sentadilla e100 w{"1":"e0","2":"e0","3":"e0"} antes e0,e1', 'Remo con barra inclinado e2 w{"1":"e1","2":"e1","3":"e1"} antes e1'], antes: { e100: ['e0', 'e1'], e2: ['e1'] } }, 'Movido por la v88 solo en S1: el lugar viejo lo sigue usando el mismo ejercicio en S2 a S4 y en S1 también se busca ahí'),
    b('f2.b.12', 'repetidos', { antes: null, distintos: true }, 'Dos ejercicios con el mismo nombre sin el paréntesis: una posición vieja no se puede atribuir y no se usa'),
    b('f2.b.13', 'libre', { claves: { p: { 0: { e1: 'e0', e2: 'e1' }, 2: {} } } }, 'S3 en formato abierto (EMOM): no recibe equivalencias'),
    b('f2.b.14', 'sinRespaldo', { ejs: ['Sentadilla e1 antes e0', 'Remo con barra inclinado e2 antes e1'], claves: null }, 'Sin el respaldo «antes-de-fase2» se exporta como en la v88'),
    b('f2.b.15', 'azar', { rondas: 400, problemas: [] }, 'Cuatrocientas cadenas de ediciones y exportaciones: ningún lugar compartido, ninguna carga que cambie de ejercicio'),
    b('f2.b.16', 'respaldo', { unoSolo: true, sobrevive: true, comunes: 5, rotulo: true }, 'El respaldo se guarda una sola vez y no se borra después de cinco fusiones'),

    a('f2.a.01', 'nota', { series: ['100', '100', '100'], guardaEn: 'e0', serieNueva: '0|{d}|tf2|e0|4', intactas: true }, 'Con una nota arriba, la tarjeta muestra las series de siempre y la próxima va al mismo lugar'),
    a('f2.a.02', 'sinClaves', { series: ['100', '100', '100'], clave: '0|{d}|tf2|e0|1' }, 'Un HTML sin `claves` funciona como siempre'),
    a('f2.a.03', 'vieja', { lee: '80', escribe: '0|{d}|tf2|e1|1', vacia: '0|{d}|tf2|e100|2', ajena: '0|{d}|tf2|e100|3', claves: 3, tonelaje: true }, 'Doble lectura: la serie anotada en un lugar viejo se lee y se corrige ahí mismo (el tonelaje no se duplica); la de otro ejercicio no se toma'),
    a('f2.a.04', 'parentesis', { lee: '60' }, '«Press banca (agarre cerrado)» se guarda como «Press banca»: la lectura vieja lo reconoce'),
    a('f2.a.09', 'dosParentesis', { lee: '60' }, 'Con dos paréntesis la app quita solo el último: «Abducción con banda (monster walk) (Banded Monster Walk)» se guarda como «Abducción con banda (monster walk)»'),
    a('f2.a.05', 'sueltas', { previas: ['Prensa 45°', '140 kg × 8 reps'], enTarjeta: ['', '', ''], una: 1 }, 'Lo anotado en un ejercicio que el coach cambió no aparece en el nuevo y sigue a la vista en «Lo que ya anotaste»'),
    a('f2.a.06', 'reporte', { sentadilla: true, remo: true, sinBloque: true, story: ['Remo', 'Sentadilla'], sugerido: 100 }, 'Reporte, Story y carga sugerida leen el lugar guardado'),
    a('f2.a.07', 'titulo', { reporte: true, clave: ['e0', 'e2'], story: 2 }, 'Biset por el título del bloque: el reporte y la Story llegan a las mismas cargas que la tarjeta'),
    a('f2.a.08', 'ocupada', { titulo: 'Hack squat', clave: 'e0' }, '«Máquina ocupada» sigue en el ejercicio que cambió aunque se agregue una nota arriba')
  ]);
})();

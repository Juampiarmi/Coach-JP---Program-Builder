/* ============================================================
   CASOS · v96 (BORRADOR): bloques por nivel de pecho, espalda y hombro + rótulos del Banco
   Usa el mismo caso que v95 (v95Caso) con el conjunto de familias de v96.
   ============================================================ */
(function(){
  var A = 'Bloques por nivel: pecho, espalda y hombro (v96)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'v96', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v96.fam.01', 'datos', { familias: 38, grupos: 'Pecho:4, Espalda:5, Hombro/Tríceps:3', piso: true, viejas: 'L3 · Hombro/Tríceps · Triserie · Sin máquinas · Mancuernas' }, '12 bloques de torso (press de banca, inclinado, press militar, remos pesados, jalones y dominadas), todos con tope de RIR 1; la triserie de v94 sigue igual'),
    c('v96.fam.02', 'todas', { combinaciones: 168, problemas: [] }, 'Cada combinación: ejercicios de la biblioteca, sin dos máquinas o poleas juntas, ninguna variante suma series, técnica de intensidad solo en L3, pautas completas, género según el perfil, sin «tumbado» ni «Casa», se reconoce y el alumno lee todas las pautas; cada variante de lesión evita los avisos de su zona (press militar con hombro: solo aviso) y ningún bloque repetido para el mismo perfil'),
    c('v96.les.01', 'lesiones', { banca: 'hombro', dominadas: 'hombro', remo: 'lumbar', militar: 'lumbar', sinMaq: 'sinmaq', avisosBanca: 0, avisoMilitar: true }, 'La ficha elige la variante: hombro en el press de banca, hombro y codo en las dominadas, lumbar en el remo y el press militar, sin máquinas en casa; el press militar con el hombro lesionado queda como aviso para el coach'),
    c('v96.ond.01', 'piso', { conPiso: true, bajoCero: [], recalculo: [], todasMarcadas: true, tiempo: [], progresion: [], filasOk: true }, '«Ondular», el recálculo desde S1 y «Progresión y cargas» (auto, RPE y RPE + %) nunca bajan de RIR 1 ni pasan de RPE 9 en S2 y S3, también en los Top Set de press de banca, remo y press militar'),
    c('v96.sus.01', 'sustituir', { mismoId: true, items: true, s2: true, s3Aviso: true, deshacer: true, sinCampos: [], cargas: true, prohibido: true }, 'Sustituir un bloque por el press de banca: mismo lugar, semanas ondeadas, aviso de la semana propia, Deshacer, las cargas de lo que sale guardadas y el ejercicio prohibido respetado'),
    c('v96.ui.01', 'panel', { perfil: 'Mujer', sinVaron: true, tactil: [], espalda: true, sustituye: true }, 'Panel: con una alumna no aparece el bloque de fondos (Varón), el filtro Espalda muestra solo espalda y Sustituir funciona; botones de 44 px o más'),
    c('v96.nc.01', 'cortos', { nuevos: 25, deLaTanda: true, faltan: [], soloAlumno: true, corto: 'Pec deck', choca: [] }, 'Nombres cortos de torso: solo pintan el encabezado del alumno; no son nombre ni alias de otro ejercicio'),
    c('v96.bco.01', 'banco', { sentada: [], varonIgual: [], ingles: [], enLibreria: [], titulos: true, ver: 4 }, 'Banco: «Sentada» en los 6 textos de Mujer (MTB y recomposición) y «Sentado» intacto en Varón; los 12 títulos en inglés de «rutina 5 dias mujer dolor espalda baja» pasan al nombre de la biblioteca y se siguen reconociendo')
  ]);
})();

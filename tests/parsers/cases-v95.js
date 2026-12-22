/* ============================================================
   CASOS · v95 (BORRADOR): bloques por nivel de glúteo, pierna/cuádriceps, isquios y cadena posterior, abdomen/core
   ============================================================ */
(function(){
  var A = 'Bloques por nivel: glúteo, pierna, isquios y core (v95)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'v95', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v95.fam.01', 'datos', { familias: 26, grupos: 'Glúteo:6, Pierna/Cuádriceps:6, Isquios y cadena posterior:6, Abdomen/Core:6', piso: true, viejas: 'L3 · Hombro/Tríceps · Triserie · Sin máquinas · Mancuernas' }, '24 bloques nuevos, 6 por grupo, todos con tope de RIR 1; «Casa» pasa a «Sin máquinas» con el implemento'),
    c('v95.fam.02', 'todas', { combinaciones: 390, problemas: [] }, 'Cada combinación: ejercicios de la biblioteca, sin dos máquinas o poleas juntas, ninguna variante suma series, técnica de intensidad solo en L3, pautas completas, género según el perfil, sin «tumbado» ni «Casa», se reconoce y el alumno lee todas las pautas. Además: cada variante de lesión evita los avisos de su zona (cuádriceps y gemelo: solo aviso), nada de torso (v96) y ningún bloque repetido para el mismo perfil'),
    c('v95.fil.01', 'filtros', { mujer: true, varon: true, neutro: true, gluteo: 6, sinMaq: true, lumbar: true, perfil: 'mujer,varon,' }, 'Filtros por perfil, grupo, equipo y lesión'),
    c('v95.sug.01', 'sinMaqLumbar', { variante: 'sinmaq', avisos: 0, altPM: 'IQ-SC-01|sinmaq', altRDL: 'IQ-SC-01|sinmaq', sinAlt: 0 }, 'Sin máquinas y con la espalda baja lesionada: la variante apta y la alternativa real para el peso muerto y el rumano'),
    c('v95.ond.01', 'piso', { conPiso: true, bajoCero: [], recalculo: [], todasMarcadas: true, tiempo: [], progresion: [], filasOk: true }, '«Ondular», el recálculo desde S1 y la propuesta de «Progresión y cargas» (auto, RPE y RPE + %) nunca bajan de RIR 1 ni pasan de RPE 9 en S2 y S3, en todos los bloques nuevos con RIR; el core por tiempo o distancia no lleva RIR'),
    c('v95.sus.01', 'sustituir', { mismoId: true, items: true, s2: true, s3Aviso: true, deshacer: true, sinCampos: [], cargas: true, prohibido: true }, 'Sustituir un bloque: mismo lugar, semanas ondeadas con el nuevo, aviso de la semana propia, Deshacer y las cargas de lo que sale guardadas'),
    c('v95.ui.01', 'panel', { perfil: 'Mujer', sinVaron: true, tactil: [], gluteo: true, sustituye: true, alternativa: true }, 'Panel: filtros desde la ficha, destino Sustituir y alternativa real; botones de 44 px o más'),
    c('v95.nc.01', 'cortos', { nuevos: 26, faltan: [], soloAlumno: true, corto: 'Pull-through', choca: [] }, 'Nombres cortos nuevos: solo pintan el encabezado del alumno; no son nombre ni alias de otro ejercicio')
  ]);
})();

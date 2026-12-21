/* ============================================================
   CASOS · v99 (BORRADOR): «Ondular» del Builder sobre las plantillas de Bodybuilding (jp26)
   Al volver a ondular una plantilla de nivel avanzado, los básicos (con las hiperextensiones, por la regla lumbar) nunca bajan de RIR 1 en S2 y S3,
   igual que en la asignación; los aislamientos siguen llegando a RIR 0-1. Hyrox, CrossFit, los planes propios y el resto del Banco siguen con la regla de siempre.
   ============================================================ */
(function(){
  var A = 'Ondular en plantillas jp26 (v99)';
  function c(id, caso, expect, nota){ return { id: id, area: A, fn: 'v99', input: { caso: caso }, expect: expect, modo: 'subset', nota: nota }; }
  window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
    c('v99.ond.01', 'tope', { plantillas: 6, basicos: [], alcanza: true, hiper: true, aislamientos: true, descarga: [], s1: [] }, 'Las 6 plantillas de avanzado, ondulación normal y estructurada: ningún básico (hiperextensiones incluidas) baja de RIR 1 en S2 y S3, los aislamientos llegan a RIR 0 en S3, S4 es la descarga de siempre y S1 no se toca'),
    c('v99.ond.02', 'igualAsignar', { distintas: [] }, 'El RIR de S2 a S4 después de «Ondular» es el mismo que dejó la asignación desde el Banco, renglón por renglón (los posturales, como el face pull, van a RIR 1 con «Ondular», la regla general que no cambia)'),
    c('v99.ond.03', 'etapaD', { recalcula: true, tope: true, propia: true, plantillaPropia: true, exporta: true }, 'Etapa D: si cambia S1 de una plantilla jp26 ondulada, S2 y S3 se recalculan con el tope; una semana editada a mano queda como estaba y la exportación manda las semanas con el tope'),
    c('v99.ond.04', 'reconoce', { nombreEditado: true, focoEditado: true, intermedio: true, metaVieja: true, diaAjeno: true, propio: true }, 'La plantilla se reconoce aunque el coach cambie el nombre del plan o el foco del día; el intermedio usa su propio tope, y un día de otro origen y un plan propio no llevan tope'),
    c('v99.ond.05', 'resto', { plantillas: true, distintas: [], nivel: 1 }, 'El resto del Banco (Hyrox, CrossFit, espalda baja, Full-Body, deportes, Banco Pro, box) se ondula exactamente igual que con la regla general; los bloques por nivel conservan su piso'),
    c('v99.ond.06', 'formatos', { rpe: true, pegado: true, mezcla: true, serie: true, panel: true }, 'El tope también vale con la dosis en RPE, con el nombre y la dosis en el mismo renglón, en el formato «4 Series: 8 reps» y en el panel «Progresión y cargas»; un aislamiento pegado después de un básico no lo hereda'),
    c('v99.ond.07', 'intermedio', { plantillas: 6, basicos: [], aislamientos: [], alcanza: true, distintas: [], rotulo: [], s1: [], descarga: [], desde: { s3: ['2-2', '1-2'], s2: ['1-2', '1-2'], s21: ['1-2', '1-2'], s1: ['1-1', '1-1'] }, etapaD: true, panel: true, box: true }, 'Las 6 plantillas de intermedio, ondulación normal y estructurada: en S3 los básicos quedan en RIR 1-2 (nunca al fallo) y los aislamientos en RIR 1, igual que al asignarlas; el rótulo de S3 dice RIR 2-1 y sin fallo; S1 y la descarga no se tocan; Etapa D y panel con el mismo tope; el box femenino sigue con la regla general'),
    c('v99.elb.01', 'cortos', { abd: 'Abductores máquina', tri: 'Tríceps a una mano', plantilla: true }, 'Encabezados neutros de la rutina de espalda baja: solo cambia el nombre corto de la tarjeta; la plantilla guarda los mismos ejercicios'),
    c('v99.pro.01', 'archivo', { cuantas: 9, ocultas: true, resto: true, chip: true, seVen: true, sinAsignar: true, bloquea: true, vuelve: true, nadaCambia: true, propias: true }, 'Los 9 programas del Banco Pro salen de la lista y no se asignan; se ven en «Archivadas»; el Banco guardado queda byte por byte igual; una copia o una editada por el coach sigue activa')
  ]);
})();

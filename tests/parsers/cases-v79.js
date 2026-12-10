/* ============================================================
   CASOS · v79: «Ondular» con textos auto-formateados («4 Series: 8 reps»)
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
  { id: 'v79.ond.01', area: 'Ondular · textos auto-formateados (v79)', fn: 'v42', input: { caso: 'builderV79' },
    expect: { descarga: true, igualQueCorto: true, conKilos: true }, modo: 'subset',
    nota: '«4 Series: 8 reps | RIR 2» descarga en S4 igual que «4x8 | RIR 2»: una serie menos y RIR 3-4; con kilos en la línea el RIR también avanza en S2 y S3' },
  { id: 'v79.ond.02', area: 'Ondular · textos auto-formateados (v79)', fn: 'v42', input: { caso: 'builderV79' },
    expect: { sinRirNoInventa: true, pisoUnaSerie: true, escalera: true, otrasUnidades: true, tramos: true }, modo: 'subset',
    nota: 'Sin RIR escrito solo baja la serie; nunca menos de 1; la escalera pierde su último escalón; segundos, metros y al fallo; «1x3 + 1x6 + 2x8» descarga el último tramo' },
  { id: 'v79.ond.03', area: 'Ondular · textos auto-formateados (v79)', fn: 'v42', input: { caso: 'builderV79' },
    expect: { postural: true, noToca: true }, modo: 'subset',
    nota: 'Face pull conserva su piso de RIR 1; nombres, descansos, notas y encabezados quedan iguales' },
  { id: 'v79.ond.04', area: 'Ondular · textos auto-formateados (v79)', fn: 'v42', input: { caso: 'builderV79' },
    expect: { recorrido: true, s1Intacta: true, dosVecesIgual: true, coherente: true, guardadoIntacto: true }, modo: 'subset',
    nota: 'Texto informal → auto-formato → Ondular: S4 descargada, S1 sin cambios, repetirlo da lo mismo, la revisión del mesociclo no marca desajustes y abrir o guardar un plan ya ondulado no lo reescribe' }
]);

/* ============================================================
   CASOS · v80: «Ondular» no agrega RIR a un «4x8» que no lo trae
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
  { id: 'v80.ond.01', area: 'Ondular · «4x8» sin RIR (v80)', fn: 'v42', input: { caso: 'builderV79' },
    expect: { cortoSinRir: true, cortoVariantes: true, estructuradoSinRir: true }, modo: 'subset',
    nota: '«4x8» queda «4x8 / 4x8 / 3x8» en S2, S3 y S4, sin RIR agregado; igual con tempo, kilos, escaleras, tramos, circuitos y en el mesociclo estructurado' },
  { id: 'v80.ond.02', area: 'Ondular · «4x8» sin RIR (v80)', fn: 'v42', input: { caso: 'builderV79' },
    expect: { conRirSigue: true, mezcla: true }, modo: 'subset',
    nota: 'Con RIR escrito la progresión sigue igual; en un bloque mixto cada ejercicio respeta lo suyo' },
  { id: 'v80.ond.03', area: 'Ondular · «4x8» sin RIR (v80)', fn: 'v42', input: { caso: 'builderV79' },
    expect: { viejoConRirIntacto: true }, modo: 'subset',
    nota: 'Un plan ya ondulado con el RIR que agregaba la versión anterior no se reescribe al abrirlo, recorrerlo ni guardarlo' }
]);

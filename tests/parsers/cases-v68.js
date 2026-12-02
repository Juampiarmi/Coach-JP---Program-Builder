/* ============================================================
   CASOS · v68: PDF cómodo en el celular y con el link de YouTube de cada ejercicio
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v68.pdf.01', area: 'Builder · PDF en el celular', fn: 'v42', input: { caso: 'fichaMovil' },
    expect: { renglonMovil: true, sinGuionesSueltos: true, celularUnaColumna: true, escritorioEnTabla: true }, modo: 'subset',
    nota: 'A 375 px una columna por ejercicio (nombre de 16 px y debajo «4 × 5-7 · RIR 2 · Descanso 3 min») sin desbordar; a 800 px / A4 la tabla de 5 columnas más compacta; las celdas sin dato quedan vacías (sin «—»)' },
  { id: 'v68.pdf.02', area: 'Builder · PDF con videos', fn: 'v42', input: { caso: 'fichaMovil' },
    expect: { videoPorNombre: true, linkDeYouTube: true, planIntacto: true }, modo: 'subset',
    nota: 'Cada ejercicio con video de la biblioteca lleva «Ver video» (youtu.be, abre aparte; impreso muestra la dirección); los que no tienen, nada; el plan no cambia ni se guarda' }
]);

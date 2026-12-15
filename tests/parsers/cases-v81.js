/* ============================================================
   CASOS · v81: bloque y biset más limpios (app del alumno) y envío por WhatsApp desde Exportar (PDF + mensaje con los videos)
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([
  { id: 'v81.alu.01', area: 'Alumno · bloque y biset (v81)', fn: 'v42', input: { caso: 'v81Bloque' },
    expect: { unSoloMargen: true, encabezadoEnLinea: true, sinMarcosRepetidos: true, bisetCompacto: true }, modo: 'subset',
    nota: 'Rótulo, biset, Pautas y COMPLETAR BLOQUE comparten margen; rótulo, placa y flecha en el mismo eje; el biset no repite recuadros y A1 → A2 queda junto' },
  { id: 'v81.alu.02', area: 'Alumno · bloque y biset (v81)', fn: 'v42', input: { caso: 'v81Bloque' },
    expect: { botonesIguales: true, completarConPresencia: true, completadoDistinto: true }, modo: 'subset',
    nota: 'Video y Cambiar con la misma superficie, borde, color e ícono (44 px); COMPLETAR BLOQUE en naranja pleno con contraste ≥ 4,5; completado se distingue' },
  { id: 'v81.lec.01', area: 'Builder · lector de dosis (v81)', fn: 'v42', input: { caso: 'envioV81' },
    expect: { seriesEscritas: true, escalerasYTramos: true, parentesisCerrado: true }, modo: 'subset',
    nota: 'La ficha, el formato simple y el PDF entienden lo que escribe el auto-formato: «4 Series: 8 reps», «al fallo», «30 seg», «500 m», escaleras, tramos, RIR 1,5 y descansos en minutos (antes salían como otro ejercicio)' },
  { id: 'v81.pdf.01', area: 'Exportar · PDF de la planificación (v81)', fn: 'v42', input: { caso: 'envioV81' },
    expect: { archivoValido: true, unDiaPorHoja: true, todoEnSuColumna: true }, modo: 'subset',
    nota: 'Archivo .pdf real (tabla de posiciones exacta, fuente incrustada), un día por hoja, con ejercicio, series, reps, carga / RIR, descanso y notas; sin emojis ni días vacíos' },
  { id: 'v81.pdf.02', area: 'Exportar · PDF de la planificación (v81)', fn: 'v42', input: { caso: 'envioV81' },
    expect: { semanaYDia: true, sinCortes: true, crossfit: true, soloLee: true }, modo: 'subset',
    nota: 'Respeta la semana y el día elegidos; ningún bloque se corta entre hojas (el que no entra en una se parte entre ejercicios y repite el título); CrossFit con su semana y sus renglones; no guarda ni cambia nada' },
  { id: 'v81.wa.01', area: 'Exportar · mensaje con videos (v81)', fn: 'v42', input: { caso: 'envioV81' },
    expect: { mensajeAgrupado: true, mismosVideosQueLaApp: true, sinVideos: true, mensajeLargo: true }, modo: 'subset',
    nota: 'Aviso del PDF y links por día, bloque y ejercicio, los mismos que ve el alumno (biblioteca y agregados a mano); sin videos queda solo el aviso; si es muy largo, WhatsApp abre con el aviso y la lista queda copiada' },
  { id: 'v81.exp.01', area: 'Exportar · envío por WhatsApp (v81)', fn: 'v42', input: { caso: 'builderV81' },
    expect: { enExportar: true, panel: true, acciones: true, cambiaSemana: true, planIntacto: true }, modo: 'subset',
    nota: 'Primera acción de «Entrega al alumno»; panel con controles de 44 px o más, sin emojis; descargar, copiar y abrir WhatsApp; el plan no cambia' }
]);

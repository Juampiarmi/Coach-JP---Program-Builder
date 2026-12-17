/* ============================================================
   CASOS · v65: placa de la Activación, bordes del biset y panel de cierre (flujo con WhatsApp sin emojis)
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v65.blo.01', area: 'App del alumno · Activación y biset', fn: 'v42', input: { caso: 'cierreFlujo' },
    expect: { activacionSinRecorte: true, bisetBordesLimpios: true }, modo: 'subset',
    nota: 'La placa «01 / 08» de la Activación se ve entera (su acordeón sigue recortado y redondeado) con aire antes del primer bloque; el bloque con biset tiene el borde exterior desvanecido y un solo contenedor sin recuadro (v81), separado de la barra' },
  { id: 'v65.cie.01', area: 'App del alumno · cierre de sesión', fn: 'v42', input: { caso: 'cierreFlujo' },
    expect: { finalizarNoAbreWhatsApp: true, panelSinEmojis: true }, modo: 'subset',
    nota: 'Marcar el día ya no abre WhatsApp: lleva al panel SESIÓN COMPLETA, sin emojis, con pasos 1 · RPE, 2 · comentarios, 3 · enviar, métricas 2 × 2 y botones en vidrio' },
  { id: 'v65.cie.02', area: 'App del alumno · cierre de sesión', fn: 'v42', input: { caso: 'cierreFlujo' },
    expect: { reporteConRpeYNota: true, quedaEnviado: true }, modo: 'subset',
    nota: 'El RPE elegido y el comentario viajan en el reporte (antes el RPE salía «sin informar»); al enviar, el panel queda en REPORTE ENVIADO y el botón pasa a REENVIAR' }
]);

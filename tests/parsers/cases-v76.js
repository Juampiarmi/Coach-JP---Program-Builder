/* ============================================================
   CASOS · v76: superficies, rótulos y cierre en la app del alumno (solo presentación: no toca chips de arriba, planes ni claves)
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v76.alu.01', area: 'Alumno · rótulos y superficies', fn: 'v42', input: { caso: 'v76Superficies' },
    expect: { rotuloLimpio: true, superficiesEnCapas: true }, modo: 'subset',
    nota: 'El rótulo del bloque queda «BIOMECÁNICA APLICADA» / «FUERZA // 17 MIN» a 200 y a 420 px: sin «·» colgado ni «]» suelto, con el mismo texto en el DOM. El bloque suma un brillo cálido tenue y la tarjeta interna es vidrio liviano con borde fino (sin caja dentro de caja)' },
  { id: 'v76.alu.02', area: 'Alumno · activación y botones', fn: 'v42', input: { caso: 'v76Superficies' },
    expect: { activacionConAire: true, botonesParejos: true }, modo: 'subset',
    nota: 'ACTIVACIÓN de 58 px o más; «Sesión completa…» y «Tiempos estimados…» con más contraste; Cambiar ejercicio y video con el mismo vidrio, borde, radio de 12 px, sombra y 44 px' },
  { id: 'v76.wod.01', area: 'Alumno · registro del WOD', fn: 'v42', input: { caso: 'v76Superficies' },
    expect: { wodLegible: true, eleccionActivaClara: true, nadaGuardado: true }, modo: 'subset',
    nota: 'CARGA UTILIZADA, SCORE / RONDAS y NOTAS DEL WOD con rótulos, bordes y placeholder legibles (campos de 44 px); COMPLETADO RX / SCALED de 44 px y la elección activa en vidrio naranja, texto blanco y punto encendido; no guarda nada' },
  { id: 'v76.cie.01', area: 'Alumno · cierre de sesión', fn: 'v42', input: { caso: 'v76Superficies' },
    expect: { cierreParejo: true }, modo: 'subset',
    nota: 'GENERAR STORY CARD más sobrio que FINALIZAR; resumen, story, finalizar y criterio con el mismo ritmo de 12 px; la firma más cerca del contenido (pie sin margen extra) y el contenido conserva sus 112 px para el botón flotante' }
]);

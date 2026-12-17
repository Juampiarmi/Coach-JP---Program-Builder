/* ============================================================
   CASOS · v52: cierre del mesociclo. Al completar el último día de la última semana, la tarjeta de fin de sesión suma «CIERRE DEL MESOCICLO»
   (sesiones cumplidas / planificadas, tonelaje total y por semana, mejores PRs y una lectura para el próximo bloque). Solo lee lo que ya se guarda.
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v52.cie.01', area: 'App del alumno · cierre del mesociclo', fn: 'v42', input: { caso: 'cierreMeso' },
    expect: { cuentaSesiones: true, tonelajeDeLoQueYaSeGuarda: true, prsSinRepetir: true, lecturaParaElProximoBloque: true }, modo: 'subset',
    nota: 'Sesiones = días concluidos (completed.__dayDone) sobre semanas × días; tonelaje = la misma cuenta de la tarjeta de fin de sesión (resumenDatos) en todas las semanas; un PR por ejercicio (el mejor e1RM de prDetalle); tendencia S1 → mejor semana de carga (sin la descarga) y una lectura según el cumplimiento' },
  { id: 'v52.cie.02', area: 'App del alumno · cierre del mesociclo', fn: 'v42', input: { caso: 'cierreMeso' },
    expect: { soloAlCerrarLaUltimaSemana: true, tarjetaSinEmojis: true }, modo: 'subset',
    nota: 'La tarjeta aparece solo al completar el último día pendiente de la última semana (no en el resto de los días ni en semanas anteriores) y no trae emojis' }
]);

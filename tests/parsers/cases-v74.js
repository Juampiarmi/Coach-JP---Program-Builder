/* ============================================================
   CASOS · v74: memoria, paso 2 — los tips repetidos se guardan UNA sola vez en disco (PLANS_KEY.tipsDic, tipsDicV = 1).
   En memoria, nube, backups y app del alumno siguen completos. Lectura compatible con lo guardado antes, verificación de
   integridad al escribir (si no cierra, formato completo) y guardado pausado si al leer falta algo
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v74.tips.01', area: 'Builder · tips una vez en disco', fn: 'v42', input: { caso: 'builderV74' },
    expect: { escrituraUnaVez: true, memoriaCompleta: true, lecturaIdentica: true }, modo: 'subset',
    nota: 'Al guardar, un tip repetido en varios planes (bloques, cierre, copias por semana) va una vez en tipsDic con su huella y versión 1; expandir lo guardado da exactamente los planes en memoria, que nunca dejan de tener el texto completo' },
  { id: 'v74.tips.02', area: 'Builder · tips una vez en disco', fn: 'v42', input: { caso: 'builderV74' },
    expect: { compatibleSinDic: true, fallbackLecturaProtege: true, fallbackEscrituraCompleto: true }, modo: 'subset',
    nota: 'Un guardado viejo sin tipsDic se lee igual. Si falta un texto, cambió o la versión es desconocida, no se acepta y el guardado se pausa sin tocar el disco. Si al escribir algo no cierra (o no hay repetidos), va el formato completo' },
  { id: 'v74.tips.03', area: 'Builder · tips una vez en disco', fn: 'v42', input: { caso: 'builderV74' },
    expect: { respaldoAntesDeMigrar: true, backupYAlumnoCompletos: true, otraPestanaSegura: true }, modo: 'subset',
    nota: 'La primera vez, antes de cambiar el formato se guarda un respaldo en IndexedDB y recién después se comprime. El backup (también el de la otra rama) y la app compilada del alumno llevan los tips completos; lo que llega de otra pestaña se expande antes de fusionar o se ignora' },
  { id: 'v74.tips.04', area: 'Builder · tips una vez en disco', fn: 'v42', input: { caso: 'builderV74' },
    expect: { panelConTipsDic: true, progresoPropioIntacto: true, planesRestaurados: true }, modo: 'subset',
    nota: 'El panel de Memoria mide los tips completos, dice que en disco van una sola vez y ya no sugiere el cambio de formato; coachjp_juampi-arminana_progress_v1 no se toca' }
]);

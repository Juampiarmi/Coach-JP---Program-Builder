/* ============================================================
   CASOS · v73: memoria, paso 1 (sin tocar el formato de los planes) — las copias de planes que dejan los scripts de carga
   (jp_backup_plan_*) y la memoria de bloques abiertos pasan a liberables, con un archivo de resguardo que se descarga ANTES de quitar
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v73.mem.01', area: 'Builder · memoria paso 1', fn: 'v42', input: { caso: 'builderV73' },
    expect: { copiasComoLiberables: true, resguardoExacto: true }, modo: 'subset',
    nota: 'jp_backup_plan_* cuenta como «Copias de planes anteriores» del Builder (ya no como otras páginas), con sus fechas; coachjp_bld_abiertos como «Bloques abiertos»; ninguna viene marcada. El resguardo lleva el valor exacto de cada clave y nunca alumnos ni planes' },
  { id: 'v73.mem.02', area: 'Builder · memoria paso 1', fn: 'v42', input: { caso: 'builderV73' },
    expect: { sinDescargaNoLibera: true, descargaAntesDeLiberar: true, planesYPreviasIntactos: true, panelConBackupYNota: true }, modo: 'subset',
    nota: 'Desde el panel primero se descarga el archivo y después se libera; si la descarga falla no se quita nada. Alumnos, planes y lo no marcado quedan igual; el panel ofrece «Descargar backup completo» y muestra de quién son las vistas previas' }
]);

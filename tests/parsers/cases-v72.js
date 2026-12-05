/* ============================================================
   CASOS · v72: biset con profundidad y lectura pareja en la app del alumno (rótulos sin cortes sueltos, conector, registro y tips
   armonizados) y diagnóstico de memoria por app en el Builder (solo lectura: Tactical Canvas, GEA y otras páginas del mismo sitio)
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v72.rot.01', area: 'Alumno · rótulos sin cortes sueltos', fn: 'v42', input: { caso: 'v72Biset' },
    expect: { rotuloMismoTexto: true, sinSeparadorSuelto: true, activacionConteoAparte: true }, modo: 'subset',
    nota: '«[ BIOMECÁNICA APLICADA · HIPERTROFIA ] // 13 MIN» en grupos que no se parten: el renglón corta después del «·» (nunca «· HIPERTROFIA ]» suelto); ACTIVACIÓN con su conteo en un span que en el celular baja sin el «·». El texto no cambia' },
  { id: 'v72.bis.01', area: 'Alumno · biset con profundidad', fn: 'v42', input: { caso: 'v72Biset' },
    expect: { bisetConProfundidad: true, conectorSuave: true }, modo: 'subset',
    nota: 'Fondo del biset azul noche en degradado con brillo naranja tenue y sombra (no pálido ni plano), un solo recuadro naranja tenue; cajas A1/A2 en vidrio más claro; «SIN PAUSA · PASÁ AL A2» con borde naranja más suave' },
  { id: 'v72.bis.02', area: 'Alumno · registro y tips armonizados', fn: 'v42', input: { caso: 'v72Biset' },
    expect: { registroArmonizado: true, tipsSinNaranjaFueraDePaleta: true, nadaGuardado: true }, modo: 'subset',
    nota: 'Ronda pendiente en vidrio neutro con su estado apagado y en curso en cian; ESTRATEGIA BIOMECÁNICA & TIPS en el naranja de la marca con filete dorado fino (sin #FF5500); nada se guarda' },
  { id: 'v72.mem.01', area: 'Builder · diagnóstico de memoria', fn: 'v42', input: { caso: 'builderV72' },
    expect: { otrasAppsAparte: true, tipsRepetidosMedidos: true, nuncaLasLibera: true }, modo: 'subset',
    nota: 'Tactical Canvas y GEA cuentan como otras apps del mismo sitio y lo desconocido como otras páginas (protegidas, nunca se liberan desde el Builder); los tips repetidos entre planes se miden contra los distintos' },
  { id: 'v72.mem.02', area: 'Builder · diagnóstico de memoria', fn: 'v42', input: { caso: 'builderV72' },
    expect: { diagnosticoSinContenido: true, panelDeQuienEs: true, sinCambiosGuardados: true }, modo: 'subset',
    nota: '«¿De quién es cada parte?» con la app que más ocupa; «Copiar diagnóstico» solo con nombres de claves y tamaños (sin tips ni nombres de alumnos); abrir y leer no cambia ninguna clave' }
]);

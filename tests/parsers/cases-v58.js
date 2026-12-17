/* ============================================================
   CASOS · v58: vidrio táctico en rondas, descanso y cierre de bloque; bisets / trisets enlazados; respaldo antes de fusionar (IndexedDB
   «coachjp_respaldos», clave aprobada), fusión que no pisa planes editados en este equipo y desglose de memoria de solo lectura.
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v58.vid.01', area: 'App del alumno · rondas en vidrio táctico', fn: 'v42', input: { caso: 'vidrioTactico' },
    expect: { rondaHechaEnVidrio: true, estadosDistintos: true, letrasEnContorno: true, descansoFino: true, cierreFino: true, sinEmojis: true }, modo: 'subset',
    nota: 'RONDA · HECHA ya no es un bloque naranja sólido: vidrio oscuro con filete naranja y barra lateral; EN CURSO en cian y PENDIENTE punteada. Las letras A1 / A2 van en contorno. INICIAR DESCANSO y COMPLETAR BLOQUE son finos (1 px, vidrio)' },
  { id: 'v58.bis.01', area: 'App del alumno · triset enlazado', fn: 'v42', input: { caso: 'vidrioTactico' },
    expect: { trisetEnlazado: true }, modo: 'subset',
    nota: 'Un triset va bajo una sola guía naranja con «SIN PAUSA · PASÁ AL B2» y «… AL B3» entre estaciones y un solo descanso al cierre' },
  { id: 'v58.fus.01', area: 'Builder · respaldo antes de fusionar', fn: 'v42', input: { caso: 'builderV58' },
    expect: { respaldoEnIndexedDB: true, noTocaLocalStorage: true, restaurarConRespaldoPrevio: true, avisoConDeshacer: true, listaEnLaNube: true }, modo: 'subset',
    nota: 'Antes de fusionar se guarda una foto de este equipo en IndexedDB (no en localStorage): quedan los últimos 5, con motivo, equipo y resumen. Restaurar vuelve a esa foto y antes guarda la actual. Después de fusionar aparece «Deshacer» y la lista está en la configuración de la nube' },
  { id: 'v58.fus.02', area: 'Builder · fusión segura desde el celular', fn: 'v42', input: { caso: 'builderV58' },
    expect: { noPisaLoEditadoAca: true, sinPendientesGanaLaNube: true }, modo: 'subset',
    nota: 'Un plan editado en este equipo desde la última sincronización no se reemplaza aunque la nube traiga otra versión más nueva: se conserva el local y el de la nube vuelve como conflicto (queda en el respaldo). Sin cambios pendientes, la nube gana como siempre' },
  { id: 'v58.mem.01', area: 'Builder · memoria', fn: 'v42', input: { caso: 'builderV58' },
    expect: { desgloseDeMemoria: true, panelQueOcupaMas: true }, modo: 'subset',
    nota: '«¿Qué ocupa más?» en el panel de memoria: cada clave con su peso, qué hay dentro de los planes (tips, copias por semana, los más pesados) y sugerencias que no se aplican solas. Solo lectura: no cambia ninguna clave' }
]);

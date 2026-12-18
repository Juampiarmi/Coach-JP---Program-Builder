/* ============================================================
   CASOS · v75: Builder y Exportar con aire + fondo en capas (solo presentación: no toca chips de arriba, planes ni claves)
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v75.bld.01', area: 'Builder · bloque y días', fn: 'v42', input: { caso: 'builderV75' },
    expect: { tituloEntero: true, diasParejos: true, accionesEnteras: true }, modo: 'subset',
    nota: 'Bloque plegado: el título largo se lee entero (las acciones pasan al renglón del resumen); pestañas de días del mismo alto con las flechas en la esquina; AGREGAR BLOQUE / DESDE PRESET / PROGRESIÓN Y CARGAS / VACIAR DÍA enteros y de 44 px' },
  { id: 'v75.bld.02', area: 'Builder · alertas y lectura', fn: 'v42', input: { caso: 'builderV75' },
    expect: { alertasVisiblesPlegado: true, explicacionLegible: true, fondoEnCapas: true, chipsIntactos: true }, modo: 'subset',
    nota: 'Un bloque con alertas (logística de salón, lesiones) dice REVISAR ALERTAS o CONFLICTO aunque esté plegado; explicación técnica con medida e interlineado cómodos; fondo en capas con la marca de agua casi imperceptible y bloques con cuerpo; los chips de arriba quedan iguales' },
  { id: 'v75.exp.01', area: 'Exportar · lectura y entrega', fn: 'v42', input: { caso: 'builderV75' },
    expect: { exportarClaro: true, fichaYMensaje: true }, modo: 'subset',
    nota: 'Conflictos y alertas con su color, WhatsApp vacío resaltado con su aviso, Deploy en GitHub Pages legible y fijo al costado; la ficha imprimible y el mensaje de entrega salen del alumno elegido, sin «undefined», con botones de 44 px' },
  { id: 'v75.alu.01', area: 'Alumno · fondo en capas', fn: 'v42', input: { caso: 'v75Fondos' },
    expect: { grillaUnaYTenue: true, bloqueConCuerpo: true, bisetSoloRiel: true }, modo: 'subset',
    nota: 'Una sola grilla de fondo, tenue y abierta (32 px), sobre un degradado azul noche; bloque y tablero sin trama propia, con brillo y sombra; el biset conserva su cuerpo naranja tenue sin renglones' }
]);

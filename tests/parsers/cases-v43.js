/* ============================================================
   CASOS · v43: piel HUD en CrossFit & Hyrox (app del alumno), memoria local del Builder (diagnóstico y limpieza SOLO de copias auxiliares,
   rotación de la copia de rescate sin planes duplicados, vista previa que se descarta al cerrarla) y Builder cómodo en el celular.
   Adaptador v42 (runner.html). Los casos del Builder usan la pasada del sandbox (medirV43, almacenamiento en memoria), que deshace todo.
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v43.cf.01', area: 'CrossFit & Hyrox · piel HUD', fn: 'v42', input: { caso: 'cfHud' },
    expect: { tableroConGrilla: true, rotulosChakra: true, wodNaranja: true, scoreVidriado: true, pautasSinEmojis: true, iconoConMedida: true, estacionNaranjaYCian: true }, modo: 'subset',
    nota: 'Tableros de CrossFit y de Sports / Hyrox con grilla técnica y brillo de vidrio; rótulos y números en Chakra Petch; INICIAR WOD en naranja; SCORE vidriado; las pautas (FOCO DEL ESTÍMULO, PACING, NOTA TÉCNICA) con íconos de línea en lugar de emojis; el ícono de ACTIVACIÓN con su medida (salía gigante) y las estaciones con placa naranja y cantidad en cian' },
  { id: 'v43.mem.01', area: 'Builder · memoria local', fn: 'v42', input: { caso: 'builderV43' },
    expect: { memAnaliza: true, memDatosIntactos: true, memRescateConserva: true, memAuxiliaresFuera: true, memPanel: true, memEnCtrlK: true }, modo: 'subset',
    nota: 'El panel «Memoria local» separa lo protegido (alumnos, biblioteca, planes, copia de rescate más reciente, presets, IA, PRs) de lo auxiliar; «liberar» ignora lo protegido aunque se lo pidan y solo quita planes duplicados de la copia de rescate anterior (conserva alumnos y videos), las copias para deshacer reparaciones / alineaciones y los restos de vistas previas del alumno' },
  { id: 'v43.mem.02', area: 'Builder · memoria en sesión', fn: 'v42', input: { caso: 'builderV43' },
    expect: { rotacionSinPlanes: true, previaSeLibera: true, planIntacto: true }, modo: 'subset',
    nota: 'La copia de rescate anterior rota sin los planes (no duplica ~1 MB: siguen en su clave real y en la copia más reciente) y la vista previa (la app entera compilada) se descarta al cerrar el modal por cualquier camino. El plan queda idéntico' },
  { id: 'v43.movil.01', area: 'Builder · celular', fn: 'v42', input: { caso: 'builderV43' },
    expect: { mesaUnaFranja: true, planHojaInferior: true, bloqueComodo: true, camposSinZoom: true }, modo: 'subset',
    nota: 'A 375 px la mesa (alumno · S1–S4 · D1–D4 · Vista alumno · Plan · Herramientas) es una sola franja deslizable (antes 4 renglones, 214 px), «Plan» abre como hoja inferior dentro de la pantalla, el título del bloque va a todo el ancho con las acciones en su renglón (40 px) y los campos tienen 16 px (el teléfono no hace zoom)' }
]);

/* ============================================================
   CASOS · v61: refinado HUD (header, barra fija, selector 60/90, métricas, descanso, nombres largos, SIN PAUSA, pautas y miniaturas)
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v61.hdr.01', area: 'App del alumno · header', fn: 'v42', input: { caso: 'refinadoHud' },
    expect: { headerConAire: true, tituloSinCorteFeo: true, timerVidrioFino: true }, modo: 'subset',
    nota: 'Header con más aire y filete cian sobre los selectores (ACTIVO sigue sobrio); en la barra fija el título del día usa hasta dos renglones en vez de «…» y TIMER es vidrio fino con área táctil de 44 px' },
  { id: 'v61.ver.01', area: 'App del alumno · selector 60/90 y métricas', fn: 'v42', input: { caso: 'refinadoHud' },
    expect: { versionActivaEnVidrio: true, textosConJerarquia: true, metricasParejas: true }, modo: 'subset',
    nota: 'La opción activa es vidrio oscuro con tinte naranja y barra inferior (sin relleno sólido), con 44 px; textos aclaratorios con aire; las tres métricas con el número a la misma altura' },
  { id: 'v61.des.01', area: 'App del alumno · descanso', fn: 'v42', input: { caso: 'refinadoHud' },
    expect: { descansoMasFino: true }, modo: 'subset',
    nota: 'INICIAR DESCANSO sigue en píldora de 44 px, con filete cian más sutil, sin resplandor exterior, ícono de trazo fino y separador discreto' },
  { id: 'v61.nom.01', area: 'App del alumno · nombres, SIN PAUSA, pautas y videos', fn: 'v42', input: { caso: 'refinadoHud' },
    expect: { nombreEntreVideoYCambiar: true, sinPalabrasPartidas: true, sinPausaVidrioFino: true, iconoPautasFino: true, miniaturaSobria: true }, modo: 'subset',
    nota: '«Cambiar» pasa a ícono debajo del video y el nombre gana ancho; ninguna palabra se parte (PRESS INCLINADO CON MANCUERNAS); SIN PAUSA, el ícono de pautas y el botón de video con el play sobre un disco oscuro (v85)' }
]);

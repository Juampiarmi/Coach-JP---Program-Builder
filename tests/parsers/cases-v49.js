/* ============================================================
   CASOS · v49: «Cambiar» un ejercicio desde su fila de dosis en el Builder. El buscador del bloque entra en modo reemplazo, muestra primero las
   alternativas de la misma familia (las del editor del Banco, filtradas por género) y reemplaza SOLO la línea del nombre: se mantienen la letra,
   series, reps, RPE / RIR, tempo y descanso; el título del bloque acompaña y el cambio queda en «Deshacer».
   ============================================================ */
window.JP_PARSER_CASES = window.JP_PARSER_CASES.concat([

  { id: 'v49.swp.01', area: 'Builder · cambiar ejercicio (texto)', fn: 'v42', input: { caso: 'builderV49' },
    expect: { leeLinea: true, reemplazaSoloElNombre: true, sigueLaLinea: true }, modo: 'subset',
    nota: '«A2. Curl femoral acostado (Lying Leg Curl)» se lee como letra + nombre + inglés; el reemplazo cambia solo esa línea y conserva la letra. Si el texto se corrió mientras se buscaba, encuentra la línea por su contenido; si ya no existe, no toca nada' },
  { id: 'v49.swp.02', area: 'Builder · cambiar ejercicio (alternativas)', fn: 'v42', input: { caso: 'builderV49' },
    expect: { familiaYGenero: true, noSeSugiereASiMismo: true, nombreLibreAproxima: true, aliasEnBuscador: true }, modo: 'subset',
    nota: 'Las alternativas salen de las familias de swaps del Banco y respetan el filtro por género (Curl femoral sentado no se sugiere a una alumna). Un ejercicio nunca se sugiere a sí mismo, aunque otro nombre de la familia sea su alias. Un nombre escrito a mano que no está en la biblioteca se aproxima a su versión de la biblioteca (que va primera) y siguen los más parecidos. El buscador también encuentra por alias' },
  { id: 'v49.swp.03', area: 'Builder · cambiar ejercicio (editor)', fn: 'v42', input: { caso: 'builderV49' },
    expect: { botonPorEjercicio: true, entraEnModo: true, escCancela: true, mantieneLetraYDosis: true, tituloAcompana: true, quedaEnDeshacer: true, escribirYReemplazar: true }, modo: 'subset',
    nota: 'Un botón «Cambiar» por ejercicio (no en Descanso, sin emojis). Tocarlo pone el buscador del bloque en modo reemplazo con la letra y el nombre y las alternativas antes de escribir; Esc cancela sin tocar nada. Elegir reemplaza la línea manteniendo letra, dosis y descanso, el título del bloque acompaña y queda en Deshacer. También se puede escribir el reemplazo (el ejercicio actual no aparece)' }
]);

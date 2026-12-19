# Contrato jp.v1

Qué hay acá:

- [`jp-v1.schema.json`](jp-v1.schema.json): la forma única de un bloque y del reporte de cargas del alumno. La app todavía no la usa.
- [`mapa-lectores.md`](mapa-lectores.md): dónde divergen hoy los lectores, caso por caso. Se genera.
- [`clave-estable.md`](clave-estable.md): cómo se identifican las cargas sin depender de la posición. El Builder ya lo anota al exportar; la app todavía no lo usa.
- [`tests/parsers/contrato/corpus.js`](../../tests/parsers/contrato/corpus.js): 44 bloques con lo que significan, anotado a mano. Sin datos de alumnos.

La Fase 0 solo midió. La v88 corrigió los errores 1 a 4 y el auto-formato, sin claves de almacenamiento nuevas, sin modificar planes y sin correr cargas.

## Cuántos lectores hay

Cinco leen dosis por su cuenta: el canónico (`jpDosisCanon`), la planilla (`JPL`), el PDF / WhatsApp (`JPFS`), la app del alumno (`parsearPizarraSB`) y el editor del Banco (`parsearBloque`). La lectura del día tiene además su propia expresión corta. La progresión RPE / % (`JPX`) usa la planilla y el volumen usa el canónico: no son lectores aparte.

Los formatos abiertos (EMOM, For Time, rondas, escalera, acumulado) ya tienen un solo lector, `jpFormatoBloque`, y ahí no hay divergencias entre planilla, PDF y alumno. Es la prueba de que unificar funciona.

## Lo que afectaba a un alumno

| # | Qué pasaba | Estado |
|---|---|---|
| 1 | Una estación de biset con tramos mostraba solo el primero (`1x8 (Aclimatación) + 1x5 (Carga alta) + …`) | Corregido en v88 |
| 2 | Una pausa dentro de la repetición (`pausa 2 s arriba`) dejaba al ejercicio sin dosis; el PDF y la planilla la tomaban como descanso | Corregido en v88 |
| 3 | El segundo renglón de dosis (`3x5` y abajo `2x8`) aparecía como otro ejercicio; el PDF contaba solo el primero | Corregido en v88 |
| 4 | Con el nombre solo en el título y «Drop-set» en la dosis, la exportación no completaba el nombre | Corregido en v88 |
| 5 | Agregar una nota arriba de un ejercicio, o armar un biset, corre su posición (`e0` → `e1`) y la app busca las cargas en otro lugar | **Fase 1 hecha**, se cierra en la Fase 2: [`clave-estable.md`](clave-estable.md) |

## El auto-formato

Cambia el texto del plan, así que lo que no entiende lo deja como está. Desde v88:

| Texto | Antes quedaba | Ahora |
|---|---|---|
| `Plancha frontal` · `3x30-45 s` | `Plank RKC` · `S` · `3 Series: 30-45 reps` | `Plancha frontal` · `3 Series: 30-45 seg` |
| `Plancha frontal: acumular 60 reps` | `3 Series: 60 reps` | sin cambios |
| `10 - 20 - 30 reps` (escalera) | `1x10 + 1x20 + 1x30` | sin cambios |
| `Caminá 10 minutos y volvé a evaluar` | un ejercicio con `1 Serie: 10 min` | sin cambios |

Los WOD (EMOM, For Time, AMRAP, rondas) los protege bien.

## Lo que no se ve, pero confunde a otras partes

- El auto-formato escribe `4 Series: 8-10 reps`, y ni el editor del Banco ni la lectura del día leen esa forma.
- El PDF y el editor del Banco no interpretan RPE ni rangos de %: los muestran como texto suelto. La app del alumno trabaja en RIR y al lado muestra el RPE equivalente; el dato es correcto, la escala original se pierde.
- El canónico no lee «al fallo» y toma los segundos y los metros como reps.

## Decisiones del esquema

- **RPE y % son los ejes.** `esfuerzo` guarda la escala en que se escribió (`RPE` o `RIR`) y no convierte; la progresión S1 a S4 solo admite `rpe` o `pct`. Un plan con RIR sigue siendo válido.
- **% y kilos conviven** en `carga`. En EMOM o Every con % por ronda van en `cargasPorRonda`, con desde y hasta (`Set 4-5: 82,5%`).
- **Pautado y hecho van separados.** Lo que el alumno movió es otro documento (`jp.v1.reporte`): kilos, reps y RPE por serie, 1RM estimado y RPE de la sesión.
- **`ei` es la identidad del ejercicio.** Se asigna una vez y no depende de la posición. El reporte lleva también `claveVieja` (bloque y `exIdx`) para buscar primero por `ei` y después por la posición de hoy.
- **`texto` conserva los renglones originales.** Lo que no entra en el esquema no se pierde, y los HTML ya exportados siguen leyendo texto.

## Límites de esta medición

- El corpus lo anotó quien escribió los adaptadores. En tres casos de formato abierto (`ada.07`, `ada.08` y `cf.04`) la anotación se ajustó después de la primera medición, en puntos de convención escritos al principio de `corpus.js` (por ejemplo, que un complejo olímpico es un solo ejercicio). El «sin divergencias» de los formatos abiertos depende de esas convenciones.
- En el Banco no hay anotación: se compara cada lector con la planilla, que es el más acertado en el corpus.
- Los planes reales están en el navegador del coach. Se verifican en su máquina con un respaldo descargado: `node tools/verificar-respaldo.mjs copia.json`.

## Comandos

- `node tools/mapa-lectores.mjs`: mide y avisa si algo cambió contra la línea base.
- `node tools/verificar-respaldo.mjs copia.json`: antes de publicar, compara lo publicado con lo local sobre una copia anónima del respaldo. Control de cargas, dosis que cambian e informe en `coachjp-verificacion`, al lado del archivo.
- `node tools/mapa-lectores.mjs --fijar`: después de arreglar una divergencia, regenera el mapa y la línea base.

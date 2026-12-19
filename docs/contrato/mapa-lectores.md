# Mapa de divergencias entre lectores

_Generado por `node tools/mapa-lectores.mjs --fijar`. No editar a mano; la lectura de estos datos está en [README.md](README.md)._

44 casos de referencia con el resultado anotado a mano: 32 clásicos y 12 formatos abiertos. 149 divergencias de los lectores en uso.

- **bien**: coincide con lo anotado. **como texto**: no lo interpreta, pero lo conserva y lo muestra. **mal**: lee otra cosa. **pierde**: lo deja vacío. **no lo lee**: ese lector no tiene ese campo.

## Los lectores

| Lector | Dónde | Quién lo usa | Acierto en bloques clásicos |
|---|---|---|---|
| Planilla | `src/coach/builder-planilla.js · JPL.grupos` | celdas del Builder y progresión RPE / % | 270 de 271 (100 %) |
| Lector canónico | `src/index.src.html · jpDosisCanon` | importador, auto-formato, ondulación, mesa, volumen y descansos del alumno | 196 de 202 (97 %) |
| Volumen semanal | `src/coach/builder-volumen.js · JPVol.ejerciciosDeBloque` | series por músculo | 66 de 69 (96 %) |
| App del alumno | `src/alumno/js/009 · parsearPizarraSB` | tarjeta, registro de cargas y descansos del alumno | 230 de 251 (92 %) |
| PDF / WhatsApp | `src/coach/builder-formato-simple.js · JPFS.bloque` | PDF, WhatsApp y vista simple | 223 de 271 (82 %) |
| Lectura del día | `src/coach/lectura-dia.js · estaciones` | sugerencias del día | 87 de 109 (80 %) |
| Editor del Banco | `src/coach/banco/21-estructura.js · parsearBloque` | editor en el lugar, alertas y volumen del Banco | 120 de 168 (71 %) |
| Lector de formatos en bloques clásicos | `src/shared/formatos.js · jpFormatoBloque` | nadie (candidato para la Fase 1) | 152 de 240 (63 %) |

El acierto cuenta solo los campos que cada lector intenta leer: volumen y lectura del día miran pocos.

## Formatos abiertos (EMOM, For Time, rondas, escalera, acumulado)

Planilla, PDF y app del alumno usan el mismo `jpFormatoBloque`: ninguna divergencia en los 12 casos.

## Bloques clásicos, campo por campo

| Campo | Lector canónico | Planilla | PDF / WhatsApp | App del alumno | Editor del Banco | Volumen semanal | Lectura del día |
|---|---|---|---|---|---|---|---|
| no lee el bloque |  |  |  |  | 11 **pierde**, 3 no lo lee |  |  |
| cantidad de ejercicios |  |  |  |  |  | 3 **mal** | 6 **mal** |
| nombre | 40 no lo lee | 40 bien | 40 bien | 37 bien | 23 bien | 33 bien | 28 bien, 2 **mal** |
| series | 36 bien, 1 **pierde** | 37 bien | 37 bien | 37 bien | 21 bien, 2 **mal** | 33 bien | 24 bien, 2 **mal**, 4 **pierde** |
| reps | 36 bien, 1 **pierde** | 37 bien | 37 bien | 37 bien | 20 bien, 3 **mal** | 33 no lo lee | 22 bien, 4 **mal**, 4 **pierde** |
| unidad | 33 bien, 3 **mal**, 1 **pierde** | 37 bien | 37 bien | 37 bien | 23 bien | 33 no lo lee | 30 no lo lee |
| esfuerzo | 29 bien | 29 bien | 8 bien, 21 como texto | 29 bien | 6 bien, 12 como texto, 1 **pierde** | 26 no lo lee | 26 no lo lee |
| escala RPE / RIR | 29 bien | 29 bien | 8 bien, 21 como texto | 8 bien, 21 **mal** | 6 bien, 12 como texto, 1 **pierde** | 26 no lo lee | 26 no lo lee |
| % | 5 bien | 5 bien | 2 bien, 3 como texto | 5 bien | 1 como texto, 1 **pierde** | 5 no lo lee | 5 no lo lee |
| kg | 2 no lo lee | 1 bien, 1 como texto | 1 bien, 1 **pierde** | 2 bien | 2 como texto | 2 no lo lee | 2 no lo lee |
| tempo | 3 bien | 3 bien | 3 bien | 3 bien | 2 bien | 3 no lo lee | 3 no lo lee |
| descanso | 25 bien, 6 no lo lee | 31 bien | 29 bien, 2 **mal** | 31 bien | 16 bien, 2 **mal**, 2 no lo lee | 28 no lo lee | 24 no lo lee |
| por lado | 5 no lo lee | 5 bien | 5 bien | 4 bien | 3 bien | 4 no lo lee | 2 no lo lee |

## Caso por caso (lo que se lee mal o se pierde)

La escala va aparte: la app del alumno muestra como RIR lo que está escrito en RPE, en todos los casos con RPE.

| Caso | Texto | Lector | Campo | Debería | Lee |
|---|---|---|---|---|---|
| mus.03 | Sentadilla con barra / 5x3 \| 80-85% \| RPE 8-9 / Rest 3 min | Editor del Banco | no lee el bloque | lee el bloque | no lo interpreta |
| mus.04 | Peso muerto convencional / 4x5 @ 75% \| Rest 2:30 | Editor del Banco | reps | 5 | 5 @ 75% |
| mus.04 | Peso muerto convencional / 4x5 @ 75% \| Rest 2:30 | Editor del Banco | % | 75 | (vacío) |
| mus.04 | Peso muerto convencional / 4x5 @ 75% \| Rest 2:30 | Editor del Banco | descanso | 150 | 60 |
| mus.04 | Peso muerto convencional / 4x5 @ 75% \| Rest 2:30 | Lectura del día | reps | 5 | 5 @ 75% |
| mus.05 | Sentadilla con barra / 4x5 \| 75% (90 kg) \| RPE 7 / Rest 150s | PDF / WhatsApp | kg | 90 | (vacío) |
| mus.07 | Remo con barra / 4 Series: 8-10 reps \| RPE 8,5 / Rest 90-120s | PDF / WhatsApp | descanso | 90-120 | 90 |
| mus.07 | Remo con barra / 4 Series: 8-10 reps \| RPE 8,5 / Rest 90-120s | Editor del Banco | no lee el bloque | lee el bloque | no lo interpreta |
| mus.07 | Remo con barra / 4 Series: 8-10 reps \| RPE 8,5 / Rest 90-120s | Lectura del día | cantidad de ejercicios | remo con barra | ninguno |
| mus.08 | Jalón al pecho (Lat Pulldown): 4x10-12 \| RPE 8 \| Rest 90s | Editor del Banco | no lee el bloque | lee el bloque | no lo interpreta |
| mus.08 | Jalón al pecho (Lat Pulldown): 4x10-12 \| RPE 8 \| Rest 90s | Volumen semanal | cantidad de ejercicios | jalon al pecho | ninguno |
| mus.08 | Jalón al pecho (Lat Pulldown): 4x10-12 \| RPE 8 \| Rest 90s | Lectura del día | cantidad de ejercicios | jalon al pecho | ninguno |
| mus.09 | Press de banca plano con barra / 1x8 (Aclimatación) + 1x6 (Top Set) + 2x8-10 (Back-off) \| RPE 8 / Rest 150s | Editor del Banco | series | 4 | 1 |
| mus.09 | Press de banca plano con barra / 1x8 (Aclimatación) + 1x6 (Top Set) + 2x8-10 (Back-off) \| RPE 8 / Rest 150s | Editor del Banco | reps | 8/6/8-10 | 8 (aclimatacion) + 1x6 (top set) + 2x8-10 (back-off) |
| mus.09 | Press de banca plano con barra / 1x8 (Aclimatación) + 1x6 (Top Set) + 2x8-10 (Back-off) \| RPE 8 / Rest 150s | Lectura del día | series | 4 | 1 |
| mus.09 | Press de banca plano con barra / 1x8 (Aclimatación) + 1x6 (Top Set) + 2x8-10 (Back-off) \| RPE 8 / Rest 150s | Lectura del día | reps | 8/6/8-10 | 8 (aclimatacion) + 1x6 (top set) + 2x8-10 (back-off) |
| mus.11 | Elevaciones laterales con mancuernas / 3 Series: al fallo / Rest 60s | Lector canónico | series | 3 | (vacío) |
| mus.11 | Elevaciones laterales con mancuernas / 3 Series: al fallo / Rest 60s | Lector canónico | reps | fallo | (vacío) |
| mus.11 | Elevaciones laterales con mancuernas / 3 Series: al fallo / Rest 60s | Lector canónico | unidad | reps | (vacío) |
| mus.11 | Elevaciones laterales con mancuernas / 3 Series: al fallo / Rest 60s | Editor del Banco | no lee el bloque | lee el bloque | no lo interpreta |
| mus.11 | Elevaciones laterales con mancuernas / 3 Series: al fallo / Rest 60s | Volumen semanal | cantidad de ejercicios | elevaciones laterales con mancuernas | ninguno |
| mus.11 | Elevaciones laterales con mancuernas / 3 Series: al fallo / Rest 60s | Lectura del día | cantidad de ejercicios | elevaciones laterales con mancuernas | ninguno |
| mus.12 | Plancha frontal / 3x30-45 s \| Rest 45s | Lector canónico | unidad | s | reps |
| mus.12 | Plancha frontal / 3x30-45 s \| Rest 45s | Editor del Banco | descanso | 45 | 60 |
| mus.14 | Sentadilla con barra / 3x5 \| RPE 8 / 2x8 \| RPE 7 / Rest 180s | Editor del Banco | series | 5 | 3 |
| mus.14 | Sentadilla con barra / 3x5 \| RPE 8 / 2x8 \| RPE 7 / Rest 180s | Editor del Banco | reps | 5/8 | 5 |
| mus.14 | Sentadilla con barra / 3x5 \| RPE 8 / 2x8 \| RPE 7 / Rest 180s | Lectura del día | series | 5 | 3 |
| mus.14 | Sentadilla con barra / 3x5 \| RPE 8 / 2x8 \| RPE 7 / Rest 180s | Lectura del día | reps | 5/8 | 5 |
| mus.15 | Press de banca plano con barra / 4x4 \| Tempo 31X0 \| RPE 8 / Rest 3-4 min | PDF / WhatsApp | descanso | 180-240 | 180 |
| mus.15 | Press de banca plano con barra / 4x4 \| Tempo 31X0 \| RPE 8 / Rest 3-4 min | Editor del Banco | no lee el bloque | lee el bloque | no lo interpreta |
| mus.16 | Remo con mancuerna / 4 x 8-10 por lado @ RPE 8 / Descanso 90 s | Editor del Banco | esfuerzo | 2 | (vacío) |
| ada.02 | Bird dog / 3x8 por lado \| Rest 45s / Plancha lateral / 3x20-30 s por lado / Rest 45s | Lector canónico | unidad | s | reps |
| ada.02 | Bird dog / 3x8 por lado \| Rest 45s / Plancha lateral / 3x20-30 s por lado / Rest 45s | Lectura del día | cantidad de ejercicios | bird dog + plancha lateral | bird dog |
| ada.04 | Remo con banda / 20-18-16-14-12 reps / Rest 45s | Editor del Banco | no lee el bloque | lee el bloque | no lo interpreta |
| ada.04 | Remo con banda / 20-18-16-14-12 reps / Rest 45s | Lectura del día | cantidad de ejercicios | remo con banda | ninguno |
| ada.05 | Extensión de cuádriceps / 5 Series: 20-18-16-14-12 reps \| RPE 8 / Rest 60s | Editor del Banco | no lee el bloque | lee el bloque | no lo interpreta |
| ada.05 | Extensión de cuádriceps / 5 Series: 20-18-16-14-12 reps \| RPE 8 / Rest 60s | Lectura del día | cantidad de ejercicios | extension de cuadriceps | ninguno |
| bis.02 | A1. Remo con mancuerna / 3 Series: 10-12 reps por lado \| RPE 8 / A2. Elevaciones laterales con mancuernas / 3  | Editor del Banco | no lee el bloque | lee el bloque | no lo interpreta |
| bis.02 | A1. Remo con mancuerna / 3 Series: 10-12 reps por lado \| RPE 8 / A2. Elevaciones laterales con mancuernas / 3  | Lectura del día | series | 3 | (vacío) |
| bis.02 | A1. Remo con mancuerna / 3 Series: 10-12 reps por lado \| RPE 8 / A2. Elevaciones laterales con mancuernas / 3  | Lectura del día | reps | 10-12 | (vacío) |
| bis.02 | A1. Remo con mancuerna / 3 Series: 10-12 reps por lado \| RPE 8 / A2. Elevaciones laterales con mancuernas / 3  | Lectura del día | series | 3 | (vacío) |
| bis.02 | A1. Remo con mancuerna / 3 Series: 10-12 reps por lado \| RPE 8 / A2. Elevaciones laterales con mancuernas / 3  | Lectura del día | reps | 12-15 | (vacío) |
| bis.03 | A1. Press de hombros sentado: 4x8 \| RIR 2 / A2. Extensión tríceps tras nuca: 4x12 \| RIR 1 / Rest 90s | Editor del Banco | no lee el bloque | lee el bloque | no lo interpreta |
| bis.03 | A1. Press de hombros sentado: 4x8 \| RIR 2 / A2. Extensión tríceps tras nuca: 4x12 \| RIR 1 / Rest 90s | Volumen semanal | cantidad de ejercicios | press de hombros sentado + extension triceps tras nuca | biset |
| bis.03 | A1. Press de hombros sentado: 4x8 \| RIR 2 / A2. Extensión tríceps tras nuca: 4x12 \| RIR 1 / Rest 90s | Lectura del día | nombre | press de hombros sentado | press de hombros sentado: 4x8 |
| bis.03 | A1. Press de hombros sentado: 4x8 \| RIR 2 / A2. Extensión tríceps tras nuca: 4x12 \| RIR 1 / Rest 90s | Lectura del día | series | 4 | (vacío) |
| bis.03 | A1. Press de hombros sentado: 4x8 \| RIR 2 / A2. Extensión tríceps tras nuca: 4x12 \| RIR 1 / Rest 90s | Lectura del día | reps | 8 | (vacío) |
| bis.03 | A1. Press de hombros sentado: 4x8 \| RIR 2 / A2. Extensión tríceps tras nuca: 4x12 \| RIR 1 / Rest 90s | Lectura del día | nombre | extension triceps tras nuca | extension triceps tras nuca: 4x12 |
| bis.03 | A1. Press de hombros sentado: 4x8 \| RIR 2 / A2. Extensión tríceps tras nuca: 4x12 \| RIR 1 / Rest 90s | Lectura del día | series | 4 | (vacío) |
| bis.03 | A1. Press de hombros sentado: 4x8 \| RIR 2 / A2. Extensión tríceps tras nuca: 4x12 \| RIR 1 / Rest 90s | Lectura del día | reps | 12 | (vacío) |
| bis.05 | B1. Sentadilla con barra / 4x4 \| 80% \| RPE 8 / B2. Salto al cajón / 4x5 / Rest 2 min | Editor del Banco | no lee el bloque | lee el bloque | no lo interpreta |
| cf.07 | Back squat / 5x3 @ 82% / Rest 3:00 | Editor del Banco | no lee el bloque | lee el bloque | no lo interpreta |
| cf.07 | Back squat / 5x3 @ 82% / Rest 3:00 | Lectura del día | reps | 3 | 3 @ 82% |
| hyx.01 | Sled push / 4x25 m \| RPE 8 / Rest 90s | Lector canónico | unidad | m | reps |

## El auto-formato cambia la dosis

Series, reps, esfuerzo, %, kg, tempo, descanso y lado, leídos por la planilla antes y después de apretar el botón (solo los casos donde cambian):

| Caso | Texto | Antes → después |
|---|---|---|


## El Banco de Rutinas

1682 bloques, 1220 textos distintos (base y semanas), 2054 dosis. Acá no hay nada anotado a mano: la referencia es la planilla, así que un renglón dice «no coincide con la planilla», no quién tiene razón.

179 bloques traen el nombre del ejercicio solo en el título; la exportación lo completa en 179 y falla en 0. Bloques donde una semana corre la posición de las cargas respecto de otra: 0.

| Lector | Campo | Estado | Veces | Ejemplo |
|---|---|---|---|---|
| PDF / WhatsApp | esfuerzo | como texto | 105 | 3 →  · A1. Salto lateral / 3x5 \| RPE 7 / A2. Copenhagen Plank / 3x20s \| RPE 7 / Rest 60s |
| PDF / WhatsApp | escala RPE / RIR | como texto | 105 | RPE →  · A1. Salto lateral / 3x5 \| RPE 7 / A2. Copenhagen Plank / 3x20s \| RPE 7 / Rest 60s |
| App del alumno | escala RPE / RIR | mal | 105 | RPE → RIR · A1. Salto lateral / 3x5 \| RPE 7 / A2. Copenhagen Plank / 3x20s \| RPE 7 / Rest 60s |
| Editor del Banco | esfuerzo | como texto | 105 | 3 →  · A1. Salto lateral / 3x5 \| RPE 7 / A2. Copenhagen Plank / 3x20s \| RPE 7 / Rest 60s |
| Editor del Banco | escala RPE / RIR | como texto | 105 | RPE →  · A1. Salto lateral / 3x5 \| RPE 7 / A2. Copenhagen Plank / 3x20s \| RPE 7 / Rest 60s |
| Editor del Banco | no lee el bloque | pierde | 9 | lee el bloque → no lo interpreta · Puente de glúteo con banda — 2x20 / Sentadilla al aire — 2x15 |
| Volumen semanal | cantidad de ejercicios | mal | 9 | puente de gluteo con banda + sentadilla al aire → ninguno · Puente de glúteo con banda — 2x20 / Sentadilla al aire — 2x15 |
| Lectura del día | cantidad de ejercicios | mal | 9 | puente de gluteo con banda + sentadilla al aire → ninguno · Puente de glúteo con banda — 2x20 / Sentadilla al aire — 2x15 |
| Editor del Banco | reps | mal | 5 | 8/5/3 → 8 (aclimatacion) + 1x5 (carga alta) + 1x3 (top set) + 2x5 (back-off-10%) · A1. Hip thrust con barra / 1x8 (Aclimatación) + 1x5 (Carga alta) + 1x3 (Top Set) + 2x5 (Back-off -10%) \| RIR 1-2 / A2. Zancadas caminando / 3x20 \| RIR 1-2 / Res |
| Lectura del día | reps | mal | 5 | 8/5/3 → 8 (aclimatacion) + 1x5 (carga alta) + 1x3 (top set) + 2x5 (back-off-10%) · A1. Hip thrust con barra / 1x8 (Aclimatación) + 1x5 (Carga alta) + 1x3 (Top Set) + 2x5 (Back-off -10%) \| RIR 1-2 / A2. Zancadas caminando / 3x20 \| RIR 1-2 / Res |
| Editor del Banco | series | mal | 4 | 5 → 1 · A1. Hip thrust con barra / 1x8 (Aclimatación) + 1x5 (Carga alta) + 1x3 (Top Set) + 2x5 (Back-off -10%) \| RIR 1-2 / A2. Zancadas caminando / 3x20 \| RIR 1-2 / Res |
| Lectura del día | series | mal | 4 | 5 → 1 · A1. Hip thrust con barra / 1x8 (Aclimatación) + 1x5 (Carga alta) + 1x3 (Top Set) + 2x5 (Back-off -10%) \| RIR 1-2 / A2. Zancadas caminando / 3x20 \| RIR 1-2 / Res |
| App del alumno | cantidad de ejercicios | mal | 1 | band pull apart + rotacion externa con banda + aproximacion al primer press → band pull apart + rotacion externa con banda · Remo ergómetro — 5 min / Band pull apart — 2x20 / Rotación externa con banda — 2x15 por lado / Aproximación al primer press — 2x8 |
| Lector canónico | unidad | mal | 1 | m → reps · Transporte de maleta (Suitcase Carry) / 2x20 m por lado \| RIR 1 / Rest 60s |
| Editor del Banco | por lado | pierde | 1 | si →  · A1. Abducción de cadera acostada con banda (Side-Lying Banded Hip Abduction) / 3x20 \| RIR 1 / A2. Patada de glúteo en polea (Cable Glute Kickback) / 3x15 por pi |

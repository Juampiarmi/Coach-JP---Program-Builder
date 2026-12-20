# Fase 2 · Plan de migración

Estado: **Etapas A y B publicadas en la v89; Etapa C, en la v90** (2026-12-20). D, sin empezar.

## La idea en tres renglones

1. **Ninguna carga guardada se mueve, se copia ni se reescribe.** Cambia dónde se busca, no lo guardado.
2. La clave conserva su formato: `semana|día|bloque|exIdx|serie`. Cada ejercicio se queda con la posición que ya tenía, aunque su renglón cambie de lugar.
3. El Builder calcula la equivalencia al exportar y la manda dentro del HTML. El celular no adivina nada por el nombre.

## Qué se midió

Sobre la copia anónima del respaldo del 15/12, con un prototipo fuera del proyecto. Cuatro ediciones comunes, aplicadas a todos los bloques de 2 o más ejercicios:

| Edición | Cargas que se corren hoy | Con la Fase 2 |
|---|---:|---:|
| Agregar una nota arriba | 1766 de 1798 | 0 |
| Agregar una nota en el medio | 1070 de 1799 | 0 |
| Quitar el primer ejercicio | 1069 de 1070 | 0 |
| Subir el segundo ejercicio | 1789 de 1790 | 0 |

Tampoco hubo dos ejercicios con la misma posición. En un bloque editado, la equivalencia pesa unos 35 bytes; en uno sin editar, nada.

## El respaldo: dónde está cada cosa

| Dato | Vive en | `coachjp_respaldos` lo cubre |
|---|---|---|
| Planes, biblioteca, `ejs` | Tu Builder | Sí |
| Cargas, PRs, notas e historial | El celular de cada alumno | **No** |

Por eso el plan no necesita migrar cargas. Aun así:

- **Builder:** un respaldo `antes-de-fase2` antes de la primera exportación con la versión nueva. Hoy solo se guardan los últimos 5 y cinco fusiones lo borrarían, así que este quedaría **fijo**, fuera de esa cuenta. Si no se puede guardar, la exportación sigue con las posiciones de hoy.
- **Celular:** no se agrega ninguna clave.

## Etapa A · Posición estable y doble lectura

### En el Builder

- `k` y `w` de `ejs` dejan de moverse. **El plan no suma campos**: es el mismo `ejs` aprobado.
- Un ejercicio nuevo usa su posición si nunca la ocupó otro. Si la ocupó otro, toma una libre desde `e100` (`e42` a `e99` son de los formatos abiertos).
- Si exportás desde un equipo que quedó con la v88, `k` vuelve a acompañar esa exportación, que es lo que hace esa app. La siguiente exportación nueva parte de ahí.

### En el HTML exportado (campo nuevo, no se guarda en el plan)

```json
"claves": {
  "p": { "0": { "e1": "e0", "e2": "e1" } },
  "antes": { "e0": ["b0s0"] },
  "nombres": { "e0": ["Contractor de pecho / Pec Deck inverso", "Reverse Pec Deck"] }
}
```

| Dato | Qué es |
|---|---|
| `p` | Por semana: posición en pantalla → posición donde se guarda. Solo las que difieren |
| `antes` | Posiciones viejas donde también buscar |
| `nombres` | Nombres con los que pudo quedar anotado |

Si nada difiere, el campo no viaja. Un HTML sin `claves` funciona exactamente como hoy.

### En la app del alumno

Una sola función arma la posición. Al revisar el código, los lugares son más que los cinco anotados:

| Archivo | Qué hace |
|---|---|
| 008-1, 009, 014-1, 085, 087-1 | Arman la posición (los cinco conocidos) |
| 063 | Busca la misma serie en semanas anteriores con la posición de hoy |
| 009 (`cambiosEj`, `rirEx`) | «Máquina ocupada» y RIR usan la misma posición |
| 007, 018, 019, 027-1, 055 | Recorren cargas ya guardadas. No arman posición; se prueban, no se tocan |

**Corrección (2026-12-19):** acá decía que el historial y el reporte no encontraban las cargas de los bisets armados por título. Era falso: usan la misma posición que la tarjeta. Lo cubre el caso f2.a.07. 063 tampoco necesitó cambios; 018 sí.

### Orden de lectura

1. Posición propia.
2. Posiciones de `antes`.
3. Nada: la serie se ve vacía, como hoy.

Reglas de seguridad:

- El nombre guardado con la serie manda. Si es de otro ejercicio, no se muestra.
- Si el alumno corrige una serie encontrada en una posición vieja, **se corrige ahí mismo**. Si se guardara en otro lado, el tonelaje la contaría dos veces.
- Si la posición propia tiene una carga de otro ejercicio, no se pisa: la nueva va a una posición libre.

**Corrección a lo preparado en la Fase 1:** la app guarda el nombre sin el paréntesis final («Press banca (agarre cerrado)» queda como «Press banca») y `jpEi.leer` lo compara completo. Como está, no encontraría esas cargas. Se compara con la misma forma corta; si en el bloque hay dos con el mismo nombre corto, una posición vieja no se usa.

## Etapa B · Los tres pendientes

Van después de la A, porque cambian posiciones y dependen de ella.

| Pendiente | Alcance medido | Qué cambia |
|---|---|---|
| Aclimatación con RPE entre paréntesis | 4 bloques, 1 plan | Pasa a ser un tramo del ejercicio de arriba. **Cambia la dosis que se ve** |
| Nombres en S2 a S4 | 107 nombres en 21 bloques de 6 planes | Se traducen al exportar, como S1. El texto del plan no se toca |
| `A1. Press banca: 1x8 + 2x5` | 1 bloque (Arnold Press + Incline Press) | A1 y A2 se agrupan |

- **Aclimatación y A1:** al exportar, el bloque se lee con la regla de la v88 y con la nueva, y `claves` une las dos. Lo anotado en la aclimatación se sigue viendo en «Lo que ya anotaste».
- **Nombres:** hoy el historial de un ejercicio queda partido en dos, uno por nombre. Con `nombres`, los PRs y el último peso consideran ambos. Lo guardado no se renombra.

**Hallazgo al cerrar la etapa:** en `1x3 (Aclimatación RPE 8) + 1x6 (Top Set) + 2x8 (Back-off)`, todo en un renglón, el RPE se llevaba el paréntesis y la app perdía el Top Set (3 series en vez de 4). Eran 5 bloques y ya pasaba en la v88. Corregido (`v89.al.04` y `05`). Si un alumno ya había anotado la serie 2 en uno de ellos, ese dato sigue en la serie 2, que ahora es el Top Set.

**Resultado sobre el respaldo:** cambia la dosis de 9 bloques (4 de aclimatación y estos 5), 0 cargas de lugar, 39 nombres pasan al de la biblioteca en S2 a S4 y el PDF no cambia ninguna dosis.

## Etapa C · Unilateral y reemplazos

### Unilateral desde la biblioteca (campo nuevo en la biblioteca)

`lado` en cada ejercicio: `1` de a un lado, `2` alternado, `0` los dos a la vez. Sin el campo, se usa la regla actual por nombre.

- Con `0`, al cambiar de ejercicio se quita «por lado». Con `1` o `2`, se respeta lo escrito.
- Viene cargado para los 487 ejercicios oficiales. Si vos lo cambiás, una actualización no lo pisa.
- Necesita un selector en el formulario del ejercicio. Te lo muestro antes.

Hoy la regla por nombre marca 110: 62 son claros y 48 convendría revisarlos (al final). También se le escapan algunos, así que les saca el «por lado» cuando sí corresponde.

**Cómo quedó:** los valores aprobados viven en el código (`src/coach/ejercicios-lado.js`). El campo `lado` se guarda solo en los ejercicios que cambies en su ficha, así la biblioteca no crece. Si el nombre no está en la tabla, vale la regla por nombre.

### Reemplazos: no miraban las lesiones

Los reemplazos que ve el alumno en «Cambiar» se filtran por género y sede, **no por lesión ni por ejercicios prohibidos**. Prueba con un alumno ficticio con lesión de hombro: 610 de 1912 alternativas cargan el hombro, repartidas en 231 de 483 ejercicios.

Regla propuesta, en orden:

1. **Prohibidos:** nunca se ofrecen.
2. **Equipo:** tiene que estar en la sede (ya funciona).
3. **Patrón:** primero el mismo patrón de movimiento (ya funciona).
4. **Riesgo:** no se ofrece uno que cargue la zona lesionada, salvo que el ejercicio que vos indicaste ya la cargue. En ese caso van primero los que no la cargan.
5. **Elegidos por vos:** se respetan siempre, con aviso en el panel.

**Cómo quedó:** si una regla choca con otra, gana la de más arriba: un prohibido no se ofrece aunque lo hayas elegido. «Elegidos por vos» son los que elegís para ese alumno; los fijados para todos también pasan por el filtro. Con lesión de hombro, las alternativas que lo cargan bajaron de 610 a 98, y en las 98 el ejercicio indicado ya lo cargaba.

No necesita campos nuevos: `riesgo`, `equipo` y `patrón` ya están completos en la biblioteca.

## Etapa D · Progresión por RPE y %

La cuenta por RPE y % existe desde la v86. Lo que falta es no guardar el resultado.

| Semanas S2 a S4 guardadas | Cantidad |
|---|---:|
| Iguales a S1 | 239 |
| Iguales a lo que calcula el motor | 330 |
| Con contenido propio | 1360 |
| **Total** | **1929** |

Propuesta: un campo `prog` en el bloque, por ejemplo `{ "v": 1, "m": "rpe" }`.

- Las semanas se calculan al mostrar y al exportar. `weekItems` queda solo para las que edites a mano, y esas mandan.
- El HTML exportado sigue llevando las semanas escritas: la app no se entera.
- **Los planes guardados no se convierten.** `prog` aparece solo cuando vuelvas a tocar «Ondular» en un bloque.
- RIR sigue igual: 669 de tus 856 bloques lo usan, contra 12 con RPE y 32 con %.

Es la etapa con más superficie (unos 70 usos de `weekItems` en el Builder) y la de menor beneficio inmediato. Por eso va última y con su propia aprobación.

## Orden y control

Cada etapa se publica por separado y se puede volver atrás sin tocar las demás.

1. **A** → 2. **B** → 3. **C** → 4. **D**

En cada una:

- Suite completa en verde y casos nuevos primero.
- `tools/verificar-respaldo.mjs --contra ea9f18f` y contra la versión anterior, con 0 cargas corridas.
- Prueba cruzada: un progreso guardado con la v88 se abre en la app nueva y al revés.
- Simulación de ediciones sobre los 856 bloques, como la de arriba.
- Aviso antes del commit si cambia alguna dosis.

**Vuelta atrás:** reenviar un HTML anterior funciona, porque las cargas siguen en su formato. Las anotadas en un ejercicio que se había movido se verían corridas, como hoy.

**Límite:** si a un alumno le editaste el plan antes de la primera exportación con la v88, el Builder no conoce la posición anterior y no puede recuperarla.

## Decisiones

1. Etapa A: campo `claves` en el HTML y respaldo fijo `antes-de-fase2`.
2. Etapa C: campo `lado` en la biblioteca y la lista de abajo.
3. Etapa C: regla de lesiones en los reemplazos.
4. Etapa D: campo `prog`. Se decide cuando A, B y C estén publicadas.

## Anexo · Ejercicios para revisar

Propuesta inicial. La lista vigente, con tus decisiones, es [ejercicios-lado.md](ejercicios-lado.md).

Propuesta para los 48 dudosos. Se puede cambiar cualquiera.

**Los dos lados a la vez (hoy figuran mal como unilaterales):** Aperturas con rotación de muñeca · Elevaciones laterales cruzadas en polea · Battle rope con sentadilla alterna · Split Jerk.

**Alternado:** Press Gorila en banco · Remo Gorila con mancuernas · Remo alternado inclinado · Remo renegado en plancha · Elevaciones frontales alternadas con mancuernas · Curl alternado con mancuernas · Curl martillo cruzado al pecho · Salto lateral · Cambio de cadera 90/90 · Pivote rotacional 180° en landmine.

**De a un lado:** Remo Meadow · Pájaro inclinado para dorsal ancho · Remo Kroc · Press Landmine de rodillas · Rotación externa manguito rotador · Rotación externa en polea · Rotación interna en polea · Elevaciones laterales en polea baja · Elevación lateral inclinada polea baja · Elevación lateral tras la espalda · Curl concentrado · Curl concentrado en polea · Curl de bíceps cruzado en polea alta · Patada de tríceps (apoyado en banco, con mancuerna, en polea baja) · Patada de glúteo (en polea, en máquina, con banda, en polea cruzada, en cuadrupedia) · Extensión de cadera en polea de pie · Woodchopper en polea · Leñador en polea baja a alta · Clean con mancuerna · Snatch con mancuerna · Golpe rotacional con banda · Lanzamiento rotacional con mancuerna · Lanzamiento rotacional con balón medicinal · Rotación torácica en cuadrupedia · Transporte de maleta · Abducción de cadera en polea baja · Abducción de cadera acostada con banda · Curl femoral de pie en polea.

**Hoy figuran como bilaterales:** Plancha con toque de hombro (alternado) · Russian twist (alternado) · Swing lateral con kettlebell y paso cruzado (de a un lado) · Arrastre lateral en trineo (de a un lado).

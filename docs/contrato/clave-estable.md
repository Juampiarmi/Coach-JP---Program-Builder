# Clave estable de las cargas (`ejs`)

Estado: **Fase 1 hecha** (el Builder la escribe al exportar). La app del alumno todavía no la usa.

- Reglas: [`src/shared/ejercicio-clave.js`](../../src/shared/ejercicio-clave.js) (funciones puras).
- Escritura: [`src/coach/builder-ejs.js`](../../src/coach/builder-ejs.js).
- Pruebas: `ctr.ei.01` a `ctr.ei.12`.

## El problema (error 5)

Una carga se guarda por posición: `semana|día|bloque|exIdx|serie`, con `exIdx` = `e0`, `e1`, `b0s0`. Agregar una nota arriba de un ejercicio, sacar un renglón o armar un biset cambia `exIdx`. La carga sigue guardada, pero la app la busca en otro lugar.

## El campo

Va dentro de cada bloque de texto de Sports & Bodybuilding. Aprobado por el coach el 2026-12-19.

```json
"ejs": { "v": 1, "b": "b_x1", "l": [
  { "ei": "ei_k3f9a2q1", "n": "Sentadilla", "k": "e0" },
  { "ei": "ei_7hd02mz4", "n": "Remo", "k": "e2", "w": { "1": "e1" }, "antes": ["b0s1"] },
  { "ei": "ei_p4x8c1t7", "n": "Curl", "k": "e3", "fuera": 1 }
] }
```

| Dato | Qué es |
|---|---|
| `v` | Versión del formato |
| `b` | `id` del bloque. Si no coincide, el bloque es una copia y recibe otros `ei` |
| `ei` | Identidad del ejercicio. No depende de la posición, del texto ni de la semana |
| `n` | Nombre, ya traducido a la biblioteca como en la exportación |
| `k` | Posición en S1. Falta si el ejercicio solo está en otra semana |
| `w` | Posición en una semana con texto propio, si difiere de `k` (`1` es S2) |
| `antes` | Posiciones que ocupó en exportaciones anteriores |
| `fuera` | Se quitó del bloque. Conserva su identidad por si vuelve |

## Cuándo se escribe

Al descargar la app, al recompilar en lote y al copiar el código. No en la vista previa ni al editar. Si nada cambió, no se reescribe. No viaja en el HTML del alumno y no toca `items`, `weekItems` ni `tips`. Si falla, la exportación sigue.

Las posiciones se leen con el mismo código de la app: `tools/build.js` copia al Builder los tramos marcados `/*[lector-sb]*/` (directiva `@@tramo`). No hay una segunda versión del lector.

## En la Fase 1, `k` acompaña a la exportación

La app sigue guardando por posición. Si `k` quedara congelada y el plan se volviera a exportar con una nota nueva, las cargas nuevas irían a otro lado. Por eso `k` es siempre la posición de la última versión exportada y la anterior pasa a `antes`. El congelado empieza en la Fase 2, cuando la app escriba en `k`.

## Cuándo dos nombres son el mismo ejercicio

En este orden, y ante la duda son distintos:

1. **Mismo nombre**, sin contar mayúsculas, acentos ni signos. Lo que va entre paréntesis cuenta.
2. **Mismo ejercicio de la biblioteca**, por coincidencia exacta del nombre en español, en inglés o «español (inglés)».
3. **Corrección de escritura**, solo si en el bloque salió uno y entró uno, cambia una sola palabra de 5 letras o más, por una sola letra, sin números ni plural, y la palabra de antes no existía en la biblioteca y la nueva sí.

«Curl prono» y «Curl supino», «Remo alto» y «Remo bajo» o «Press 35» y «Press 45» son siempre distintos.

## Límites

- La primera exportación anota las posiciones de ese momento. El Builder no sabe qué versión recibió antes el alumno.
- Fuera de alcance: CrossFit, calentamientos, formatos abiertos y bloques con campos propios.
- Pasar un ejercicio a otro bloque, o un bloque a otro día, cambia otras partes de la clave y sigue como antes.

## Fase 2 · App del alumno

1. Exportar `ejs` y pasar por una sola función todos los lugares que arman `exIdx` (archivos 008-1, 009, 014-1, 085 y 087-1; algunos no contemplan `idxOrig`).
2. Leer con `jpEi.leer`: primero la posición propia, después `antes`. El nombre guardado con la carga manda; si es de otro ejercicio, no se muestra.
3. Dejar de mover `k`. Un ejercicio nuevo toma una posición que nadie usó, salteando `e42` a `e99` (formatos abiertos).
4. Sumar `ei` al reporte del alumno, junto con `claveVieja`.

Los HTML ya exportados no cambian: siguen con su lector y sus claves, que son las mismas.

## Lo que se corrigió sin esperar a esta clave

Los errores 2 y 3 convertían un renglón de dosis en otro ejercicio. Al unirlos, los de abajo se hubieran corrido un lugar. La app vuelve a leer el bloque con la regla anterior y deja un hueco donde estaba el renglón (`ubicarComoAntesSB`). Si el alumno había anotado algo ahí, se ve en «Lo que ya anotaste».

Resuelto en la v89 (Fase 2, etapas A y B), con la posición fija y `claves` (`src/shared/claves-cargas.js`):

- `A1. Press banca: 1x8 + 2x5` con nombre y tramos en el mismo renglón: la dosis sale completa, pero A1 y A2 no se agrupan (`v88.al.02`).
- **Aclimatación con RPE entre paréntesis.** `1 Set × 3 reps (Aclimatación RPE 7-8) | …` debajo del nombre figura como otro ejercicio y se lleva la dosis. Visto en 4 bloques de un plan real. Ya estaba antes de la v88.

También resuelto en la v89, aunque no corría cargas:

- **Nombres en S2 a S4.** La exportación traduce los nombres a la biblioteca en S1 (`exLineaAEspanol`) y deja `weekItems` como se escribió: «Remo con barra» se ve como «Remo con barra inclinado» solo en S1. Al unificarlo, las cargas ya anotadas siguen con el nombre viejo: viaja en `claves.nombres` y lo reconocen el progreso, la última vez, la mejor marca y los PRs del cierre (`jpNombresDe`).

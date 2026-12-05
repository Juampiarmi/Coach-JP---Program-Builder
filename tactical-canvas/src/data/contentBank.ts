import type { Discipline } from '../lib/ai'
import type { GenerationResult } from '../lib/ai/parser'
import { compactToResult, type CompactScript } from '../lib/scriptImport'

/**
 * BANCO DE CONTENIDO: carruseles completos de Coach JP listos para cargar en 1 clic, sin API. Cada uno
 * tiene 5 placas que alternan Sentencia → Mito vs Fisiología / Métrica → Checklist → Guardado, voz de
 * sala (voseo, cero humo) y citas reales. Están escritos para dar 100 en el Doctor de Retención (los
 * tests lo verifican): portada ≤ 22 palabras, ninguna placa densa y cierre con CTA.
 * Se guardan en el mismo formato compacto que el importador de guiones (un solo camino al lienzo).
 */

export type BankCategory = 'recovery' | 'metodologia' | 'hipertrofia' | 'terminologia'

export const BANK_CATEGORIES: { id: BankCategory; label: string }[] = [
  { id: 'recovery', label: 'Recovery & Fisiología' },
  { id: 'metodologia', label: 'Metodología & Cargas' },
  { id: 'hipertrofia', label: 'Hipertrofia & Recomposición' },
  { id: 'terminologia', label: 'Terminología de Sala' },
]

export interface BankCarousel {
  id: string
  title: string
  category: BankCategory
  discipline: Discipline
  /** Una línea para la tarjeta del banco */
  summary: string
  /** Paper de respaldo (formato de la placa); vacío si el set no cita */
  cite: string
  script: CompactScript
}

export const CONTENT_BANK: BankCarousel[] = [
  {
    id: 'crioterapia',
    title: 'Crioterapia y Agua Fría: Cuándo Sí y Cuándo No',
    category: 'recovery',
    discipline: 'sports',
    summary: 'El frío alivia en torneos, pero después de la fuerza frena la señal que construye músculo.',
    cite: 'ROBERTS Y COL., 2015 · J PHYSIOL',
    script: {
      caption:
        'El baño de hielo no es gratis. Después de la fuerza, le saca señal al músculo que viniste a construir.\n\n▸ Fuerza o hipertrofia: dejá el frío lejos de la sesión.\n▸ Torneo o doble sesión: 10-15 min a 10-15 °C para llegar fresco.\n▸ Recuperar de verdad es dormir y comer bien.\n\nComentá «FRÍO» y te mando cuándo usarlo en tu semana.\n#recovery #crioterapia #fuerza #coachjp',
      slides: [
        { plantilla: 'statement', tag: 'RECOVERY · AGUA FRÍA', titulo: 'EL HIELO NO ES GRATIS.', remate: 'FRENA LO QUE VINISTE A BUSCAR.', bajada: 'Agua fría post-fuerza baja la señal que construye músculo.', cita: 'ROBERTS Y COL., 2015 · J PHYSIOL', fuente: 'Agua fría post-fuerza: menos señal anabólica y menos ganancia muscular' },
        { plantilla: 'compare', tag: 'MITO VS FISIOLOGÍA', titulo: 'MÁS FRÍO NO ES', remate: 'MÁS RECUPERACIÓN.', mito: 'Después de cada entrenamiento, baño de hielo para recuperar más rápido.', verdad: 'En 12 semanas, el agua fría post-fuerza dio menos músculo y fuerza que la recuperación activa. La inflamación aguda también es señal.', cita: 'ROBERTS Y COL., 2015 · J PHYSIOL', fuente: 'Agua fría post-fuerza: menos señal anabólica y menos ganancia muscular' },
        { plantilla: 'metric', tag: 'CUÁNDO SÍ', titulo: 'ENTRE PARTIDOS,', remate: 'EL FRÍO SUMA.', valor: '10-15', etiqueta: 'MINUTOS EN AGUA A 10-15 °C', bajada: 'Torneos o dos sesiones el mismo día: ahí importa llegar fresco, no adaptar.', datos: ['10-15 MIN', '10-15 °C'] },
        {
          plantilla: 'checklist',
          tag: '¿HIELO HOY?',
          titulo: 'ANTES DEL BAÑO FRÍO,',
          remate: 'MIRÁ TU OBJETIVO.',
          items: [
            { ok: true, texto: 'Torneo o partidos seguidos', detalle: 'Llegar fresco pesa más que adaptar.' },
            { ok: true, texto: 'Golpe o dolor agudo', detalle: 'Aliviar el dolor está bien.' },
            { ok: false, texto: 'Bloque de hipertrofia', detalle: 'Dejá el frío lejos de la sesión de fuerza.' },
            { ok: false, texto: 'Para «limpiar» el lactato', detalle: 'El lactato se va solo en menos de una hora.' },
          ],
        },
        { plantilla: 'saved', tag: 'GUARDÁ ESTA REFERENCIA', titulo: 'AGUA FRÍA:', remate: 'CON CRITERIO.', puntos: ['Fuerza o hipertrofia: sin hielo después.', 'Torneo o doble sesión: 10-15 min a 10-15 °C.', 'Dolor por golpe: frío para aliviar, no para crecer.', 'Recuperar es dormir y comer bien.'], cta: 'GUARDALO Y COMPARTILO CON TU EQUIPO' },
      ],
    },
  },
  {
    id: 'recovery-real',
    title: 'Recovery Real vs Recovery de Moda',
    category: 'recovery',
    discipline: 'general',
    summary: 'Sueño, proteína, glucógeno y descarga primero; pistolas y botas, después y si sobra.',
    cite: 'DUPUY Y COL., 2018 · FRONT PHYSIOL',
    script: {
      caption:
        'La recuperación no se compra en un aparato. Se duerme, se come y se planifica.\n\n▸ Sueño: 7-9 horas con horario fijo.\n▸ Proteína 1,6-2,2 g/kg y carbohidratos después de lo largo.\n▸ Descarga cada 4-6 semanas: menos volumen, misma intensidad.\n▸ Masaje y compresión: alivian algo, no reemplazan la base.\n\nComentá «RECOVERY» y te paso el checklist semanal.\n#recovery #sueño #nutriciondeportiva #coachjp',
      slides: [
        { plantilla: 'statement', tag: 'RECOVERY · PRIORIDADES', titulo: 'TU RECUPERACIÓN NO SE COMPRA.', remate: 'SE DUERME Y SE COME.', bajada: 'Primero sueño y comida. Después, si sobra, los aparatos.', cita: 'DUPUY Y COL., 2018 · FRONT PHYSIOL', fuente: 'Técnicas de recuperación post-ejercicio: revisión sistemática y metaanálisis' },
        { plantilla: 'compare', tag: 'MITO VS FISIOLOGÍA', titulo: 'LA PISTOLA DE MASAJE', remate: 'NO REEMPLAZA LA CAMA.', mito: 'Con pistola de masaje y botas de compresión recuperás aunque duermas 5 horas.', verdad: 'Masaje y compresión bajan algo el dolor y la fatiga percibida. Ninguno compensa dormir poco ni comer poco.', cita: 'DUPUY Y COL., 2018 · FRONT PHYSIOL', fuente: 'Técnicas de recuperación post-ejercicio: revisión sistemática y metaanálisis' },
        { plantilla: 'metric', tag: 'SUEÑO', titulo: 'LA HERRAMIENTA MÁS BARATA', remate: 'ES DORMIR.', valor: '7-9', etiqueta: 'HORAS DE SUEÑO POR NOCHE', bajada: 'Horario fijo, pieza oscura y sin pantallas la última media hora.', datos: ['7-9 H/NOCHE', '1,6-2,2 G/KG'] },
        {
          plantilla: 'checklist',
          tag: 'AUDITORÍA DE RECOVERY',
          titulo: '¿RECUPERÁS',
          remate: 'O SOLO DESCANSÁS?',
          items: [
            { ok: true, texto: 'Dormís 7-9 horas', detalle: 'Horario fijo, también el finde.' },
            { ok: true, texto: 'Llegás a tu proteína diaria', detalle: 'Repartida en 3-5 comidas.' },
            { ok: true, texto: 'Reponés carbohidratos tras sesiones largas', detalle: 'El glucógeno no se recarga solo.' },
            { ok: true, texto: 'Hacés descarga cada 4-6 semanas', detalle: 'Bajá el volumen 30-50 %, mantené la intensidad.' },
          ],
        },
        { plantilla: 'saved', tag: 'GUARDÁ ESTA REFERENCIA', titulo: 'RECOVERY', remate: 'SIN HUMO.', puntos: ['Sueño: 7-9 horas con horario fijo.', 'Proteína: 1,6-2,2 g/kg por día.', 'Glucógeno: carbohidratos después de lo largo.', 'Masaje y botas: complemento, no base.'], cta: 'GUARDALO Y COMPARTILO CON QUIEN GASTA EN APARATOS' },
      ],
    },
  },
  {
    id: 'autorregulacion',
    title: '%1RM vs RPE vs RIR: Cómo Autorregular la Carga',
    category: 'metodologia',
    discipline: 'sports',
    summary: 'Porcentaje para planificar, RIR 1-2 para ajustar el día y cómo no autoengañarte al estimarlo.',
    cite: 'HELMS Y COL., 2016 · STRENGTH COND J',
    script: {
      caption:
        'El porcentaje no sabe cómo dormiste. El RIR sí, si lo estimás con honestidad.\n\n▸ %1RM para planificar el bloque.\n▸ RIR 1-2 para ajustar la carga del día.\n▸ Calibrá el RIR con una serie al fallo cada tanto, en máquina o aislamiento.\n▸ Técnica rota = fallo técnico, no RIR 2.\n\nComentá «RIR» y te mando la tabla para anotar.\n#fuerza #autorregulacion #rir #coachjp',
      slides: [
        { plantilla: 'statement', tag: 'AUTORREGULACIÓN · CARGAS', titulo: 'EL PORCENTAJE NO SABE', remate: 'CÓMO DORMISTE.', bajada: 'Tu 80 % no pesa igual todos los días. El RIR sí lo registra.', cita: 'HELMS Y COL., 2016 · STRENGTH COND J', fuente: 'Escala RPE basada en repeticiones en reserva (RIR) para la fuerza' },
        { plantilla: 'compare', tag: 'MITO VS FISIOLOGÍA', titulo: 'RIR 2 NO ES', remate: 'UNA SENSACIÓN AL AZAR.', mito: 'Si sentís que te quedaban un par de reps, ya está: RIR 2.', verdad: 'Estimar RIR se aprende: es más preciso cerca del fallo y con experiencia. Calibralo con una serie al fallo cada tanto.', cita: 'HELMS Y COL., 2016 · STRENGTH COND J', fuente: 'Escala RPE basada en repeticiones en reserva (RIR) para la fuerza' },
        { plantilla: 'metric', tag: 'CUÁNDO USAR CADA UNO', titulo: 'RIR 1-2', remate: 'EN TUS SERIES EFECTIVAS.', valor: '1-2', etiqueta: 'REPETICIONES EN RESERVA (RIR)', bajada: '% de 1RM para planificar el bloque. RIR para ajustar la carga del día.', datos: ['%1RM: PLAN', 'RIR 1-2: AJUSTE'] },
        {
          plantilla: 'checklist',
          tag: 'ANTI-AUTOENGAÑO',
          titulo: '¿TU RIR',
          remate: 'ES REAL?',
          items: [
            { ok: true, texto: 'La barra se frena en las últimas reps', detalle: 'Estás cerca del fallo.' },
            { ok: true, texto: 'Calibrás con una serie al fallo', detalle: 'En máquina o aislamiento, sin riesgo.' },
            { ok: false, texto: 'Se rompe la técnica y anotás RIR 2', detalle: 'Eso ya es fallo técnico.' },
            { ok: false, texto: 'Siempre «sobran 2» con la misma carga', detalle: 'Subí la carga.' },
          ],
        },
        { plantilla: 'saved', tag: 'GUARDÁ ESTA REFERENCIA', titulo: 'CARGA', remate: 'AUTORREGULADA.', puntos: ['%1RM: para planificar el bloque.', 'RIR 1-2: para ajustar el día.', 'Calibrá el RIR con una serie al fallo.', 'Técnica rota = fallo, no RIR 2.'], cta: 'GUARDALO Y COMPARTILO CON TU COMPAÑERO DE SALA' },
      ],
    },
  },
  {
    id: 'diccionario',
    title: 'Diccionario de Sala: Términos que Todo Atleta Tiene que Entender',
    category: 'terminologia',
    discipline: 'general',
    summary: 'Tensión mecánica, volumen efectivo, fatiga central vs periférica, tempo y rango completo.',
    cite: '',
    script: {
      caption:
        'Si no entendés el término, no lo podés aplicar. Cinco palabras que cambian cómo entrenás.\n\n▸ Tensión mecánica: la fuerza que hace el músculo cerca del fallo.\n▸ Volumen efectivo: series a RIR 0-3, no series totales.\n▸ Fatiga periférica: la que dura días; la central se va en horas.\n▸ Tempo y rango: control en cada repetición.\n\nComentá «DICCIONARIO» y te mando la versión para imprimir.\n#entrenamiento #fuerza #gimnasio #coachjp',
      slides: [
        { plantilla: 'statement', tag: 'DICCIONARIO DE SALA', titulo: 'SI NO ENTENDÉS EL TÉRMINO,', remate: 'NO PODÉS APLICARLO.', bajada: 'Cinco palabras que cambian cómo entrenás desde hoy.' },
        { plantilla: 'metric', tag: 'VOLUMEN EFECTIVO', titulo: 'NO CUENTES SERIES.', remate: 'CONTÁ SERIES DURAS.', valor: '0-3', etiqueta: 'RIR MÁXIMO PARA QUE UNA SERIE CUENTE', bajada: 'Tensión mecánica: la fuerza que hace el músculo cerca del fallo. Ese es el estímulo que construye.', datos: ['RIR 0-3', '10-20 SERIES/SEM'] },
        { plantilla: 'compare', tag: 'FATIGA CENTRAL VS PERIFÉRICA', titulo: 'NO TE QUEMASTE', remate: 'EL SISTEMA NERVIOSO.', mito: 'Si al otro día estás liquidado, se te fundió el sistema nervioso.', verdad: 'La fatiga central se recupera en horas. La que dura días es periférica: músculo dañado y con poco glucógeno.' },
        {
          plantilla: 'checklist',
          tag: 'TEMPO Y RANGO',
          titulo: '¿CONTROLÁS',
          remate: 'CADA REPETICIÓN?',
          items: [
            { ok: true, texto: 'Tempo: bajás en 2-3 segundos', detalle: 'La bajada también es tensión.' },
            { ok: true, texto: 'Rango completo en cada rep', detalle: 'Abajo de verdad, estirado de verdad.' },
            { ok: false, texto: 'Medias reps para cargar más', detalle: 'Más kilos, menos estímulo.' },
            { ok: false, texto: 'Rebote abajo sin control', detalle: 'El rebote le roba trabajo al músculo.' },
          ],
        },
        { plantilla: 'saved', tag: 'GUARDÁ ESTA REFERENCIA', titulo: 'DICCIONARIO', remate: 'DE SALA.', puntos: ['Tensión mecánica: fuerza cerca del fallo.', 'Volumen efectivo: series a RIR 0-3.', 'Fatiga periférica: la que dura días.', 'Tempo y rango: control en cada rep.'], cta: 'GUARDALO Y COMPARTILO CON QUIEN ESTÁ EMPEZANDO' },
      ],
    },
  },
  {
    id: 'hipertrofia-fallo',
    title: 'Hipertrofia: Volumen Efectivo y Proximidad al Fallo',
    category: 'hipertrofia',
    discipline: 'sports',
    summary: '10-20 series duras por grupo y RIR 1-2: tensión mecánica sin fatiga basura.',
    cite: 'REFALO Y COL., 2023 · SPORTS MED',
    script: {
      caption:
        'Terminar cada serie destruido no es entrenar más duro. Es juntar fatiga que no construye músculo.\n\n▸ 10-20 series duras por grupo muscular por semana.\n▸ RIR 1-2: cortá a una o dos reps del fallo.\n▸ Pausá 2-3 min en sentadilla, press y peso muerto.\n▸ Cortá la serie cuando la barra se frena.\n\nComentá «TENSIÓN» y te paso la plantilla de registro.\n#hipertrofia #entrenamientodefuerza #gym #coachjp',
      slides: [
        { plantilla: 'statement', tag: 'HIPERTROFIA · ESFUERZO', titulo: 'MÁS FALLO NO ES', remate: 'MÁS MÚSCULO.', bajada: 'Crecés por tensión mecánica, no por terminar destruido. Cortá la serie a 1-2 reps del fallo.', cita: 'REFALO Y COL., 2023 · SPORTS MED', fuente: 'Proximidad al fallo e hipertrofia: revisión sistemática y metaanálisis' },
        { plantilla: 'compare', tag: 'MITO VS FISIOLOGÍA', titulo: 'EL ARDOR NO', remate: 'MIDE EL ESTÍMULO.', mito: 'Si no terminás cada serie al fallo y con bombeo, no creciste.', verdad: 'Cortar a 1-2 reps del fallo da un estímulo muy parecido con mucha menos fatiga. Lo que mide es la carga que sube.', cita: 'REFALO Y COL., 2023 · SPORTS MED', fuente: 'Proximidad al fallo e hipertrofia: revisión sistemática y metaanálisis' },
        { plantilla: 'metric', tag: 'VOLUMEN EFECTIVO', titulo: 'CONTÁ SERIES DURAS,', remate: 'NO SERIES TOTALES.', valor: '10-20', etiqueta: 'SERIES DURAS POR GRUPO POR SEMANA', bajada: 'Una serie con 5 reps en reserva no cuenta. Repartí el volumen en 2 sesiones por grupo.', datos: ['10-20 SERIES/SEM', 'RIR 1-2', '2 SESIONES/GRUPO'] },
        {
          plantilla: 'checklist',
          tag: 'AUDITORÍA DE SERIE',
          titulo: '¿TU SERIE SUMÓ',
          remate: 'O SOLO CANSÓ?',
          items: [
            { ok: true, texto: 'Pausa de 2-3 min en multiarticulares', detalle: 'Con 45 s movés menos kilos.' },
            { ok: true, texto: 'Rango completo, con énfasis estirado', detalle: 'Abajo en la sentadilla.' },
            { ok: true, texto: 'Cortás cuando cae la velocidad', detalle: 'Si la rep se arrastra, cortá.' },
            { ok: false, texto: 'Bajada sin control', detalle: 'Bajá en 2-3 s.' },
          ],
        },
        { plantilla: 'saved', tag: 'GUARDÁ ESTA REFERENCIA', titulo: 'TENSIÓN SÍ,', remate: 'FATIGA BASURA NO.', puntos: ['10-20 series duras por grupo por semana.', 'RIR 1-2 en cada serie efectiva.', 'Pausa 2-3 min en los básicos.', 'Cortá la serie cuando cae la velocidad.'], cta: 'GUARDALO PARA TU PRÓXIMO BLOQUE Y COMPARTILO CON TU COMPAÑERO DE SALA' },
      ],
    },
  },
  {
    id: 'recomposicion',
    title: 'Recomposición Corporal Real (Sin Atajos)',
    category: 'hipertrofia',
    discipline: 'sports',
    summary: 'Déficit moderado, proteína alta y cargas sostenidas: ganar músculo mientras bajás grasa.',
    cite: 'BARAKAT Y COL., 2020 · STRENGTH COND J',
    script: {
      caption:
        'Bajar grasa y ganar músculo al mismo tiempo no es un mito. Es un plan aburrido que funciona.\n\n▸ Déficit moderado: 300-500 kcal por día, no la mitad del plato.\n▸ Proteína 1,8-2,2 g/kg repartida en 3-5 comidas.\n▸ Sostené las cargas en los básicos: las pesas protegen el músculo.\n▸ Dormí 7-9 horas: también es parte del plan.\n\nComentá «RECOMP» y te mando el checklist semanal.\n#recomposicioncorporal #nutricion #fuerza #coachjp',
      slides: [
        { plantilla: 'statement', tag: 'RECOMPOSICIÓN CORPORAL', titulo: 'BAJAR GRASA Y GANAR MÚSCULO', remate: 'A LA VEZ SE PUEDE.', bajada: 'Sin atajos: déficit moderado, proteína alta y cargas que suben.', cita: 'BARAKAT Y COL., 2020 · STRENGTH COND J', fuente: 'Recomposición corporal: ganar músculo y perder grasa a la vez' },
        { plantilla: 'compare', tag: 'MITO VS FISIOLOGÍA', titulo: 'MÁS CARDIO NO ES', remate: 'MÁS RECOMPOSICIÓN.', mito: 'Para definir hay que cambiar las pesas por cardio todos los días.', verdad: 'Sin cargas pesadas, el cuerpo no tiene motivo para sostener músculo en déficit. Las pesas lo protegen; el cardio es complemento.' },
        { plantilla: 'metric', tag: 'PROTEÍNA EN DÉFICIT', titulo: 'PROTEÍNA ALTA,', remate: 'DÉFICIT CHICO.', valor: '2,2', etiqueta: 'G/KG: TOPE DEL RANGO DE PROTEÍNA (1,8-2,2)', bajada: 'Recortá 300-500 kcal por día, no la mitad del plato. Repartí la proteína en 3-5 comidas.', datos: ['1,8-2,2 G/KG', '-300-500 KCAL/DÍA', '7-9 H DE SUEÑO'], cita: 'BARAKAT Y COL., 2020 · STRENGTH COND J', fuente: 'Recomposición corporal: ganar músculo y perder grasa a la vez' },
        {
          plantilla: 'checklist',
          tag: '¿FUNCIONA EN VOS?',
          titulo: '¿PARA QUIÉN',
          remate: 'FUNCIONA MEJOR?',
          items: [
            { ok: true, texto: 'Principiantes en fuerza', detalle: 'Responden rápido aunque coman en déficit.' },
            { ok: true, texto: 'Retomás después de un parate', detalle: 'La memoria muscular acelera la vuelta.' },
            { ok: true, texto: 'Intermedio mal programado', detalle: 'Con sobrecarga progresiva real aparece margen.' },
            { ok: false, texto: 'Avanzado y muy magro', detalle: 'Ahí conviene separar fases de volumen y definición.' },
          ],
        },
        { plantilla: 'saved', tag: 'GUARDÁ ESTA REFERENCIA', titulo: 'RECOMPOSICIÓN', remate: 'SIN ATAJOS.', puntos: ['Déficit moderado: 300-500 kcal por día.', 'Proteína 1,8-2,2 g/kg en 3-5 comidas.', 'Sostené las cargas en los básicos.', 'Dormí 7-9 horas: es parte del plan.'], cta: 'GUARDALO Y COMPARTILO CON QUIEN VIVE A DIETA SIN CAMBIAR' },
      ],
    },
  },
]

/** Carrusel del banco → resultado listo para el lienzo (mismo camino que el importador). */
export const bankResult = (c: BankCarousel): GenerationResult => compactToResult(c.script)

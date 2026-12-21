/**
 * GeaChatQaReel · cápsulas de preguntas frecuentes en formato chat (sin locución, sin fotos).
 * Para una cápsula nueva: agregá un objeto a CAPSULAS con sus preguntas y respuestas y registrá
 * la composición en Root.tsx (o pasá la cápsula por props). Las palabras clave van entre **asteriscos**.
 * La duración se calcula sola a partir del largo de cada texto (ver chatPlan en GeaChatQa.tsx).
 */
export type QA = { q: string; a: string };
export type Capsula = {
  id: string;
  qa: QA[];
  cierre: string[];
  /** Duración del gancho de portada (s). Por defecto 2.2. */
  hookSeconds?: number;
  /** Duración del "escribiendo…" (s). Por defecto 0.6. */
  typingSeconds?: number;
  /** Segundos extra de lectura después de cada respuesta (para ajustar la duración total). Por defecto 0. */
  readExtraSeconds?: number;
};

export const CAPSULAS: Record<string, Capsula> = {
  /** Reel unificado: las 4 dudas principales en ~25 s (gancho de 2 s, escribiendo… de 0.4 s). */
  completo: {
    id: 'completo',
    hookSeconds: 2.0,
    typingSeconds: 0.4,
    readExtraSeconds: 0.8,
    qa: [
      {
        q: 'Hola! ¿Hay que reservar antes?',
        a: '¡Hola! No hace falta 🙌 Venís directo, entrás a tu **cochera privada** y listo.',
      },
      {
        q: '¿Se puede alquilar por 1 hora?',
        a: 'El turno mínimo es de **2 horas**, y después podés sumar **de a 1 hora de forma ilimitada** ⏱️',
      },
      {
        q: '¿Solo se entra en auto?',
        a: 'Podés venir en **auto, caminando o en moto** (tenemos sector reservado para guardar motos **sin cargo**) 🏍️🔒',
      },
      {
        q: '¿Qué medios de pago aceptan y hasta qué hora abren?',
        a: 'Aceptamos **efectivo, tarjetas y QR** 💳 Abierto **24 hs los 365 días** con servicio a la habitación todo el día.',
      },
    ],
    cierre: ['Abierto 24 hs', '365 días', 'Privacidad total'],
  },
  reservasPagosRoomService: {
    id: 'reservasPagosRoomService',
    qa: [
      {
        q: 'Hola! ¿Hay que reservar antes o se va directo?',
        a: '¡Hola! No hace falta reservar 🙌 Venís directo, entrás a tu **cochera privada** y listo. Sin esperas.',
      },
      {
        q: '¿Con qué medios se puede pagar?',
        a: 'Aceptamos **efectivo, tarjetas de débito, crédito y QR** 💳 Todo rápido y discreto.',
      },
      {
        q: '¿Están abiertos hoy a la madrugada? ¿Tienen algo para tomar?',
        a: 'Estamos abiertos **24 hs los 365 días** y tenemos **room service** todo el día: cervezas heladas, tragos, café y snacks 🥂',
      },
    ],
    cierre: ['Abierto 24 hs', '365 días', 'Privacidad total'],
  },
  turnosIngreso: {
    id: 'turnosIngreso',
    qa: [
      {
        q: 'Hola! ¿Se puede alquilar por 1 hora?',
        a: 'El turno mínimo es de **2 horas**, y después podés ir sumando **de a 1 hora de forma ilimitada** ⏱️',
      },
      {
        q: '¿Solo se puede entrar en auto?',
        a: '¡Para nada! Podés venir en **auto, moto o caminando** 🚶‍♂️🏍️',
      },
      {
        q: '¿Y si voy en moto dónde la dejo?',
        a: 'Tenemos un **espacio reservado y seguro** para guardar motos **totalmente sin cargo** 🔒',
      },
    ],
    cierre: ['Abierto 24 hs', '365 días', 'Privacidad total'],
  },
};

/** Ganchos de portada por cápsula (hookKicker / hookTitle / hookSubtitle). */
export const GANCHOS = {
  completo: {
    hookKicker: 'PREGUNTAS FRECUENTES · HOTEL GEA',
    hookTitle: '4 cosas que tenés que saber antes de venir',
    hookSubtitle: 'Reservas, turnos, ingresos y formas de pago',
  },
  parte1: {
    hookKicker: 'PREGUNTAS FRECUENTES · GEA',
    hookTitle: '3 cosas que tenés que saber antes de venir',
    hookSubtitle: 'Lo que más nos consultan por mensaje',
  },
  parte2: {
    hookKicker: 'PREGUNTAS FRECUENTES · PARTE 2',
    hookTitle: 'Dudas clave antes de venir a Hotel GEA',
    hookSubtitle: 'Turnos, horarios y cómo podés ingresar',
  },
};

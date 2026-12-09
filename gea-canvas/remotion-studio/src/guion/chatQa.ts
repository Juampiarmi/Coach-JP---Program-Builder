/**
 * GeaChatQaReel · cápsulas de preguntas frecuentes en formato chat (sin locución, sin fotos).
 * Para una cápsula nueva: agregá un objeto a CAPSULAS con sus preguntas y respuestas y registrá
 * la composición en Root.tsx (o pasá la cápsula por props). Las palabras clave van entre **asteriscos**.
 * La duración se calcula sola a partir del largo de cada texto (ver chatPlan en GeaChatQa.tsx).
 */
export type QA = { q: string; a: string };
export type Capsula = { id: string; qa: QA[]; cierre: string[] };

export const CAPSULAS: Record<string, Capsula> = {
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
};

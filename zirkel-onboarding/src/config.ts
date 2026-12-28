/**
 * Número de WhatsApp que recibe los resúmenes.
 *
 * Formato internacional, solo dígitos: código de país + área + número.
 * Argentina: 549 + área sin 0 + número sin 15. Ejemplo: '5491122334455'.
 *
 * Mientras esté vacío, WhatsApp le pide al cliente que elija a quién enviarle el mensaje.
 */
export const CONSULTANT_WHATSAPP = '';

export const BRAND = {
  name: 'ZIRKEL',
  slogan: 'Sistemas a medida para ordenar tu negocio',
} as const;

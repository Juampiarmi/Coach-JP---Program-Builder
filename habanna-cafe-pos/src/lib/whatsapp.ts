import { money } from './format';
import { orderTotal, type Order } from './store';

/** Enlace que abre WhatsApp con el resumen del pedido; el contacto se elige ahí. No incluye la nota interna. */
export function whatsappLink(order: Order): string {
  const price = (value: number) => money(value).replace(/\u00a0/g, ' ');
  const text = [
    '*La Habana Café*',
    `Pedido #${order.number} para ${order.ref}`,
    '',
    ...order.items.map((i) => `${i.qty} x ${i.name}: ${price(i.price * i.qty)}`),
    '',
    `*Total: ${price(orderTotal(order))}*`,
    order.paidAt === null ? 'Pendiente de pago' : 'Pagado ✓',
  ].join('\n');
  return `https://wa.me/?text=${encodeURIComponent(text)}`;
}

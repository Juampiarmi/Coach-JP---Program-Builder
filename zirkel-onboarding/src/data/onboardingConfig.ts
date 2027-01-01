/**
 * Preguntas y rubros del onboarding. La UI, el resumen, el JSON y el Blueprint salen de acá.
 *
 * - Agregar una pregunta: sumá un campo al paso (o al rubro) que corresponda, con un `id` único.
 * - Agregar un rubro: sumá una entrada a RUBROS con sus `fields`. EXTRAS_FIELD se agrega solo al final.
 * - Opciones: `exclusive` desmarca al resto ("Nada de esto"); `hideFor` la oculta en esos rubros;
 *   `labelFor` le cambia el nombre en un rubro sin cambiar qué significa para el Blueprint.
 * - Preguntas: `showIf` las muestra solo si se eligió cierta opción de otra pregunta del mismo paso.
 * - Para que una respuesta active módulos o tablas del Blueprint: src/data/blueprintRules.ts
 */
import { BedDouble, CalendarCheck, Factory, Shapes, ShoppingBag, UtensilsCrossed, type LucideIcon } from 'lucide-react';

export type AnswerValue = string | string[] | boolean;
export type Answers = Record<string, AnswerValue>;

export interface Option {
  id: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
  /** En preguntas múltiples: al elegirla se desmarcan las demás, y viceversa. */
  exclusive?: boolean;
  /** Rubros en los que esta opción no se ofrece. */
  hideFor?: string[];
  /** Nombre distinto según el rubro, por id de rubro. */
  labelFor?: Record<string, string>;
}

interface FieldBase {
  /** Clave única en todo el formulario: así se guarda y se exporta. */
  id: string;
  label: string;
  /** Etiqueta corta para el resumen y el Blueprint (por defecto, `label`). */
  summaryLabel?: string;
  hint?: string;
  required?: boolean;
  showIf?: { fieldId: string; optionId: string };
  /** Ocupa media fila en escritorio. */
  half?: boolean;
}

export interface TextField extends FieldBase {
  type: 'text' | 'tel' | 'textarea';
  placeholder?: string;
  autoComplete?: string;
  maxLength?: number;
}

export interface ChoiceField extends FieldBase {
  /** `cards`: opción única con ícono y descripción. */
  type: 'single' | 'multi' | 'cards';
  options: Option[];
  /** Columnas en escritorio. Por defecto, 3 si las opciones son 3 o 6, y si no 2. */
  columns?: 2 | 3 | 4;
  /** Etiquetas cortas: dos columnas también en el celular. Usar con una cantidad par de opciones. */
  compact?: boolean;
}

export interface BooleanField extends FieldBase {
  /** `boolean`: Sí / No explícito. `checkbox`: casilla suelta; sin marcar equivale a No. */
  type: 'boolean' | 'checkbox';
}

export type Field = TextField | ChoiceField | BooleanField;

export interface Rubro extends Option {
  description: string;
  icon: LucideIcon;
  fields: Field[];
}

export interface Step {
  id: string;
  /** Nombre corto para la barra de progreso y los títulos del resumen. */
  name: string;
  title: string;
  description: string;
  /** 'rubro' = usa las preguntas del rubro elegido más EXTRAS_FIELD. */
  fields: Field[] | 'rubro';
}

const NONE: Option = { id: 'ninguna', label: 'Nada de esto', exclusive: true };

export const RUBROS: Rubro[] = [
  {
    id: 'gastronomia',
    label: 'Gastronomía',
    description: 'Restaurantes, bares, cafeterías, dark kitchens',
    icon: UtensilsCrossed,
    fields: [
      {
        id: 'gastronomia_modalidad',
        type: 'multi',
        label: '¿Cómo atienden a sus clientes?',
        summaryLabel: 'Modalidad de atención',
        required: true,
        options: [
          { id: 'mesas', label: 'Mesas con mozo' },
          { id: 'barra', label: 'Pedido en barra/mostrador' },
          { id: 'delivery', label: 'Delivery/Take-away' },
        ],
      },
      {
        id: 'gastronomia_mesas',
        type: 'text',
        label: '¿Cuántas mesas y sectores tienen, aproximadamente?',
        summaryLabel: 'Mesas y sectores',
        placeholder: 'Ej: 18 mesas en salón, 6 en vereda y barra',
        showIf: { fieldId: 'gastronomia_modalidad', optionId: 'mesas' },
        maxLength: 150,
      },
      {
        id: 'gastronomia_comandas',
        type: 'single',
        label: '¿Cómo quieren gestionar las comandas?',
        summaryLabel: 'Gestión de comandas',
        required: true,
        options: [
          { id: 'papel', label: 'Papel' },
          { id: 'verbal', label: 'Verbal' },
          { id: 'kds', label: 'Pantalla en cocina o barra' },
        ],
      },
      {
        id: 'gastronomia_promos',
        type: 'checkbox',
        label: '¿Manejan Happy Hour / 2x1 / combos?',
        summaryLabel: 'Happy Hour / 2x1 / combos',
      },
      {
        id: 'gastronomia_stock',
        type: 'single',
        label: '¿Qué nivel de control de stock necesitan?',
        summaryLabel: 'Control de stock',
        required: true,
        options: [
          { id: 'solo_ventas', label: 'Solo registrar ventas' },
          { id: 'unidad', label: 'Contar unidades', description: 'Botellas, latas, porciones' },
          { id: 'receta', label: 'Unidades e ingredientes por receta', description: 'Cada plato o trago descuenta lo que lleva' },
        ],
      },
    ],
  },
  {
    id: 'comercio',
    label: 'Comercio',
    description: 'Retail, distribuidoras, mayoristas, e‑commerce, showrooms',
    icon: ShoppingBag,
    fields: [
      {
        id: 'comercio_listas_precios',
        type: 'multi',
        label: '¿Qué listas de precios manejan?',
        summaryLabel: 'Listas de precios',
        required: true,
        options: [
          { id: 'minorista', label: 'Minorista' },
          { id: 'mayorista', label: 'Mayorista' },
          { id: 'por_canal', label: 'Por canal (web/local)' },
        ],
      },
      {
        id: 'comercio_funciones',
        type: 'multi',
        label: '¿Qué de esto necesitan manejar?',
        summaryLabel: 'Necesidades del comercio',
        required: true,
        options: [
          { id: 'variantes', label: 'Talles, colores o medidas' },
          { id: 'codigo_barras', label: 'Lector de código de barras' },
          { id: 'stock_minimo', label: 'Alertas de stock mínimo' },
          { id: 'lotes', label: 'Control de vencimientos o lotes' },
          { id: 'devoluciones', label: 'Cambios y devoluciones' },
          NONE,
        ],
      },
    ],
  },
  {
    id: 'servicios',
    label: 'Servicios y Profesionales',
    description: 'Clínicas, estudios jurídicos/contables, consultoras, arquitectura, centros deportivos',
    icon: CalendarCheck,
    fields: [
      {
        id: 'servicios_funciones',
        type: 'multi',
        label: '¿Qué de esto necesitan manejar?',
        summaryLabel: 'Necesidades del servicio',
        required: true,
        columns: 2,
        options: [
          { id: 'agenda', label: 'Gestión de turnos / agenda' },
          { id: 'senas', label: 'Cobro de señas' },
          { id: 'cuotas', label: 'Cuotas o membresías', description: 'Pagos que se repiten' },
          { id: 'ordenes', label: 'Presupuestos y órdenes de trabajo', description: 'Diagnóstico, aprobación y aviso de entrega' },
          { id: 'ficha', label: 'Ficha o historial del cliente', description: 'Rutinas, preferencias, trabajos anteriores' },
          { id: 'ficha_salud', label: 'Historia clínica o datos de salud' },
          NONE,
        ],
      },
    ],
  },
  {
    id: 'produccion',
    label: 'Producción y Logística',
    description: 'Fábricas, talleres especializados, depósitos, flotas y distribución',
    icon: Factory,
    fields: [
      {
        id: 'produccion_actividad',
        type: 'multi',
        label: '¿Qué hacen?',
        summaryLabel: 'Actividad',
        required: true,
        options: [
          { id: 'fabricacion', label: 'Fabricación propia', description: 'En serie o por lotes' },
          { id: 'taller', label: 'Trabajos a pedido', description: 'Taller, reparación, armado a medida' },
          { id: 'deposito', label: 'Depósito y almacenamiento', description: 'Mercadería propia o de terceros' },
          { id: 'distribucion', label: 'Distribución y reparto', description: 'Con flota propia o contratada' },
        ],
      },
      {
        id: 'produccion_funciones',
        type: 'multi',
        label: '¿Qué de esto necesitan manejar?',
        summaryLabel: 'Necesidades de producción y logística',
        required: true,
        options: [
          { id: 'orden_produccion', label: 'Órdenes de producción', description: 'Qué se fabrica, cuánto y en qué etapa está' },
          { id: 'materias_primas', label: 'Materias primas y costo de producción' },
          { id: 'ordenes', label: 'Presupuestos y órdenes de trabajo', description: 'Diagnóstico, aprobación y aviso de entrega' },
          { id: 'stock_minimo', label: 'Alertas de stock mínimo' },
          { id: 'hojas_ruta', label: 'Hojas de ruta y entregas', description: 'Recorridos, paradas y comprobante de entrega' },
          { id: 'flota', label: 'Mantenimiento de flota', description: 'Services, seguros y vencimientos' },
          { id: 'lotes', label: 'Control de vencimientos o lotes' },
          { id: 'listas', label: 'Precios por cliente o volumen' },
          NONE,
        ],
      },
    ],
  },
  {
    id: 'hoteleria',
    label: 'Hotelería y alquileres',
    description: 'Hoteles, alquiler temporario, alquiler de vehículos y equipos',
    icon: BedDouble,
    fields: [
      {
        id: 'hoteleria_que',
        type: 'multi',
        label: '¿Qué alquilan?',
        summaryLabel: 'Qué alquilan',
        required: true,
        options: [
          { id: 'alojamiento', label: 'Habitaciones o propiedades' },
          { id: 'vehiculos', label: 'Vehículos' },
          { id: 'otros', label: 'Otra cosa', description: 'Equipos, salones, canchas' },
        ],
      },
      {
        id: 'hoteleria_unidad',
        type: 'multi',
        label: '¿Por cuánto tiempo alquilan?',
        summaryLabel: 'Unidad de alquiler',
        required: true,
        options: [
          { id: 'noche', label: 'Por noche' },
          { id: 'hora', label: 'Por hora o por turno' },
          { id: 'dia_semana', label: 'Por día o por semana' },
        ],
      },
      {
        id: 'hoteleria_funciones',
        type: 'multi',
        label: '¿Qué de esto necesitan manejar?',
        summaryLabel: 'Necesidades del alquiler',
        required: true,
        options: [
          { id: 'limpieza', label: 'Estado de limpieza y mantenimiento' },
          { id: 'tarifas_dinamicas', label: 'Precios según fecha', description: 'Fin de semana, temporada alta' },
          { id: 'senas', label: 'Cobro de señas para reservar' },
          { id: 'garantia', label: 'Depósito de garantía' },
          NONE,
        ],
      },
    ],
  },
  {
    id: 'otro',
    label: 'Otro rubro',
    description: 'Contanos cómo trabajan y lo adaptamos',
    icon: Shapes,
    fields: [
      {
        id: 'otro_operacion',
        type: 'textarea',
        label: 'Contanos brevemente cómo funciona tu operación diaria',
        summaryLabel: 'Operación diaria',
        placeholder: 'Ej: somos una imprenta. Entra un pedido por WhatsApp, pasamos presupuesto, producimos y entregamos…',
        required: true,
        maxLength: 1000,
      },
    ],
  },
];

/** Negocios que combinan rubros: se pregunta al final del paso del rubro y reutiliza módulos de los demás. */
export const EXTRAS_FIELD: ChoiceField = {
  id: 'extras',
  type: 'multi',
  label: 'Además de lo anterior, ¿hacen algo de esto?',
  summaryLabel: 'También hacen',
  required: true,
  options: [
    { id: 'productos', label: 'Venta de productos con stock', hideFor: ['comercio', 'produccion'] },
    { id: 'turnos', label: 'Gestión de turnos / agenda', hideFor: ['servicios'] },
    { id: 'cuotas', label: 'Cobro de cuotas o membresías', hideFor: ['servicios'] },
    { id: 'mesas', label: 'Comandas / pedidos gastronómicos', hideFor: ['gastronomia'] },
    NONE,
  ],
};

export const RUBRO_FIELD_ID = 'rubro';

export const STEPS: Step[] = [
  {
    id: 'negocio',
    name: 'Tu negocio',
    title: 'Contanos sobre tu negocio',
    description: 'Con estos datos y tu rubro, las próximas preguntas se adaptan a cómo trabajás.',
    fields: [
      { id: 'negocio_nombre', type: 'text', label: 'Nombre del negocio o marca', summaryLabel: 'Negocio', required: true, half: true, autoComplete: 'organization', maxLength: 100 },
      { id: 'responsable', type: 'text', label: 'Nombre del responsable o dueño', summaryLabel: 'Responsable', required: true, half: true, autoComplete: 'name', maxLength: 100 },
      { id: 'whatsapp', type: 'tel', label: 'WhatsApp o teléfono de contacto', summaryLabel: 'WhatsApp / Teléfono', required: true, half: true, autoComplete: 'tel', placeholder: 'Ej: +54 9 381 555 1234', maxLength: 30 },
      { id: 'ubicacion', type: 'text', label: 'Ciudad y país', summaryLabel: 'Ciudad / País', required: true, half: true, placeholder: 'Ej: Tucumán, Argentina', maxLength: 100 },
      { id: RUBRO_FIELD_ID, type: 'cards', label: '¿Cuál es tu rubro?', summaryLabel: 'Rubro', required: true, options: RUBROS },
    ],
  },
  {
    id: 'general',
    name: 'Operación',
    title: 'Cómo se organiza el equipo',
    description: 'Quiénes van a usar el sistema, desde dónde y qué necesitan controlar.',
    fields: [
      {
        id: 'equipo',
        type: 'single',
        label: '¿Cuántas personas van a usar el sistema?',
        summaryLabel: 'Tamaño del equipo',
        required: true,
        columns: 4,
        compact: true,
        options: [
          { id: '1-3', label: '1-3' },
          { id: '4-10', label: '4-10' },
          { id: '11-25', label: '11-25' },
          { id: '+25', label: '+25' },
        ],
      },
      {
        id: 'roles',
        type: 'multi',
        label: '¿Qué roles necesitan?',
        summaryLabel: 'Roles',
        required: true,
        compact: true,
        options: [
          { id: 'admin', label: 'Dueño/Admin' },
          { id: 'encargado', label: 'Encargado' },
          { id: 'cajero', label: 'Cajero/Administración', labelFor: { gastronomia: 'Cajero' } },
          { id: 'vendedor', label: 'Vendedor/Asesor', labelFor: { gastronomia: 'Mozo' } },
          { id: 'operativo', label: 'Operativo/Depósito', labelFor: { gastronomia: 'Cocina/Barra' } },
          { id: 'contador', label: 'Contador' },
        ],
      },
      {
        id: 'dispositivos',
        type: 'multi',
        label: '¿Desde qué dispositivos lo van a usar?',
        summaryLabel: 'Dispositivos',
        required: true,
        options: [
          { id: 'pc', label: 'PC/Notebook en caja', description: 'Puesto fijo de trabajo' },
          { id: 'tablet', label: 'Tablet fija', description: 'Mostrador o depósito' },
          { id: 'celulares', label: 'Celulares del staff', description: 'Incluye el tuyo' },
        ],
      },
      {
        id: 'medios_pago',
        type: 'multi',
        label: '¿Qué medios de pago manejan?',
        summaryLabel: 'Medios de pago',
        required: true,
        compact: true,
        options: [
          { id: 'efectivo', label: 'Efectivo' },
          { id: 'transferencia', label: 'Transferencia' },
          { id: 'qr', label: 'QR/Billetera virtual' },
          { id: 'debito', label: 'Débito' },
          { id: 'credito', label: 'Crédito' },
          { id: 'cuenta_corriente', label: 'Cuenta corriente' },
        ],
      },
      {
        id: 'finanzas',
        type: 'multi',
        label: '¿Qué necesitan en caja y finanzas?',
        summaryLabel: 'Caja y finanzas',
        hint: 'Si todavía no lo tenés claro, podés dejarlo sin marcar.',
        options: [
          { id: 'caja_turnos', label: 'Apertura y cierre de caja' },
          { id: 'gastos', label: 'Registro de gastos diarios/proveedores' },
          { id: 'adelantos', label: 'Control de adelantos a empleados' },
          { id: 'ganancia_neta', label: 'Reportes de ganancia neta' },
          { id: 'precios_masivos', label: 'Actualización masiva de precios (%)' },
        ],
      },
      {
        id: 'alcance',
        type: 'multi',
        label: '¿Algo de esto aplica a tu negocio?',
        summaryLabel: 'Alcance',
        required: true,
        options: [
          { id: 'sucursales', label: 'Más de un local o sucursal' },
          { id: 'factura', label: 'Emitir factura electrónica', description: 'En Argentina, ARCA (ex AFIP)' },
          { id: 'migracion', label: 'Pasar datos de otro sistema o Excel' },
          { id: 'venta_online', label: 'Ventas o reservas por internet' },
          NONE,
        ],
      },
    ],
  },
  {
    id: 'especifico',
    name: 'Tu rubro',
    title: 'Lo propio de tu rubro',
    description: 'Estas preguntas definen los módulos específicos de tu sistema.',
    fields: 'rubro',
  },
  {
    id: 'prioridades',
    name: 'Prioridades',
    title: 'Qué hay que resolver primero',
    description: 'Lo que cuentes acá define por dónde empieza el desarrollo.',
    fields: [
      {
        id: 'dolor',
        type: 'textarea',
        label: '¿Cuál es el mayor problema o pérdida de tiempo hoy?',
        summaryLabel: 'Dolor principal',
        placeholder: 'Ej: cerrar la caja nos lleva una hora por día y casi nunca coincide',
        required: true,
        maxLength: 1000,
      },
      {
        id: 'urgencia',
        type: 'single',
        label: '¿Para cuándo lo necesitás?',
        summaryLabel: 'Urgencia',
        required: true,
        options: [
          { id: 'explorando', label: 'Explorando ideas' },
          { id: '1-2_meses', label: 'Lo necesito en 1-2 meses' },
          { id: 'urgente', label: 'Lo antes posible (próximas semanas)' },
        ],
      },
      {
        id: 'comentarios',
        type: 'textarea',
        label: 'Comentarios o integraciones que te gustaría tener',
        summaryLabel: 'Comentarios e integraciones',
        placeholder: 'Ej: WhatsApp, impresora térmica, Excel…',
        maxLength: 1000,
      },
    ],
  },
];

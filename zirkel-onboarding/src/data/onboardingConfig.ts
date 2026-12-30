/**
 * Preguntas y rubros del onboarding. La UI, el resumen, el JSON y el Blueprint salen de acá.
 *
 * - Agregar una pregunta: sumá un campo al paso (o al rubro) que corresponda, con un `id` único.
 * - Agregar un rubro: sumá una entrada a RUBROS con sus `fields`.
 * - Para que una respuesta active módulos o tablas del Blueprint: src/data/blueprintRules.ts
 */
import { BedDouble, CalendarCheck, Shapes, ShoppingBag, UtensilsCrossed, type LucideIcon } from 'lucide-react';

export type AnswerValue = string | string[] | boolean;
export type Answers = Record<string, AnswerValue>;

export interface Option {
  id: string;
  label: string;
  description?: string;
  icon?: LucideIcon;
}

interface FieldBase {
  /** Clave única en todo el formulario: así se guarda y se exporta. */
  id: string;
  label: string;
  /** Etiqueta corta para el resumen y el Blueprint (por defecto, `label`). */
  summaryLabel?: string;
  hint?: string;
  required?: boolean;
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
  /** 'rubro' = usa las preguntas del rubro elegido. */
  fields: Field[] | 'rubro';
}

export const RUBROS: Rubro[] = [
  {
    id: 'gastronomia',
    label: 'Gastronomía',
    description: 'Bar, restaurante, cafetería, dark kitchen',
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
          { id: 'kds', label: 'Pantalla de cocina/barra (KDS)' },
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
          { id: 'receta', label: 'Stock exacto por unidad/receta (escandallo)' },
          { id: 'solo_ventas', label: 'Solo registrar ventas' },
        ],
      },
    ],
  },
  {
    id: 'comercio',
    label: 'Comercio',
    description: 'Retail, tienda de ropa, almacén, e-commerce',
    icon: ShoppingBag,
    fields: [
      {
        id: 'comercio_variantes',
        type: 'boolean',
        label: '¿Manejan variantes de producto (talle, color, medida)?',
        summaryLabel: 'Variantes de producto',
        required: true,
      },
      {
        id: 'comercio_codigo_barras',
        type: 'boolean',
        label: '¿Usan o quieren usar lector de código de barras?',
        summaryLabel: 'Lector de código de barras',
        required: true,
      },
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
        id: 'comercio_stock_minimo',
        type: 'boolean',
        label: '¿Necesitan alertas automáticas de stock mínimo?',
        summaryLabel: 'Alertas de stock mínimo',
        required: true,
      },
    ],
  },
  {
    id: 'servicios',
    label: 'Servicios',
    description: 'Gimnasio, consultorio, estética, taller, estudio',
    icon: CalendarCheck,
    fields: [
      {
        id: 'servicios_agenda',
        type: 'boolean',
        label: '¿Trabajan con agenda/turnos?',
        summaryLabel: 'Agenda/turnos',
        required: true,
      },
      {
        id: 'servicios_recurrentes',
        type: 'boolean',
        label: '¿Manejan cobro de señas o cuotas/membresías recurrentes?',
        summaryLabel: 'Señas, cuotas o membresías',
        required: true,
      },
      {
        id: 'servicios_ficha',
        type: 'boolean',
        label: '¿Necesitan historial o ficha técnica por cliente?',
        summaryLabel: 'Historial o ficha por cliente',
        hint: 'Por ejemplo: evolución, vehículo o historia clínica.',
        required: true,
      },
    ],
  },
  {
    id: 'hoteleria',
    label: 'Hotelería y alquileres',
    description: 'Hotel, alquiler temporario, flota de vehículos',
    icon: BedDouble,
    fields: [
      {
        id: 'hoteleria_unidad',
        type: 'multi',
        label: '¿Por qué unidad de tiempo alquilan?',
        summaryLabel: 'Unidad de alquiler',
        required: true,
        options: [
          { id: 'noche', label: 'Por noche' },
          { id: 'hora', label: 'Por hora/turno' },
          { id: 'dia_semana', label: 'Por día/semana (vehículos)' },
        ],
      },
      {
        id: 'hoteleria_limpieza',
        type: 'boolean',
        label: '¿Necesitan panel de estado de limpieza / mantenimiento por unidad?',
        summaryLabel: 'Panel de limpieza / mantenimiento',
        required: true,
      },
      {
        id: 'hoteleria_tarifas_dinamicas',
        type: 'boolean',
        label: '¿Manejan tarifas dinámicas (fin de semana, temporada alta)?',
        summaryLabel: 'Tarifas dinámicas',
        required: true,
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

export const RUBRO_FIELD_ID = 'rubro';

export const STEPS: Step[] = [
  {
    id: 'negocio',
    name: 'Tu negocio',
    title: 'Contanos sobre tu negocio',
    description: 'Con estos datos y tu rubro, las próximas preguntas se adaptan a cómo trabajás.',
    fields: [
      { id: 'negocio_nombre', type: 'text', label: 'Nombre del negocio o marca', summaryLabel: 'Negocio', required: true, autoComplete: 'organization', maxLength: 100 },
      { id: 'responsable', type: 'text', label: 'Nombre del responsable o dueño', summaryLabel: 'Responsable', required: true, autoComplete: 'name', maxLength: 100 },
      { id: 'whatsapp', type: 'tel', label: 'WhatsApp o teléfono de contacto', summaryLabel: 'WhatsApp / Teléfono', required: true, autoComplete: 'tel', placeholder: 'Ej: +54 9 11 2233 4455', maxLength: 30 },
      { id: 'ubicacion', type: 'text', label: 'Ciudad y país', summaryLabel: 'Ciudad / País', required: true, placeholder: 'Ej: Córdoba, Argentina', maxLength: 100 },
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
        options: [
          { id: 'admin', label: 'Dueño/Admin' },
          { id: 'encargado', label: 'Encargado' },
          { id: 'cajero', label: 'Cajero' },
          { id: 'vendedor', label: 'Vendedor/Mozo' },
          { id: 'operativo', label: 'Operativo/Cocina/Taller' },
          { id: 'contador', label: 'Contador/Auditor' },
        ],
      },
      {
        id: 'dispositivos',
        type: 'multi',
        label: '¿Desde qué dispositivos lo van a usar?',
        summaryLabel: 'Dispositivos',
        required: true,
        options: [
          { id: 'pc', label: 'PC/Notebook en caja' },
          { id: 'tablet', label: 'Tablet fija' },
          { id: 'celulares', label: 'Celulares del staff' },
        ],
      },
      {
        id: 'medios_pago',
        type: 'multi',
        label: '¿Qué medios de pago manejan?',
        summaryLabel: 'Medios de pago',
        required: true,
        options: [
          { id: 'efectivo', label: 'Efectivo' },
          { id: 'transferencia', label: 'Transferencia/QR' },
          { id: 'debito', label: 'Débito' },
          { id: 'credito', label: 'Crédito' },
          { id: 'cuenta_corriente', label: 'Cuenta corriente / Fiado' },
        ],
      },
      {
        id: 'finanzas',
        type: 'multi',
        label: '¿Qué necesitan en caja y finanzas?',
        summaryLabel: 'Caja y finanzas',
        hint: 'Si todavía no lo tenés claro, podés dejarlo sin marcar.',
        options: [
          { id: 'caja_turnos', label: 'Apertura y cierre de caja por turno' },
          { id: 'gastos', label: 'Registro de gastos diarios/proveedores' },
          { id: 'adelantos', label: 'Control de adelantos a empleados' },
          { id: 'ganancia_neta', label: 'Reportes de ganancia neta' },
          { id: 'precios_masivos', label: 'Actualización masiva de precios (%)' },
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
          { id: 'urgente', label: 'Urgente (esta semana)' },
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

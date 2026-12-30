/**
 * Qué módulos y tablas de Supabase recomienda el Blueprint según las respuestas.
 *
 * En `columns`, "-> tabla" marca una clave foránea. Si esa tabla no quedó recomendada,
 * la columna se omite: el esquema resultante nunca apunta a tablas inexistentes.
 */
export interface TableDef {
  purpose: string;
  columns: string[];
  kind?: 'vista';
}

const ID = 'id uuid pk';
const CREATED = 'created_at timestamptz';

export const TABLES = {
  perfiles: { purpose: 'Usuarios del sistema y su rol (id = auth.users.id)', columns: [ID, 'nombre text', 'rol text', 'activo boolean', CREATED] },
  auditoria: { purpose: 'Registro de cambios sensibles, solo lectura', columns: [ID, 'usuario_id uuid -> perfiles', 'tabla text', 'registro_id uuid', 'accion text', 'datos jsonb', CREATED] },
  clientes: { purpose: 'Clientes y datos de contacto', columns: [ID, 'nombre text', 'telefono text', 'email text', 'documento text', 'notas text', CREATED] },
  categorias: { purpose: 'Agrupación del catálogo', columns: [ID, 'nombre text', 'orden int'] },
  productos: { purpose: 'Catálogo de productos y servicios', columns: [ID, 'categoria_id uuid -> categorias', 'nombre text', 'precio numeric(12,2)', 'costo numeric(12,2)', 'activo boolean', CREATED] },
  producto_variantes: { purpose: 'Combinaciones de talle, color y medida', columns: [ID, 'producto_id uuid -> productos', 'talle text', 'color text', 'medida text', 'sku text unique'] },
  codigos_barras: { purpose: 'Códigos asociados a cada producto', columns: ['codigo text pk', 'producto_id uuid -> productos', 'variante_id uuid -> producto_variantes'] },
  listas_precios: { purpose: 'Listas por tipo de cliente o canal', columns: [ID, 'nombre text', 'canal text', 'activa boolean'] },
  precios: { purpose: 'Precio de cada producto en cada lista', columns: [ID, 'lista_id uuid -> listas_precios', 'producto_id uuid -> productos', 'variante_id uuid -> producto_variantes', 'precio numeric(12,2)'] },
  stock: { purpose: 'Existencias actuales', columns: [ID, 'producto_id uuid -> productos', 'variante_id uuid -> producto_variantes', 'cantidad numeric', 'stock_minimo numeric'] },
  insumos: { purpose: 'Materia prima con costo y existencias', columns: [ID, 'nombre text', 'unidad text', 'costo_unitario numeric(12,2)', 'stock_actual numeric', 'stock_minimo numeric'] },
  recetas: { purpose: 'Escandallo: insumos que consume cada producto', columns: [ID, 'producto_id uuid -> productos', 'insumo_id uuid -> insumos', 'cantidad numeric'] },
  stock_movimientos: { purpose: 'Entradas, salidas, mermas y ajustes', columns: [ID, 'producto_id uuid -> productos', 'variante_id uuid -> producto_variantes', 'insumo_id uuid -> insumos', 'tipo text', 'cantidad numeric', 'motivo text', 'usuario_id uuid -> perfiles', CREATED] },
  alertas_stock: { purpose: 'Avisos generados al bajar del mínimo', columns: [ID, 'stock_id uuid -> stock', 'estado text', CREATED] },
  promociones: { purpose: 'Happy Hour, 2x1 y combos con vigencia', columns: [ID, 'nombre text', 'tipo text', 'valor numeric', 'dias int[]', 'hora_desde time', 'hora_hasta time', 'activa boolean'] },
  promocion_items: { purpose: 'Productos alcanzados por cada promo', columns: [ID, 'promocion_id uuid -> promociones', 'producto_id uuid -> productos', 'cantidad numeric'] },
  sectores: { purpose: 'Salón, vereda, barra, etc.', columns: [ID, 'nombre text', 'orden int'] },
  mesas: { purpose: 'Mesas y su estado en vivo', columns: [ID, 'sector_id uuid -> sectores', 'numero int', 'capacidad int', 'estado text'] },
  pedidos: { purpose: 'Pedidos de mesa, barra o delivery', columns: [ID, 'mesa_id uuid -> mesas', 'cliente_id uuid -> clientes', 'usuario_id uuid -> perfiles', 'modalidad text', 'estado text', CREATED] },
  estaciones: { purpose: 'Pantallas de preparación (cocina, barra)', columns: [ID, 'nombre text', 'activa boolean'] },
  pedido_items: { purpose: 'Ítems de la comanda y su preparación', columns: [ID, 'pedido_id uuid -> pedidos', 'producto_id uuid -> productos', 'estacion_id uuid -> estaciones', 'cantidad numeric', 'notas text', 'estado text', CREATED] },
  entregas: { purpose: 'Dirección, repartidor y estado del envío', columns: [ID, 'pedido_id uuid -> pedidos', 'direccion text', 'repartidor_id uuid -> perfiles', 'costo_envio numeric(12,2)', 'estado text'] },
  horarios_atencion: { purpose: 'Disponibilidad semanal por profesional', columns: [ID, 'profesional_id uuid -> perfiles', 'dia_semana int', 'desde time', 'hasta time'] },
  turnos: { purpose: 'Agenda de turnos', columns: [ID, 'cliente_id uuid -> clientes', 'profesional_id uuid -> perfiles', 'servicio_id uuid -> productos', 'inicio timestamptz', 'fin timestamptz', 'estado text'] },
  planes: { purpose: 'Planes o membresías que se ofrecen', columns: [ID, 'nombre text', 'precio numeric(12,2)', 'periodicidad text', 'activo boolean'] },
  suscripciones: { purpose: 'Plan contratado por cada cliente', columns: [ID, 'cliente_id uuid -> clientes', 'plan_id uuid -> planes', 'inicio date', 'fin date', 'estado text'] },
  fichas: { purpose: 'Ficha técnica por cliente', columns: [ID, 'cliente_id uuid -> clientes', 'tipo text', 'datos jsonb', CREATED] },
  ficha_entradas: { purpose: 'Historial cronológico con adjuntos en Storage', columns: [ID, 'ficha_id uuid -> fichas', 'usuario_id uuid -> perfiles', 'detalle text', 'adjuntos text[]', CREATED] },
  unidades: { purpose: 'Habitaciones, propiedades o vehículos', columns: [ID, 'nombre text', 'tipo text', 'capacidad int', 'estado text', 'activa boolean'] },
  tarifas: { purpose: 'Precio base por unidad y modalidad de alquiler', columns: [ID, 'unidad_id uuid -> unidades', 'modalidad text', 'precio numeric(12,2)'] },
  reglas_tarifa: { purpose: 'Ajustes por fin de semana o temporada', columns: [ID, 'tarifa_id uuid -> tarifas', 'nombre text', 'desde date', 'hasta date', 'dias int[]', 'ajuste_pct numeric', 'prioridad int'] },
  reservas: { purpose: 'Reservas con ingreso y egreso', columns: [ID, 'unidad_id uuid -> unidades', 'cliente_id uuid -> clientes', 'inicio timestamptz', 'fin timestamptz', 'total numeric(12,2)', 'estado text', CREATED] },
  tareas_unidad: { purpose: 'Limpieza y mantenimiento por unidad', columns: [ID, 'unidad_id uuid -> unidades', 'tipo text', 'estado text', 'asignado_a uuid -> perfiles', 'notas text', CREATED] },
  operaciones: { purpose: 'Trabajos o pedidos en curso, por estado', columns: [ID, 'cliente_id uuid -> clientes', 'responsable_id uuid -> perfiles', 'titulo text', 'detalle text', 'estado text', 'vence_el date', CREATED] },
  caja_turnos: { purpose: 'Apertura, cierre y arqueo por turno', columns: [ID, 'usuario_id uuid -> perfiles', 'apertura timestamptz', 'cierre timestamptz', 'monto_inicial numeric(12,2)', 'monto_declarado numeric(12,2)', 'diferencia numeric(12,2)'] },
  caja_movimientos: { purpose: 'Ingresos y retiros manuales de caja', columns: [ID, 'caja_turno_id uuid -> caja_turnos', 'tipo text', 'monto numeric(12,2)', 'motivo text', CREATED] },
  ventas: { purpose: 'Cabecera de cada venta o cobro', columns: [ID, 'cliente_id uuid -> clientes', 'usuario_id uuid -> perfiles', 'caja_turno_id uuid -> caja_turnos', 'pedido_id uuid -> pedidos', 'turno_id uuid -> turnos', 'reserva_id uuid -> reservas', 'operacion_id uuid -> operaciones', 'total numeric(12,2)', 'estado text', CREATED] },
  venta_items: { purpose: 'Detalle, con precio y costo congelados al vender', columns: [ID, 'venta_id uuid -> ventas', 'producto_id uuid -> productos', 'variante_id uuid -> producto_variantes', 'descripcion text', 'cantidad numeric', 'precio_unitario numeric(12,2)', 'costo_unitario numeric(12,2)'] },
  pagos: { purpose: 'Uno o más medios de pago por venta', columns: [ID, 'venta_id uuid -> ventas', 'medio text', 'monto numeric(12,2)', 'referencia text', CREATED] },
  cuotas: { purpose: 'Señas y cuotas con vencimiento', columns: [ID, 'cliente_id uuid -> clientes', 'suscripcion_id uuid -> suscripciones', 'turno_id uuid -> turnos', 'venta_id uuid -> ventas', 'tipo text', 'monto numeric(12,2)', 'vence_el date', 'estado text'] },
  cuenta_corriente_movimientos: { purpose: 'Debe y haber de cada cliente', columns: [ID, 'cliente_id uuid -> clientes', 'venta_id uuid -> ventas', 'tipo text', 'monto numeric(12,2)', CREATED] },
  proveedores: { purpose: 'Proveedores y contacto', columns: [ID, 'nombre text', 'telefono text', 'cuit text'] },
  gastos: { purpose: 'Gastos diarios y pagos a proveedores', columns: [ID, 'proveedor_id uuid -> proveedores', 'usuario_id uuid -> perfiles', 'caja_turno_id uuid -> caja_turnos', 'categoria text', 'monto numeric(12,2)', 'fecha date', 'comprobante_url text'] },
  empleados: { purpose: 'Personal, tenga o no usuario en el sistema', columns: [ID, 'perfil_id uuid -> perfiles', 'nombre text', 'puesto text', 'activo boolean'] },
  adelantos: { purpose: 'Adelantos pendientes de descontar', columns: [ID, 'empleado_id uuid -> empleados', 'monto numeric(12,2)', 'fecha date', 'descontado boolean'] },
  ajustes_precios: { purpose: 'Historial de aumentos masivos, para poder revertirlos', columns: [ID, 'usuario_id uuid -> perfiles', 'alcance jsonb', 'porcentaje numeric', 'precios_anteriores jsonb', CREATED] },
  v_ganancia_neta: { kind: 'vista', purpose: 'Ventas menos costos y gastos, por día', columns: ['fecha date', 'ventas numeric', 'costos numeric', 'gastos numeric', 'ganancia_neta numeric'] },
} satisfies Record<string, TableDef>;

export type TableName = keyof typeof TABLES;

/** Lectura de respuestas ya filtradas al rubro activo. */
export interface AnswerReader {
  /** Opción elegida (única o múltiple). */
  has: (fieldId: string, optionId: string) => boolean;
  /** Sí / casilla marcada. */
  yes: (fieldId: string) => boolean;
}

export interface ModuleRule {
  id: string;
  name: string;
  detail: string;
  /** Sin `when`, el módulo va siempre. */
  when?: (a: AnswerReader) => boolean;
  tables: TableName[];
}

export const MODULES: ModuleRule[] = [
  { id: 'usuarios', name: 'Usuarios, roles y permisos', detail: 'Ingreso con Supabase Auth y permisos por rol con RLS.', tables: ['perfiles'] },
  { id: 'auditoria', name: 'Auditoría', detail: 'Acceso de solo lectura para contador/auditor y registro de cambios sensibles.', when: (a) => a.has('roles', 'contador'), tables: ['auditoria'] },
  { id: 'ventas', name: 'Ventas y cobros', detail: 'Registro de ventas con pagos combinados entre distintos medios.', tables: ['ventas', 'venta_items', 'pagos'] },
  { id: 'catalogo', name: 'Catálogo y precios', detail: 'Alta, categorías, precio y costo de productos o servicios.', when: (a) => !a.has('rubro', 'hoteleria'), tables: ['categorias', 'productos'] },
  { id: 'cuenta_corriente', name: 'Cuenta corriente / Fiado', detail: 'Saldo por cliente, pagos parciales y deuda pendiente.', when: (a) => a.has('medios_pago', 'cuenta_corriente'), tables: ['clientes', 'cuenta_corriente_movimientos'] },
  { id: 'caja', name: 'Caja por turno', detail: 'Apertura, cierre, arqueo y diferencia por responsable.', when: (a) => a.has('finanzas', 'caja_turnos'), tables: ['caja_turnos', 'caja_movimientos'] },
  { id: 'gastos', name: 'Gastos y proveedores', detail: 'Carga de gastos diarios con categoría y comprobante.', when: (a) => a.has('finanzas', 'gastos'), tables: ['proveedores', 'gastos'] },
  { id: 'adelantos', name: 'Adelantos a empleados', detail: 'Registro y descuento de adelantos por persona.', when: (a) => a.has('finanzas', 'adelantos'), tables: ['empleados', 'adelantos'] },
  { id: 'ganancia', name: 'Reportes de ganancia neta', detail: 'Ventas menos costos y gastos, por día y por mes.', when: (a) => a.has('finanzas', 'ganancia_neta'), tables: ['gastos', 'v_ganancia_neta'] },
  { id: 'precios_masivos', name: 'Actualización masiva de precios', detail: 'Ajuste porcentual con vista previa y opción de revertir.', when: (a) => a.has('finanzas', 'precios_masivos'), tables: ['ajustes_precios'] },

  { id: 'pedidos', name: 'Pedidos y comandas', detail: 'Toma de pedidos con notas y estado por ítem.', when: (a) => a.has('rubro', 'gastronomia'), tables: ['pedidos', 'pedido_items'] },
  { id: 'salon', name: 'Salón y mesas', detail: 'Mapa de mesas por sector con estado en vivo.', when: (a) => a.has('gastronomia_modalidad', 'mesas'), tables: ['sectores', 'mesas'] },
  { id: 'delivery', name: 'Delivery / Take-away', detail: 'Datos de entrega, repartidor y seguimiento del estado.', when: (a) => a.has('gastronomia_modalidad', 'delivery'), tables: ['clientes', 'entregas'] },
  { id: 'kds', name: 'Pantalla de cocina/barra (KDS)', detail: 'Comandas en tiempo real por estación con Supabase Realtime.', when: (a) => a.has('gastronomia_comandas', 'kds'), tables: ['estaciones'] },
  { id: 'comanda_papel', name: 'Impresión de comandas', detail: 'Ticket de comanda para cocina y barra en impresora térmica.', when: (a) => a.has('gastronomia_comandas', 'papel'), tables: [] },
  { id: 'promos', name: 'Promociones y combos', detail: 'Happy Hour, 2x1 y combos aplicados según día y horario.', when: (a) => a.yes('gastronomia_promos'), tables: ['promociones', 'promocion_items'] },
  { id: 'escandallo', name: 'Stock por receta (escandallo)', detail: 'Descuento automático de insumos con cada venta y costo por plato.', when: (a) => a.has('gastronomia_stock', 'receta'), tables: ['insumos', 'recetas', 'stock_movimientos'] },

  { id: 'inventario', name: 'Inventario', detail: 'Existencias, ingresos de mercadería y ajustes.', when: (a) => a.has('rubro', 'comercio'), tables: ['stock', 'stock_movimientos'] },
  { id: 'variantes', name: 'Variantes de producto', detail: 'Stock y precio por talle, color y medida.', when: (a) => a.yes('comercio_variantes'), tables: ['producto_variantes'] },
  { id: 'codigo_barras', name: 'Código de barras', detail: 'Búsqueda y venta con lector USB o cámara.', when: (a) => a.yes('comercio_codigo_barras'), tables: ['codigos_barras'] },
  { id: 'listas_precios', name: 'Listas de precios', detail: 'Precio según tipo de cliente o canal de venta.', when: (a) => a.has('comercio_listas_precios', 'mayorista') || a.has('comercio_listas_precios', 'por_canal'), tables: ['listas_precios', 'precios'] },
  { id: 'stock_minimo', name: 'Alertas de stock mínimo', detail: 'Aviso automático cuando un producto baja del mínimo.', when: (a) => a.yes('comercio_stock_minimo'), tables: ['alertas_stock'] },

  { id: 'clientes', name: 'Base de clientes', detail: 'Datos de contacto e historial de operaciones.', when: (a) => ['servicios', 'hoteleria', 'otro'].some((r) => a.has('rubro', r)), tables: ['clientes'] },
  { id: 'agenda', name: 'Agenda y turnos', detail: 'Calendario por profesional, sin superposiciones.', when: (a) => a.yes('servicios_agenda'), tables: ['horarios_atencion', 'turnos'] },
  { id: 'recurrentes', name: 'Señas, cuotas y membresías', detail: 'Vencimientos, cobros recurrentes y estado de cada cliente.', when: (a) => a.yes('servicios_recurrentes'), tables: ['planes', 'suscripciones', 'cuotas'] },
  { id: 'fichas', name: 'Historial y ficha por cliente', detail: 'Ficha técnica con evolución cronológica y adjuntos.', when: (a) => a.yes('servicios_ficha'), tables: ['fichas', 'ficha_entradas'] },

  { id: 'reservas', name: 'Reservas y disponibilidad', detail: 'Calendario por unidad con tarifa según modalidad, sin superposiciones.', when: (a) => a.has('rubro', 'hoteleria'), tables: ['unidades', 'tarifas', 'reservas'] },
  { id: 'limpieza', name: 'Limpieza y mantenimiento', detail: 'Panel con el estado de cada unidad y tareas asignadas.', when: (a) => a.yes('hoteleria_limpieza'), tables: ['tareas_unidad'] },
  { id: 'tarifas_dinamicas', name: 'Tarifas dinámicas', detail: 'Ajustes por fin de semana y temporada.', when: (a) => a.yes('hoteleria_tarifas_dinamicas'), tables: ['reglas_tarifa'] },

  { id: 'operaciones', name: 'Seguimiento de operaciones', detail: 'Tablero de trabajos por estado, responsable y vencimiento.', when: (a) => a.has('rubro', 'otro'), tables: ['operaciones'] },
];

export interface TechNote {
  text: string;
  when?: (a: AnswerReader) => boolean;
}

export const TECH_NOTES: TechNote[] = [
  { text: 'Stack base: Next.js (App Router), TypeScript, Tailwind CSS y Supabase (Postgres, Auth, RLS).' },
  { text: 'Activar RLS en todas las tablas y derivar los permisos de `perfiles.rol`.' },
  { text: 'Guardar importes en `numeric(12,2)` y fechas en `timestamptz`.' },
  { text: 'Celulares del staff: interfaz mobile-first instalable como PWA.', when: (a) => a.has('dispositivos', 'celulares') },
  { text: 'Tablet fija: modo quiosco con botones grandes y sesión persistente.', when: (a) => a.has('dispositivos', 'tablet') },
  { text: 'PC en caja: operación completa con teclado y atajos.', when: (a) => a.has('dispositivos', 'pc') },
  { text: 'Evitar superposición de reservas o turnos con un `EXCLUDE USING gist` sobre `tstzrange(inicio, fin)`.', when: (a) => a.has('rubro', 'hoteleria') || a.yes('servicios_agenda') },
  { text: 'Descontar stock en una función de Postgres, en la misma transacción que la venta.', when: (a) => a.has('rubro', 'comercio') || a.has('gastronomia_stock', 'receta') },
  { text: 'Crear `v_ganancia_neta` con `security_invoker = true` para que respete RLS.', when: (a) => a.has('finanzas', 'ganancia_neta') },
];

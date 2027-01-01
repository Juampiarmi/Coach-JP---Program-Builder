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
  sucursales: { purpose: 'Locales del negocio', columns: [ID, 'nombre text', 'direccion text', 'activa boolean'] },
  perfil_sucursales: { purpose: 'En qué sucursales trabaja cada usuario', columns: ['perfil_id uuid -> perfiles', 'sucursal_id uuid -> sucursales'] },
  auditoria: { purpose: 'Registro de cambios sensibles, solo lectura', columns: [ID, 'usuario_id uuid -> perfiles', 'tabla text', 'registro_id uuid', 'accion text', 'datos jsonb', CREATED] },
  clientes: { purpose: 'Clientes y datos de contacto', columns: [ID, 'nombre text', 'telefono text', 'email text', 'documento text', 'condicion_fiscal text', 'notas text', CREATED] },
  categorias: { purpose: 'Agrupación del catálogo', columns: [ID, 'nombre text', 'orden int'] },
  productos: { purpose: 'Catálogo de productos y servicios', columns: [ID, 'categoria_id uuid -> categorias', 'nombre text', 'precio numeric(12,2)', 'costo numeric(12,2)', 'activo boolean', CREATED] },
  producto_variantes: { purpose: 'Combinaciones de talle, color y medida', columns: [ID, 'producto_id uuid -> productos', 'talle text', 'color text', 'medida text', 'sku text unique'] },
  codigos_barras: { purpose: 'Códigos asociados a cada producto', columns: ['codigo text pk', 'producto_id uuid -> productos', 'variante_id uuid -> producto_variantes'] },
  listas_precios: { purpose: 'Listas por tipo de cliente o canal', columns: [ID, 'nombre text', 'canal text', 'activa boolean'] },
  precios: { purpose: 'Precio de cada producto en cada lista', columns: [ID, 'lista_id uuid -> listas_precios', 'producto_id uuid -> productos', 'variante_id uuid -> producto_variantes', 'precio numeric(12,2)'] },
  stock: { purpose: 'Existencias actuales', columns: [ID, 'sucursal_id uuid -> sucursales', 'producto_id uuid -> productos', 'variante_id uuid -> producto_variantes', 'insumo_id uuid -> insumos', 'cantidad numeric', 'stock_minimo numeric'] },
  insumos: { purpose: 'Ingredientes y materia prima con su costo', columns: [ID, 'nombre text', 'unidad text', 'costo_unitario numeric(12,2)'] },
  recetas: { purpose: 'Ingredientes que consume cada producto', columns: [ID, 'producto_id uuid -> productos', 'insumo_id uuid -> insumos', 'cantidad numeric'] },
  stock_movimientos: { purpose: 'Entradas, salidas, mermas y ajustes', columns: [ID, 'sucursal_id uuid -> sucursales', 'producto_id uuid -> productos', 'variante_id uuid -> producto_variantes', 'insumo_id uuid -> insumos', 'tipo text', 'cantidad numeric', 'motivo text', 'usuario_id uuid -> perfiles', CREATED] },
  alertas_stock: { purpose: 'Avisos generados al bajar del mínimo', columns: [ID, 'stock_id uuid -> stock', 'estado text', CREATED] },
  promociones: { purpose: 'Happy Hour, 2x1 y combos con vigencia', columns: [ID, 'nombre text', 'tipo text', 'valor numeric', 'dias int[]', 'hora_desde time', 'hora_hasta time', 'activa boolean'] },
  promocion_items: { purpose: 'Productos alcanzados por cada promo', columns: [ID, 'promocion_id uuid -> promociones', 'producto_id uuid -> productos', 'cantidad numeric'] },
  sectores: { purpose: 'Salón, vereda, barra, etc.', columns: [ID, 'sucursal_id uuid -> sucursales', 'nombre text', 'orden int'] },
  mesas: { purpose: 'Mesas y su estado en vivo', columns: [ID, 'sector_id uuid -> sectores', 'numero int', 'capacidad int', 'estado text'] },
  pedidos: { purpose: 'Pedidos de mesa, barra o delivery', columns: [ID, 'sucursal_id uuid -> sucursales', 'mesa_id uuid -> mesas', 'cliente_id uuid -> clientes', 'usuario_id uuid -> perfiles', 'modalidad text', 'estado text', CREATED] },
  estaciones: { purpose: 'Pantallas de preparación (cocina, barra)', columns: [ID, 'nombre text', 'activa boolean'] },
  pedido_items: { purpose: 'Ítems de la comanda y su preparación', columns: [ID, 'pedido_id uuid -> pedidos', 'producto_id uuid -> productos', 'estacion_id uuid -> estaciones', 'cantidad numeric', 'notas text', 'estado text', CREATED] },
  entregas: { purpose: 'Dirección, repartidor y estado del envío', columns: [ID, 'pedido_id uuid -> pedidos', 'direccion text', 'repartidor_id uuid -> perfiles', 'costo_envio numeric(12,2)', 'estado text'] },
  horarios_atencion: { purpose: 'Disponibilidad semanal por profesional', columns: [ID, 'profesional_id uuid -> perfiles', 'dia_semana int', 'desde time', 'hasta time'] },
  turnos: { purpose: 'Agenda de turnos', columns: [ID, 'sucursal_id uuid -> sucursales', 'cliente_id uuid -> clientes', 'profesional_id uuid -> perfiles', 'servicio_id uuid -> productos', 'inicio timestamptz', 'fin timestamptz', 'estado text'] },
  planes: { purpose: 'Planes o membresías que se ofrecen', columns: [ID, 'nombre text', 'precio numeric(12,2)', 'periodicidad text', 'activo boolean'] },
  suscripciones: { purpose: 'Plan contratado por cada cliente', columns: [ID, 'cliente_id uuid -> clientes', 'plan_id uuid -> planes', 'inicio date', 'fin date', 'estado text'] },
  fichas: { purpose: 'Ficha técnica por cliente', columns: [ID, 'cliente_id uuid -> clientes', 'tipo text', 'datos jsonb', CREATED] },
  ficha_entradas: { purpose: 'Historial cronológico con adjuntos en Storage', columns: [ID, 'ficha_id uuid -> fichas', 'usuario_id uuid -> perfiles', 'detalle text', 'adjuntos text[]', CREATED] },
  unidades: { purpose: 'Todo lo que se alquila, con su estado', columns: [ID, 'sucursal_id uuid -> sucursales', 'nombre text', 'tipo text', 'capacidad int', 'estado text', 'activa boolean'] },
  tarifas: { purpose: 'Precio base por unidad y modalidad de alquiler', columns: [ID, 'unidad_id uuid -> unidades', 'modalidad text', 'precio numeric(12,2)'] },
  reglas_tarifa: { purpose: 'Ajustes por fin de semana o temporada', columns: [ID, 'tarifa_id uuid -> tarifas', 'nombre text', 'desde date', 'hasta date', 'dias int[]', 'ajuste_pct numeric', 'prioridad int'] },
  reservas: { purpose: 'Reservas con ingreso y egreso', columns: [ID, 'unidad_id uuid -> unidades', 'cliente_id uuid -> clientes', 'inicio timestamptz', 'fin timestamptz', 'total numeric(12,2)', 'estado text', CREATED] },
  tareas_unidad: { purpose: 'Limpieza y mantenimiento por unidad', columns: [ID, 'unidad_id uuid -> unidades', 'tipo text', 'estado text', 'asignado_a uuid -> perfiles', 'notas text', CREATED] },
  huespedes: { purpose: 'Personas alojadas en cada reserva', columns: [ID, 'reserva_id uuid -> reservas', 'nombre text', 'documento text', 'nacionalidad text', 'fecha_nacimiento date'] },
  vehiculos: { purpose: 'Datos propios de cada vehículo', columns: [ID, 'unidad_id uuid -> unidades', 'patente text unique', 'marca text', 'modelo text', 'anio int', 'km_actual int', 'seguro_vence date', 'revision_vence date'] },
  conductores: { purpose: 'Conductores habilitados y su licencia', columns: [ID, 'reserva_id uuid -> reservas', 'nombre text', 'documento text', 'licencia_numero text', 'licencia_vence date', 'licencia_url text'] },
  entregas_vehiculo: { purpose: 'Estado al retirar y al devolver', columns: [ID, 'reserva_id uuid -> reservas', 'usuario_id uuid -> perfiles', 'momento text', 'km int', 'combustible text', 'danios text', 'fotos text[]', CREATED] },
  garantias: { purpose: 'Depósitos tomados, devueltos o retenidos', columns: [ID, 'reserva_id uuid -> reservas', 'medio text', 'monto numeric(12,2)', 'monto_retenido numeric(12,2)', 'motivo text', 'estado text', 'devuelta_el timestamptz'] },
  bienes_cliente: { purpose: 'Vehículos o equipos que trae el cliente', columns: [ID, 'cliente_id uuid -> clientes', 'descripcion text', 'identificador text', 'datos jsonb'] },
  ordenes_trabajo: { purpose: 'Del presupuesto a la entrega, por estado', columns: [ID, 'numero int', 'sucursal_id uuid -> sucursales', 'cliente_id uuid -> clientes', 'bien_id uuid -> bienes_cliente', 'responsable_id uuid -> perfiles', 'diagnostico text', 'estado text', 'aprobado_el timestamptz', 'prometido_para date', 'total numeric(12,2)', CREATED] },
  orden_items: { purpose: 'Mano de obra y repuestos de cada orden', columns: [ID, 'orden_id uuid -> ordenes_trabajo', 'producto_id uuid -> productos', 'tipo text', 'descripcion text', 'cantidad numeric', 'precio_unitario numeric(12,2)'] },
  ordenes_produccion: { purpose: 'Qué se fabrica, cantidad y etapa', columns: [ID, 'numero int', 'sucursal_id uuid -> sucursales', 'producto_id uuid -> productos', 'responsable_id uuid -> perfiles', 'cantidad numeric', 'cantidad_terminada numeric', 'etapa text', 'prometida_para date', CREATED] },
  lotes: { purpose: 'Partidas con vencimiento y cantidad disponible', columns: [ID, 'sucursal_id uuid -> sucursales', 'producto_id uuid -> productos', 'variante_id uuid -> producto_variantes', 'insumo_id uuid -> insumos', 'codigo text', 'vence_el date', 'cantidad numeric', CREATED] },
  flota: { purpose: 'Vehículos propios o contratados para reparto', columns: [ID, 'patente text unique', 'descripcion text', 'km_actual int', 'seguro_vence date', 'revision_vence date', 'activo boolean'] },
  flota_servicios: { purpose: 'Mantenimiento hecho y programado por vehículo', columns: [ID, 'flota_id uuid -> flota', 'tipo text', 'km int', 'fecha date', 'proximo_el date', 'costo numeric(12,2)'] },
  hojas_ruta: { purpose: 'Recorridos de reparto por día', columns: [ID, 'fecha date', 'flota_id uuid -> flota', 'chofer_id uuid -> perfiles', 'estado text', CREATED] },
  hoja_ruta_paradas: { purpose: 'Entregas de cada recorrido y su comprobante', columns: [ID, 'hoja_ruta_id uuid -> hojas_ruta', 'venta_id uuid -> ventas', 'cliente_id uuid -> clientes', 'orden int', 'direccion text', 'estado text', 'comprobante_url text', 'entregada_el timestamptz'] },
  operaciones: { purpose: 'Trabajos o pedidos en curso, por estado', columns: [ID, 'cliente_id uuid -> clientes', 'responsable_id uuid -> perfiles', 'titulo text', 'detalle text', 'estado text', 'vence_el date', CREATED] },
  caja_turnos: { purpose: 'Apertura, cierre y arqueo por turno', columns: [ID, 'sucursal_id uuid -> sucursales', 'usuario_id uuid -> perfiles', 'apertura timestamptz', 'cierre timestamptz', 'monto_inicial numeric(12,2)', 'monto_declarado numeric(12,2)', 'diferencia numeric(12,2)'] },
  caja_movimientos: { purpose: 'Ingresos y retiros manuales de caja', columns: [ID, 'caja_turno_id uuid -> caja_turnos', 'tipo text', 'monto numeric(12,2)', 'motivo text', CREATED] },
  ventas: { purpose: 'Cabecera de cada venta o cobro', columns: [ID, 'sucursal_id uuid -> sucursales', 'cliente_id uuid -> clientes', 'usuario_id uuid -> perfiles', 'caja_turno_id uuid -> caja_turnos', 'pedido_id uuid -> pedidos', 'turno_id uuid -> turnos', 'reserva_id uuid -> reservas', 'orden_id uuid -> ordenes_trabajo', 'operacion_id uuid -> operaciones', 'total numeric(12,2)', 'estado text', CREATED] },
  venta_items: { purpose: 'Detalle, con precio y costo congelados al vender', columns: [ID, 'venta_id uuid -> ventas', 'producto_id uuid -> productos', 'variante_id uuid -> producto_variantes', 'descripcion text', 'cantidad numeric', 'precio_unitario numeric(12,2)', 'costo_unitario numeric(12,2)'] },
  pagos: { purpose: 'Uno o más medios de pago por venta', columns: [ID, 'venta_id uuid -> ventas', 'medio text', 'monto numeric(12,2)', 'comision numeric(12,2)', 'acreditado_el date', 'referencia text', CREATED] },
  cuotas: { purpose: 'Cuotas con vencimiento', columns: [ID, 'cliente_id uuid -> clientes', 'suscripcion_id uuid -> suscripciones', 'venta_id uuid -> ventas', 'monto numeric(12,2)', 'vence_el date', 'estado text'] },
  senas: { purpose: 'Señas cobradas y su aplicación al total', columns: [ID, 'cliente_id uuid -> clientes', 'turno_id uuid -> turnos', 'reserva_id uuid -> reservas', 'orden_id uuid -> ordenes_trabajo', 'venta_id uuid -> ventas', 'medio text', 'monto numeric(12,2)', 'estado text', CREATED] },
  devoluciones: { purpose: 'Cambios y devoluciones sobre una venta', columns: [ID, 'venta_id uuid -> ventas', 'usuario_id uuid -> perfiles', 'tipo text', 'motivo text', CREATED] },
  devolucion_items: { purpose: 'Qué volvió y si reingresa al stock', columns: [ID, 'devolucion_id uuid -> devoluciones', 'venta_item_id uuid -> venta_items', 'cantidad numeric', 'reingresa_stock boolean'] },
  vales: { purpose: 'Saldo a favor por devoluciones', columns: [ID, 'codigo text unique', 'devolucion_id uuid -> devoluciones', 'saldo numeric(12,2)', 'vence_el date'] },
  puntos_venta: { purpose: 'Puntos de venta fiscales', columns: [ID, 'sucursal_id uuid -> sucursales', 'numero int', 'activo boolean'] },
  comprobantes: { purpose: 'Facturas y notas de crédito emitidas', columns: [ID, 'venta_id uuid -> ventas', 'punto_venta_id uuid -> puntos_venta', 'comprobante_asociado_id uuid -> comprobantes', 'tipo text', 'numero bigint', 'codigo_autorizacion text', 'autorizacion_vence date', 'total numeric(12,2)', 'estado text', 'pdf_url text', CREATED] },
  publicaciones: { purpose: 'Vínculo entre el catálogo y cada canal online', columns: [ID, 'canal text', 'producto_id uuid -> productos', 'variante_id uuid -> producto_variantes', 'unidad_id uuid -> unidades', 'id_externo text', 'sincronizado_el timestamptz'] },
  pedidos_online: { purpose: 'Pedidos o reservas que entran por un canal', columns: [ID, 'canal text', 'id_externo text', 'cliente_id uuid -> clientes', 'venta_id uuid -> ventas', 'reserva_id uuid -> reservas', 'estado text', 'datos jsonb', CREATED] },
  importaciones: { purpose: 'Cada carga de datos, con sus errores', columns: [ID, 'usuario_id uuid -> perfiles', 'entidad text', 'archivo_url text', 'filas_ok int', 'filas_error int', 'errores jsonb', CREATED] },
  cuenta_corriente_movimientos: { purpose: 'Debe y haber de cada cliente', columns: [ID, 'cliente_id uuid -> clientes', 'venta_id uuid -> ventas', 'tipo text', 'monto numeric(12,2)', CREATED] },
  proveedores: { purpose: 'Proveedores y contacto', columns: [ID, 'nombre text', 'telefono text', 'cuit text'] },
  gastos: { purpose: 'Gastos diarios y pagos a proveedores', columns: [ID, 'sucursal_id uuid -> sucursales', 'proveedor_id uuid -> proveedores', 'usuario_id uuid -> perfiles', 'caja_turno_id uuid -> caja_turnos', 'categoria text', 'monto numeric(12,2)', 'fecha date', 'comprobante_url text'] },
  empleados: { purpose: 'Personal, tenga o no usuario en el sistema', columns: [ID, 'sucursal_id uuid -> sucursales', 'perfil_id uuid -> perfiles', 'nombre text', 'puesto text', 'activo boolean'] },
  adelantos: { purpose: 'Adelantos pendientes de descontar', columns: [ID, 'empleado_id uuid -> empleados', 'monto numeric(12,2)', 'fecha date', 'descontado boolean'] },
  ajustes_precios: { purpose: 'Historial de aumentos masivos, para poder revertirlos', columns: [ID, 'usuario_id uuid -> perfiles', 'alcance jsonb', 'porcentaje numeric', 'precios_anteriores jsonb', CREATED] },
  v_ganancia_neta: { kind: 'vista', purpose: 'Ventas menos costos y gastos, por día', columns: ['fecha date', 'sucursal_id uuid -> sucursales', 'ventas numeric', 'costos numeric', 'gastos numeric', 'ganancia_neta numeric'] },
} satisfies Record<string, TableDef>;

export type TableName = keyof typeof TABLES;

/** Lectura de respuestas ya filtradas al rubro activo. */
export interface AnswerReader {
  /** Opción elegida (única o múltiple). */
  has: (fieldId: string, optionId: string) => boolean;
  /** Sí / casilla marcada. */
  yes: (fieldId: string) => boolean;
  /** Texto completado. */
  filled: (fieldId: string) => boolean;
}

export interface ModuleRule {
  id: string;
  name: string;
  detail: string;
  /** Sin `when`, el módulo va siempre. */
  when?: (a: AnswerReader) => boolean;
  tables: TableName[];
}

type When = (a: AnswerReader) => boolean;

// Necesidades que pueden venir del rubro principal o de la pregunta de extras (negocios híbridos).
const hasStock: When = (a) =>
  ['comercio', 'produccion'].some((r) => a.has('rubro', r)) || a.has('extras', 'productos') || a.has('gastronomia_stock', 'unidad') || a.has('gastronomia_stock', 'receta');
const hasAgenda: When = (a) => a.has('servicios_funciones', 'agenda') || a.has('extras', 'turnos');
const hasCuotas: When = (a) => a.has('servicios_funciones', 'cuotas') || a.has('extras', 'cuotas');
const hasPedidos: When = (a) => a.has('rubro', 'gastronomia') || a.has('extras', 'mesas');
const hasMesas: When = (a) => a.has('gastronomia_modalidad', 'mesas') || a.has('extras', 'mesas');
const hasSenas: When = (a) => a.has('servicios_funciones', 'senas') || a.has('hoteleria_funciones', 'senas');
const hasOrdenes: When = (a) => a.has('servicios_funciones', 'ordenes') || a.has('produccion_funciones', 'ordenes');
const hasLotes: When = (a) => a.has('comercio_funciones', 'lotes') || a.has('produccion_funciones', 'lotes');
const hasCatalogo: When = (a) => !a.has('rubro', 'hoteleria') || hasStock(a) || hasAgenda(a) || hasCuotas(a) || hasPedidos(a);
const hasClientes: When = (a) =>
  ['servicios', 'produccion', 'hoteleria', 'otro'].some((r) => a.has('rubro', r)) ||
  hasAgenda(a) ||
  hasCuotas(a) ||
  a.has('comercio_listas_precios', 'mayorista') ||
  a.has('gastronomia_modalidad', 'delivery') ||
  a.has('medios_pago', 'cuenta_corriente') ||
  a.has('alcance', 'factura') ||
  a.has('alcance', 'venta_online');

export const MODULES: ModuleRule[] = [
  { id: 'usuarios', name: 'Usuarios, roles y permisos', detail: 'Ingreso con Supabase Auth y permisos por rol con RLS.', tables: ['perfiles'] },
  { id: 'sucursales', name: 'Sucursales', detail: 'Ventas, caja y reportes separados por local, con vista consolidada para el dueño.', when: (a) => a.has('alcance', 'sucursales'), tables: ['sucursales', 'perfil_sucursales'] },
  { id: 'auditoria', name: 'Auditoría', detail: 'Registro de cambios sensibles, visible para dueño y contador.', when: (a) => a.has('roles', 'contador'), tables: ['auditoria'] },
  { id: 'ventas', name: 'Ventas y cobros', detail: 'Registro de ventas con pagos combinados entre distintos medios.', tables: ['ventas', 'venta_items', 'pagos'] },
  { id: 'facturacion', name: 'Facturación electrónica', detail: 'Emisión de facturas y notas de crédito desde la venta (en Argentina, ARCA con CAE).', when: (a) => a.has('alcance', 'factura'), tables: ['puntos_venta', 'comprobantes'] },
  { id: 'catalogo', name: 'Catálogo y precios', detail: 'Alta, categorías, precio y costo de productos o servicios.', when: hasCatalogo, tables: ['categorias', 'productos'] },
  { id: 'clientes', name: 'Base de clientes', detail: 'Datos de contacto e historial de operaciones.', when: hasClientes, tables: ['clientes'] },
  { id: 'cuenta_corriente', name: 'Cuenta corriente', detail: 'Saldo por cliente, pagos parciales y deuda pendiente.', when: (a) => a.has('medios_pago', 'cuenta_corriente'), tables: ['cuenta_corriente_movimientos'] },
  { id: 'caja', name: 'Caja', detail: 'Apertura, cierre, arqueo y diferencia por responsable.', when: (a) => a.has('finanzas', 'caja_turnos'), tables: ['caja_turnos', 'caja_movimientos'] },
  { id: 'gastos', name: 'Gastos y proveedores', detail: 'Carga de gastos diarios con categoría y comprobante.', when: (a) => a.has('finanzas', 'gastos'), tables: ['proveedores', 'gastos'] },
  { id: 'adelantos', name: 'Adelantos a empleados', detail: 'Registro y descuento de adelantos por persona.', when: (a) => a.has('finanzas', 'adelantos'), tables: ['empleados', 'adelantos'] },
  { id: 'ganancia', name: 'Reportes de ganancia neta', detail: 'Ventas menos costos y gastos, por día y por mes.', when: (a) => a.has('finanzas', 'ganancia_neta'), tables: ['gastos', 'v_ganancia_neta'] },
  { id: 'precios_masivos', name: 'Actualización masiva de precios', detail: 'Ajuste porcentual con vista previa y opción de revertir.', when: (a) => a.has('finanzas', 'precios_masivos'), tables: ['ajustes_precios'] },
  { id: 'inventario', name: 'Inventario', detail: 'Existencias, ingresos de mercadería, mermas y ajustes.', when: hasStock, tables: ['stock', 'stock_movimientos'] },

  { id: 'pedidos', name: 'Pedidos y comandas', detail: 'Toma de pedidos con notas y estado por ítem.', when: hasPedidos, tables: ['pedidos', 'pedido_items'] },
  { id: 'salon', name: 'Salón y mesas', detail: 'Mapa de mesas por sector con estado en vivo.', when: hasMesas, tables: ['sectores', 'mesas'] },
  { id: 'delivery', name: 'Delivery / Take-away', detail: 'Datos de entrega, repartidor y seguimiento del estado.', when: (a) => a.has('gastronomia_modalidad', 'delivery'), tables: ['entregas'] },
  { id: 'kds', name: 'Pantalla de cocina/barra (KDS)', detail: 'Comandas en tiempo real por estación con Supabase Realtime.', when: (a) => a.has('gastronomia_comandas', 'kds'), tables: ['estaciones'] },
  { id: 'comanda_papel', name: 'Impresión de comandas', detail: 'Ticket de comanda para cocina y barra en impresora térmica.', when: (a) => a.has('gastronomia_comandas', 'papel'), tables: [] },
  { id: 'promos', name: 'Promociones y combos', detail: 'Happy Hour, 2x1 y combos aplicados según día y horario.', when: (a) => a.yes('gastronomia_promos'), tables: ['promociones', 'promocion_items'] },
  { id: 'recetas', name: 'Recetas y costo por plato', detail: 'Cada venta descuenta los ingredientes y calcula el costo.', when: (a) => a.has('gastronomia_stock', 'receta'), tables: ['insumos', 'recetas'] },

  { id: 'variantes', name: 'Variantes de producto', detail: 'Stock y precio por talle, color y medida.', when: (a) => a.has('comercio_funciones', 'variantes'), tables: ['producto_variantes'] },
  { id: 'codigo_barras', name: 'Código de barras', detail: 'Búsqueda y venta con lector USB o cámara.', when: (a) => a.has('comercio_funciones', 'codigo_barras'), tables: ['codigos_barras'] },
  { id: 'listas_precios', name: 'Listas de precios', detail: 'Precio según tipo de cliente o canal de venta.', when: (a) => a.has('comercio_listas_precios', 'mayorista') || a.has('comercio_listas_precios', 'por_canal') || a.has('produccion_funciones', 'listas'), tables: ['listas_precios', 'precios'] },
  { id: 'stock_minimo', name: 'Alertas de stock mínimo', detail: 'Aviso automático cuando un producto baja del mínimo.', when: (a) => a.has('comercio_funciones', 'stock_minimo') || a.has('produccion_funciones', 'stock_minimo'), tables: ['alertas_stock'] },
  { id: 'lotes', name: 'Lotes y vencimientos', detail: 'Partidas con fecha de vencimiento, aviso previo y trazabilidad.', when: hasLotes, tables: ['lotes'] },
  { id: 'devoluciones', name: 'Cambios y devoluciones', detail: 'Cambio de producto, reingreso al stock y vale con saldo a favor.', when: (a) => a.has('comercio_funciones', 'devoluciones'), tables: ['devoluciones', 'devolucion_items', 'vales'] },

  { id: 'agenda', name: 'Agenda y turnos', detail: 'Calendario por profesional, sin superposiciones.', when: hasAgenda, tables: ['horarios_atencion', 'turnos'] },
  { id: 'senas', name: 'Señas', detail: 'Cobro anticipado que se descuenta del total o se retiene si cancelan.', when: hasSenas, tables: ['senas'] },
  { id: 'cuotas', name: 'Cuotas y membresías', detail: 'Planes, vencimientos y estado de pago de cada cliente.', when: hasCuotas, tables: ['planes', 'suscripciones', 'cuotas'] },
  { id: 'ordenes', name: 'Presupuestos y órdenes de trabajo', detail: 'Presupuesto, aprobación, avance, repuestos y aviso de entrega.', when: hasOrdenes, tables: ['bienes_cliente', 'ordenes_trabajo', 'orden_items'] },
  { id: 'fichas', name: 'Ficha e historial del cliente', detail: 'Ficha con evolución cronológica y adjuntos.', when: (a) => a.has('servicios_funciones', 'ficha') || a.has('servicios_funciones', 'ficha_salud'), tables: ['fichas', 'ficha_entradas'] },

  { id: 'reservas', name: 'Reservas y disponibilidad', detail: 'Calendario por unidad con tarifa según modalidad, sin superposiciones.', when: (a) => a.has('rubro', 'hoteleria'), tables: ['unidades', 'tarifas', 'reservas'] },
  { id: 'huespedes', name: 'Registro de huéspedes', detail: 'Datos y documento de cada persona alojada.', when: (a) => a.has('hoteleria_que', 'alojamiento'), tables: ['huespedes'] },
  { id: 'vehiculos', name: 'Flota, conductores y entregas', detail: 'Licencias, kilometraje, combustible y daños al retirar y devolver.', when: (a) => a.has('hoteleria_que', 'vehiculos'), tables: ['vehiculos', 'conductores', 'entregas_vehiculo'] },
  { id: 'garantias', name: 'Depósitos de garantía', detail: 'Garantías tomadas, devueltas o retenidas con motivo.', when: (a) => a.has('hoteleria_funciones', 'garantia'), tables: ['garantias'] },
  { id: 'limpieza', name: 'Limpieza y mantenimiento', detail: 'Panel con el estado de cada unidad y tareas asignadas.', when: (a) => a.has('hoteleria_funciones', 'limpieza'), tables: ['tareas_unidad'] },
  { id: 'tarifas_dinamicas', name: 'Tarifas dinámicas', detail: 'Ajustes por fin de semana y temporada.', when: (a) => a.has('hoteleria_funciones', 'tarifas_dinamicas'), tables: ['reglas_tarifa'] },

  { id: 'produccion', name: 'Órdenes de producción', detail: 'Cantidad, etapa, responsable y fecha prometida de cada orden.', when: (a) => a.has('produccion_funciones', 'orden_produccion'), tables: ['ordenes_produccion'] },
  { id: 'materias_primas', name: 'Materias primas y costos', detail: 'Cada producción descuenta los insumos y calcula el costo.', when: (a) => a.has('produccion_funciones', 'materias_primas'), tables: ['insumos', 'recetas'] },
  { id: 'hojas_ruta', name: 'Hojas de ruta y entregas', detail: 'Recorridos por vehículo y chofer, con estado y comprobante de cada entrega.', when: (a) => a.has('produccion_funciones', 'hojas_ruta'), tables: ['flota', 'hojas_ruta', 'hoja_ruta_paradas'] },
  { id: 'flota', name: 'Mantenimiento de flota', detail: 'Services por fecha o kilometraje y vencimientos de seguro y revisión.', when: (a) => a.has('produccion_funciones', 'flota'), tables: ['flota', 'flota_servicios'] },

  { id: 'operaciones', name: 'Seguimiento de operaciones', detail: 'Tablero de trabajos por estado, responsable y vencimiento.', when: (a) => a.has('rubro', 'otro'), tables: ['operaciones'] },

  { id: 'venta_online', name: 'Canales online', detail: 'Pedidos o reservas web con disponibilidad y precios sincronizados.', when: (a) => a.has('alcance', 'venta_online'), tables: ['publicaciones', 'pedidos_online'] },
  { id: 'migracion', name: 'Migración de datos', detail: 'Importación desde el sistema actual o Excel, con revisión de errores.', when: (a) => a.has('alcance', 'migracion'), tables: ['importaciones'] },
];

export interface RoleRule {
  /** Coincide con las opciones de la pregunta `roles`. */
  id: string;
  /** Alcance fijo, para roles que no dependen de los módulos. */
  scope?: string;
  /** Módulos en los que puede cargar y modificar. */
  edits?: string[];
  /** Módulos que solo puede consultar. */
  reads?: string[];
}

export const ROLES: RoleRule[] = [
  { id: 'admin', scope: 'Acceso total, incluida la gestión de usuarios y permisos.' },
  { id: 'encargado', scope: 'Opera todos los módulos, sin gestionar usuarios ni permisos.' },
  { id: 'cajero', edits: ['ventas', 'venta_online', 'facturacion', 'caja', 'cuenta_corriente', 'pedidos', 'senas', 'cuotas', 'devoluciones', 'garantias'], reads: ['catalogo', 'clientes', 'reservas', 'agenda', 'ordenes'] },
  { id: 'vendedor', edits: ['ventas', 'pedidos', 'salon', 'clientes', 'agenda', 'reservas'], reads: ['catalogo', 'inventario', 'cuotas'] },
  { id: 'operativo', edits: ['kds', 'delivery', 'ordenes', 'fichas', 'limpieza', 'vehiculos', 'operaciones', 'produccion', 'lotes', 'hojas_ruta', 'flota'], reads: ['pedidos', 'recetas', 'materias_primas', 'agenda', 'inventario'] },
  { id: 'contador', reads: ['ventas', 'facturacion', 'caja', 'gastos', 'adelantos', 'ganancia', 'cuenta_corriente', 'auditoria'] },
];

export interface Note {
  text: string;
  when?: When;
}

/** Cómo encarar la primera entrega según la urgencia. */
export const URGENCY_NOTES: Note[] = [
  { text: 'Preparar una propuesta por etapas con un rango de presupuesto, sin comprometer fechas todavía.', when: (a) => a.has('urgencia', 'explorando') },
  { text: 'Acotar una primera entrega que llegue a producción dentro del plazo y dejar el resto para una segunda etapa.', when: (a) => a.has('urgencia', '1-2_meses') },
  { text: 'Limitar la primera entrega a lo mínimo que alivie el dolor principal. El resto de los módulos se planifica después.', when: (a) => a.has('urgencia', 'urgente') },
];

/** Lo que el formulario no pregunta y conviene cerrar en la primera llamada. */
export const PENDING_QUESTIONS: Note[] = [
  { text: '¿Cuántas ventas u operaciones registran en un día normal y en uno de mucho movimiento?' },
  { text: '¿Cuántas sucursales son? ¿Comparten stock, precios y clientes?', when: (a) => a.has('alcance', 'sucursales') },
  { text: '¿Cuál es su condición fiscal, qué comprobantes emiten y ya tienen certificado digital para facturar?', when: (a) => a.has('alcance', 'factura') },
  { text: '¿De qué sistema o archivo vienen los datos, qué hay que traer y cuántos registros son?', when: (a) => a.has('alcance', 'migracion') },
  { text: '¿Qué plataformas online usan y cuál manda cuando difieren el stock, los precios o la disponibilidad?', when: (a) => a.has('alcance', 'venta_online') },
  { text: '¿Los productos que venden tienen talles, colores u otras variantes? ¿Usan código de barras?', when: (a) => a.has('extras', 'productos') },
  { text: '¿Cuántas mesas y sectores tienen?', when: (a) => hasMesas(a) && !a.filled('gastronomia_mesas') },
  { text: '¿Los pedidos de delivery entran por aplicaciones, por WhatsApp o por teléfono?', when: (a) => a.has('gastronomia_modalidad', 'delivery') },
  { text: '¿Qué modelo de impresora usan y cómo se conecta?', when: (a) => a.has('gastronomia_comandas', 'papel') },
  { text: '¿Los mayoristas tienen mínimo de compra, descuentos propios o plazo de pago?', when: (a) => a.has('comercio_listas_precios', 'mayorista') },
  { text: '¿Cuál es la política de cambios: plazo, vale o devolución del dinero?', when: (a) => a.has('comercio_funciones', 'devoluciones') },
  { text: '¿Cuántos profesionales atienden y los clientes van a reservar solos?', when: hasAgenda },
  { text: '¿Cobran las cuotas con débito automático? ¿Qué pasa cuando alguien se atrasa?', when: hasCuotas },
  { text: '¿Qué pasa con la seña si el cliente cancela?', when: hasSenas },
  { text: '¿Cómo aprueba el cliente un presupuesto y cómo le avisan que el trabajo está listo?', when: hasOrdenes },
  { text: '¿Por qué etapas pasa la producción y quién registra cada avance?', when: (a) => a.has('produccion_funciones', 'orden_produccion') },
  { text: '¿Cuántos vehículos y entregas por día manejan? ¿La flota es propia o contratada?', when: (a) => a.has('produccion_actividad', 'distribucion') || a.has('produccion_funciones', 'hojas_ruta') },
  { text: '¿Almacenan mercadería propia o de terceros? ¿Cómo ubican cada producto en el depósito?', when: (a) => a.has('produccion_actividad', 'deposito') },
  { text: '¿Con cuánta anticipación quieren el aviso de vencimiento? ¿Necesitan rastrear a qué cliente fue cada lote?', when: hasLotes },
  { text: '¿Qué datos de salud guardan, quién puede verlos y qué normativa aplica?', when: (a) => a.has('servicios_funciones', 'ficha_salud') },
  { text: '¿Cuántas unidades alquilan y de cuántos tipos?', when: (a) => a.has('rubro', 'hoteleria') },
  { text: '¿Hay límite de kilómetros y cómo se cobran excedentes, combustible y daños?', when: (a) => a.has('hoteleria_que', 'vehiculos') },
  { text: '¿Hay límite de crédito por cliente en la cuenta corriente?', when: (a) => a.has('medios_pago', 'cuenta_corriente') },
  { text: '¿Por qué estados pasa un trabajo desde que entra hasta que se cobra?', when: (a) => a.has('rubro', 'otro') },
  { text: 'Revisar los comentarios del cliente y confirmar qué integraciones entran, con su costo y disponibilidad de API.', when: (a) => a.filled('comentarios') },
];

export const TECH_NOTES: Note[] = [
  { text: 'Stack base: Next.js (App Router), TypeScript, Tailwind CSS y Supabase (Postgres, Auth, RLS).' },
  { text: 'Activar RLS en todas las tablas y derivar los permisos de `perfiles.rol`.' },
  { text: 'Guardar importes en `numeric(12,2)` y fechas en `timestamptz`.' },
  { text: 'Equipo de 1-3 personas: pocas pantallas y sin circuitos de aprobación.', when: (a) => a.has('equipo', '1-3') },
  { text: 'Equipo de 4-10 personas: un usuario por persona, sin cuentas compartidas.', when: (a) => a.has('equipo', '4-10') },
  { text: 'Equipo de 11-25 personas: un usuario por persona y control de ediciones simultáneas.', when: (a) => a.has('equipo', '11-25') },
  { text: 'Equipo de más de 25 personas: alta masiva de usuarios, control de ediciones simultáneas y pruebas de carga.', when: (a) => a.has('equipo', '+25') },
  { text: 'Celulares del staff: interfaz mobile-first instalable como PWA.', when: (a) => a.has('dispositivos', 'celulares') },
  { text: 'Tablet fija: modo quiosco con botones grandes y sesión persistente.', when: (a) => a.has('dispositivos', 'tablet') },
  { text: 'PC en caja: operación completa con teclado y atajos.', when: (a) => a.has('dispositivos', 'pc') },
  { text: 'Efectivo: calcular el vuelto y comparar el efectivo esperado con el contado al cerrar.', when: (a) => a.has('medios_pago', 'efectivo') },
  { text: 'Transferencia y QR: marcar cada pago como pendiente o acreditado en `pagos.acreditado_el`.', when: (a) => a.has('medios_pago', 'transferencia') || a.has('medios_pago', 'qr') },
  { text: 'Lotes: descontar primero lo que vence antes y no permitir la venta de partidas vencidas.', when: hasLotes },
  { text: 'Débito: registrar comisión y fecha de acreditación de cada pago.', when: (a) => a.has('medios_pago', 'debito') },
  { text: 'Crédito: registrar comisión, cuotas y recargo de cada pago.', when: (a) => a.has('medios_pago', 'credito') },
  { text: 'Filtrar por `sucursal_id` en las políticas RLS según `perfil_sucursales`.', when: (a) => a.has('alcance', 'sucursales') },
  { text: 'Emitir comprobantes desde el servidor, con reintentos y sin duplicar numeración. Los certificados nunca van al navegador.', when: (a) => a.has('alcance', 'factura') },
  { text: 'Recibir pedidos online por webhook, con `unique (canal, id_externo)` para no duplicarlos.', when: (a) => a.has('alcance', 'venta_online') },
  { text: 'Pedido en barra: venta rápida sin mesa, en la menor cantidad de toques posible.', when: (a) => a.has('gastronomia_modalidad', 'barra') },
  { text: 'Comanda verbal: hoy el pedido no queda registrado; cargarlo en el sistema antes de prepararlo.', when: (a) => a.has('gastronomia_comandas', 'verbal') },
  { text: 'Evitar superposición de reservas o turnos con un `EXCLUDE USING gist` sobre `tstzrange(inicio, fin)`.', when: (a) => a.has('rubro', 'hoteleria') || hasAgenda(a) },
  { text: 'Alquiler por hora o turno: controlar tiempo excedido y dejar un margen de limpieza entre reservas.', when: (a) => a.has('hoteleria_unidad', 'hora') },
  { text: 'Alquiler por noche: horarios de ingreso y egreso configurables.', when: (a) => a.has('hoteleria_unidad', 'noche') },
  { text: 'Alquiler por día o semana: tarifa semanal y cargo por devolución tardía.', when: (a) => a.has('hoteleria_unidad', 'dia_semana') },
  { text: 'Descontar stock en una función de Postgres, en la misma transacción que la venta.', when: hasStock },
  { text: 'Datos de salud: acceso solo para el profesional tratante, registro de cada consulta y adjuntos en un bucket privado.', when: (a) => a.has('servicios_funciones', 'ficha_salud') },
  { text: 'Documentos de identidad y licencias: bucket privado con enlaces firmados que vencen.', when: (a) => a.has('hoteleria_que', 'vehiculos') || a.has('hoteleria_que', 'alojamiento') },
  { text: 'Crear `v_ganancia_neta` con `security_invoker = true` para que respete RLS.', when: (a) => a.has('finanzas', 'ganancia_neta') },
];

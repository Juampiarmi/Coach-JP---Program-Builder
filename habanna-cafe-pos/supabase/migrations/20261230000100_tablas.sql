-- Tablas multi-tenant. Cada local es un tenant.
--
-- La clave primaria de cada tabla es (tenant_id, id) y todas las claves foráneas
-- incluyen tenant_id: la base rechaza que un dato de un local apunte a otro.

create schema if not exists private;

-- ───────────── Locales y usuarios ─────────────

create table public.tenants (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name text not null check (btrim(name) <> ''),
  timezone text not null default 'America/Argentina/Tucuman',
  -- Marca y preferencias visibles para todo el equipo. No guardar secretos.
  settings jsonb not null default '{}' check (jsonb_typeof(settings) = 'object'),
  created_at timestamptz not null default now()
);

create table public.tenant_members (
  tenant_id uuid not null references public.tenants,
  user_id uuid not null references auth.users on delete cascade,
  role text not null check (role in ('owner', 'manager', 'staff')),
  created_at timestamptz not null default now(),
  primary key (tenant_id, user_id)
);
create index on public.tenant_members (user_id);

-- ───────────── Catálogo y stock ─────────────

create table public.stock_items (
  tenant_id uuid not null references public.tenants,
  id uuid not null default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  unit text not null default 'u' check (length(unit) between 1 and 8),
  qty numeric(12, 2) not null default 0 check (qty >= 0),
  min_qty numeric(12, 2) not null default 0 check (min_qty >= 0),
  pack numeric(12, 2) not null default 1 check (pack > 0),
  archived_at timestamptz,
  primary key (tenant_id, id)
);

create table public.products (
  tenant_id uuid not null references public.tenants,
  id uuid not null default gen_random_uuid(),
  code text not null check (code ~ '^[A-ZÑ]{3,4}$'),
  name text not null check (btrim(name) <> ''),
  category text not null check (btrim(category) <> ''),
  price numeric(12, 2) not null check (price > 0),
  archived_at timestamptz,
  primary key (tenant_id, id)
);
-- Un código se puede volver a usar cuando el producto anterior se archivó.
create unique index products_code_key on public.products (tenant_id, code) where archived_at is null;

create table public.product_consumption (
  tenant_id uuid not null references public.tenants,
  product_id uuid not null,
  stock_item_id uuid not null,
  qty numeric(12, 2) not null check (qty > 0),
  primary key (tenant_id, product_id, stock_item_id),
  foreign key (tenant_id, product_id) references public.products,
  foreign key (tenant_id, stock_item_id) references public.stock_items
);
create index on public.product_consumption (tenant_id, stock_item_id);

-- ───────────── Caja ─────────────

create table public.cash_sessions (
  tenant_id uuid not null references public.tenants,
  id uuid not null default gen_random_uuid(),
  opened_at timestamptz not null default now(),
  opened_by uuid references auth.users on delete set null,
  opening_amount numeric(12, 2) not null check (opening_amount >= 0),
  closed_at timestamptz,
  closed_by uuid references auth.users on delete set null,
  counted_amount numeric(12, 2) check (counted_amount >= 0),
  expected_amount numeric(12, 2),
  difference numeric(12, 2) generated always as (counted_amount - expected_amount) stored,
  note text not null default '',
  -- Copia del resumen al cerrar: no cambia aunque después cambien los datos.
  summary jsonb,
  primary key (tenant_id, id),
  check ((closed_at is null) = (counted_amount is null)),
  check ((closed_at is null) = (expected_amount is null)),
  check ((closed_at is null) = (summary is null))
);
create unique index cash_sessions_one_open on public.cash_sessions (tenant_id) where closed_at is null;
create index on public.cash_sessions (tenant_id, opened_at desc);

-- ───────────── Pedidos y cobros ─────────────

create table public.orders (
  tenant_id uuid not null references public.tenants,
  -- Lo genera el dispositivo: reintentar un envío no duplica el pedido.
  id uuid not null,
  day date not null,
  number integer not null check (number > 0),
  type text not null check (type in ('delivery', 'salon')),
  ref text not null check (btrim(ref) <> ''),
  note text not null default '',
  status text not null default 'pendiente' check (status in ('pendiente', 'proceso', 'entregado')),
  total numeric(12, 2) not null check (total >= 0),
  -- Medio previsto o usado. Null = todavía no se sabe.
  payment_method text check (payment_method in ('efectivo', 'transferencia', 'qr', 'debito', 'credito')),
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users on delete set null,
  delivered_at timestamptz,
  canceled_at timestamptz,
  canceled_by uuid references auth.users on delete set null,
  primary key (tenant_id, id),
  unique (tenant_id, day, number),
  check (paid_at is null or payment_method is not null),
  check ((status = 'entregado') = (delivered_at is not null))
);
create index on public.orders (tenant_id, created_at desc);
create index orders_active on public.orders (tenant_id, created_at) where status <> 'entregado' and canceled_at is null;
create index orders_owed on public.orders (tenant_id, created_at) where paid_at is null and canceled_at is null;

-- Nombre y precio se copian al vender: cambiar el catálogo no altera pedidos viejos.
create table public.order_items (
  tenant_id uuid not null references public.tenants,
  order_id uuid not null,
  position integer not null,
  product_id uuid not null,
  code text not null,
  name text not null,
  price numeric(12, 2) not null,
  qty integer not null check (qty between 1 and 999),
  primary key (tenant_id, order_id, position),
  foreign key (tenant_id, order_id) references public.orders,
  foreign key (tenant_id, product_id) references public.products
);
create index on public.order_items (tenant_id, product_id);

-- Lo que realmente se descontó del stock, para devolverlo si se cancela.
create table public.order_consumption (
  tenant_id uuid not null references public.tenants,
  order_id uuid not null,
  stock_item_id uuid not null,
  qty numeric(12, 2) not null check (qty > 0),
  primary key (tenant_id, order_id, stock_item_id),
  foreign key (tenant_id, order_id) references public.orders,
  foreign key (tenant_id, stock_item_id) references public.stock_items
);
create index on public.order_consumption (tenant_id, stock_item_id);

-- Libro de cobros: nunca se edita. Una devolución es otra fila, en negativo.
create table public.payments (
  tenant_id uuid not null references public.tenants,
  id uuid not null default gen_random_uuid(),
  order_id uuid not null,
  -- Null = se cobró sin caja abierta. El cierre lo informa aparte.
  cash_session_id uuid,
  method text not null check (method in ('efectivo', 'transferencia', 'qr', 'debito', 'credito')),
  amount numeric(12, 2) not null check (amount <> 0),
  -- Hora real, no la del inicio de la transacción: pudo esperar a que terminara un cierre.
  created_at timestamptz not null default clock_timestamp(),
  created_by uuid references auth.users on delete set null,
  primary key (tenant_id, id),
  foreign key (tenant_id, order_id) references public.orders,
  foreign key (tenant_id, cash_session_id) references public.cash_sessions
);
create index on public.payments (tenant_id, order_id);
create index on public.payments (tenant_id, cash_session_id);
create index on public.payments (tenant_id, created_at);

-- ───────────── Personal ─────────────

create table public.employees (
  tenant_id uuid not null references public.tenants,
  id uuid not null default gen_random_uuid(),
  name text not null check (btrim(name) <> ''),
  weekly_salary numeric(12, 2) not null check (weekly_salary > 0),
  archived_at timestamptz,
  primary key (tenant_id, id)
);

create table public.week_closures (
  tenant_id uuid not null references public.tenants,
  id uuid not null default gen_random_uuid(),
  week_start date not null check (extract(isodow from week_start) = 1),
  closed_at timestamptz not null default now(),
  closed_by uuid references auth.users on delete set null,
  total_paid numeric(12, 2) not null check (total_paid >= 0),
  -- Copia de sueldos y adelantos por empleado al liquidar.
  lines jsonb not null,
  primary key (tenant_id, id),
  unique (tenant_id, week_start)
);

create table public.advances (
  tenant_id uuid not null references public.tenants,
  id uuid not null default gen_random_uuid(),
  employee_id uuid not null,
  amount numeric(12, 2) not null check (amount > 0),
  date date not null,
  note text not null default '',
  -- "caja" descuenta del efectivo esperado; los otros no.
  source text not null check (source in ('caja', 'transferencia', 'otro')),
  week_closure_id uuid,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users on delete set null,
  voided_at timestamptz,
  voided_by uuid references auth.users on delete set null,
  primary key (tenant_id, id),
  foreign key (tenant_id, employee_id) references public.employees,
  foreign key (tenant_id, week_closure_id) references public.week_closures
);
create index on public.advances (tenant_id, employee_id);
create index on public.advances (tenant_id, week_closure_id);
create index advances_open on public.advances (tenant_id, date) where week_closure_id is null and voided_at is null;

-- Todo lo que mueve efectivo y no es un cobro. Positivo entra, negativo sale.
create table public.cash_movements (
  tenant_id uuid not null references public.tenants,
  id uuid not null default gen_random_uuid(),
  cash_session_id uuid not null,
  kind text not null check (kind in ('ingreso', 'gasto', 'retiro', 'adelanto', 'sueldo')),
  amount numeric(12, 2) not null check (amount <> 0),
  note text not null default '',
  advance_id uuid,
  week_closure_id uuid,
  created_at timestamptz not null default now(),
  created_by uuid references auth.users on delete set null,
  primary key (tenant_id, id),
  foreign key (tenant_id, cash_session_id) references public.cash_sessions,
  foreign key (tenant_id, advance_id) references public.advances,
  foreign key (tenant_id, week_closure_id) references public.week_closures,
  -- Un adelanto anulado vuelve a la caja en positivo; el resto tiene signo fijo.
  check (case kind when 'ingreso' then amount > 0 when 'adelanto' then true else amount < 0 end),
  check ((kind = 'adelanto') = (advance_id is not null)),
  check ((kind = 'sueldo') = (week_closure_id is not null))
);
create index on public.cash_movements (tenant_id, cash_session_id);
create index on public.cash_movements (tenant_id, advance_id);
create index on public.cash_movements (tenant_id, week_closure_id);

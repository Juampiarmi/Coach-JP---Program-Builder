-- Única vía de escritura. Cada función valida el rol, filtra todo por tenant y
-- corre en una transacción: se guarda completa o no se guarda nada.

-- ───────────── Uso interno ─────────────

create function private.require_role(p_tenant uuid, p_roles text[] default array['owner', 'manager', 'staff'])
returns void language plpgsql stable set search_path = '' as $$
begin
  if not exists (select 1 from private.my_tenants(p_roles) t where t = p_tenant) then
    raise exception 'No tenés permiso para hacer esto en este local.' using errcode = '42501';
  end if;
end $$;

/** Fecha de hoy según el huso horario del local. */
create function private.today(p_tenant uuid)
returns date language sql stable set search_path = '' as $$
  select (now() at time zone t.timezone)::date from public.tenants t where t.id = p_tenant;
$$;

/** Pone en fila las operaciones de un mismo local que no pueden cruzarse. No frena a otros locales. */
create function private.lock_tenant(p_tenant uuid)
returns void language sql set search_path = '' as $$
  select 1 from public.tenants where id = p_tenant for no key update;
$$;

/** Caja abierta, o null. El bloqueo hace que un cierre en curso espere a que termine este cobro. */
create function private.open_session(p_tenant uuid)
returns uuid language plpgsql set search_path = '' as $$
declare v_id uuid;
begin
  select id into v_id from public.cash_sessions where tenant_id = p_tenant and closed_at is null for share;
  return v_id;
end $$;

create function private.require_open_session(p_tenant uuid)
returns uuid language plpgsql set search_path = '' as $$
declare v_id uuid := private.open_session(p_tenant);
begin
  if v_id is null then
    raise exception 'No hay una caja abierta. Abrila para registrar movimientos de efectivo.';
  end if;
  return v_id;
end $$;

create function private.lock_order(p_tenant uuid, p_order uuid)
returns public.orders language plpgsql set search_path = '' as $$
declare v_order public.orders;
begin
  select * into v_order from public.orders where tenant_id = p_tenant and id = p_order for update;
  if not found then raise exception 'No se encontró el pedido.'; end if;
  return v_order;
end $$;

create function private.record_payment(p_tenant uuid, p_order uuid, p_method text, p_amount numeric)
returns void language sql set search_path = '' as $$
  insert into public.payments (tenant_id, order_id, cash_session_id, method, amount, created_by)
  values (p_tenant, p_order, private.open_session(p_tenant), p_method, p_amount, auth.uid());
$$;

-- ───────────── Pedidos ─────────────

/** p_items: [{"product_id": uuid, "qty": 2}]. El precio sale de la base, no del dispositivo. */
create function public.create_order(
  p_tenant uuid, p_id uuid, p_type text, p_ref text, p_items jsonb,
  p_note text default '', p_method text default null, p_paid boolean default false
) returns public.orders language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders;
  v_day date;
  v_need record;
  v_take numeric;
begin
  perform private.require_role(p_tenant);
  if p_paid and p_method is null then raise exception 'Elegí con qué medio pagó.'; end if;
  if jsonb_typeof(p_items) is distinct from 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'El pedido no tiene productos.';
  end if;

  perform private.lock_tenant(p_tenant);
  select * into v_order from public.orders where tenant_id = p_tenant and id = p_id;
  if found then return v_order; end if; -- Reintento de un envío que ya había llegado.

  if exists (
    select 1 from jsonb_to_recordset(p_items) as i (product_id uuid, qty integer)
    left join public.products p on p.tenant_id = p_tenant and p.id = i.product_id and p.archived_at is null
    where p.id is null or i.qty is null or i.qty < 1
  ) then
    raise exception 'Hay un producto que ya no está en el catálogo o una cantidad inválida.';
  end if;

  v_day := private.today(p_tenant);
  insert into public.orders (tenant_id, id, day, number, type, ref, note, total, payment_method, created_by)
  select p_tenant, p_id, v_day,
    (select coalesce(max(o.number), 0) + 1 from public.orders o where o.tenant_id = p_tenant and o.day = v_day),
    p_type, btrim(p_ref), btrim(coalesce(p_note, '')), sum(p.price * i.qty), p_method, auth.uid()
  from jsonb_to_recordset(p_items) as i (product_id uuid, qty integer)
  join public.products p on p.tenant_id = p_tenant and p.id = i.product_id;

  insert into public.order_items (tenant_id, order_id, position, product_id, code, name, price, qty)
  select p_tenant, p_id, row_number() over (order by i.position), p.id, p.code, p.name, p.price, i.qty
  from (
    select (e.item ->> 'product_id')::uuid as product_id, sum((e.item ->> 'qty')::integer) as qty, min(e.position) as position
    from jsonb_array_elements(p_items) with ordinality as e (item, position)
    group by 1
  ) i
  join public.products p on p.tenant_id = p_tenant and p.id = i.product_id;

  if p_type = 'delivery' then
    for v_need in
      select c.stock_item_id, sum(c.qty * i.qty) as qty
      from public.order_items i
      join public.product_consumption c on c.tenant_id = i.tenant_id and c.product_id = i.product_id
      where i.tenant_id = p_tenant and i.order_id = p_id
      group by c.stock_item_id order by c.stock_item_id
    loop
      -- Si no alcanza se descuenta lo que hay: la falta de vasos no frena la venta.
      select least(s.qty, v_need.qty) into v_take from public.stock_items s
      where s.tenant_id = p_tenant and s.id = v_need.stock_item_id for update;
      continue when v_take = 0;
      update public.stock_items set qty = qty - v_take where tenant_id = p_tenant and id = v_need.stock_item_id;
      insert into public.order_consumption values (p_tenant, p_id, v_need.stock_item_id, v_take);
    end loop;
  end if;

  if p_paid then return public.pay_order(p_tenant, p_id, p_method); end if;
  select * into v_order from public.orders where tenant_id = p_tenant and id = p_id;
  return v_order;
end $$;

create function public.set_order_status(p_tenant uuid, p_order uuid, p_status text)
returns public.orders language plpgsql security definer set search_path = '' as $$
declare v_order public.orders;
begin
  perform private.require_role(p_tenant);
  v_order := private.lock_order(p_tenant, p_order);
  if v_order.canceled_at is not null then raise exception 'El pedido está cancelado.'; end if;
  update public.orders
  set status = p_status, delivered_at = case when p_status = 'entregado' then coalesce(delivered_at, now()) end
  where tenant_id = p_tenant and id = p_order returning * into v_order;
  return v_order;
end $$;

/** Si ya estaba pagado no hace nada: dos dispositivos no cobran dos veces y vale el primero. */
create function public.pay_order(p_tenant uuid, p_order uuid, p_method text)
returns public.orders language plpgsql security definer set search_path = '' as $$
declare v_order public.orders;
begin
  perform private.require_role(p_tenant);
  if p_method is null then raise exception 'Elegí con qué medio pagó.'; end if;
  v_order := private.lock_order(p_tenant, p_order);
  if v_order.canceled_at is not null then raise exception 'El pedido está cancelado.'; end if;
  if v_order.paid_at is not null then return v_order; end if;
  perform private.record_payment(p_tenant, p_order, p_method, v_order.total);
  update public.orders set paid_at = now(), payment_method = p_method
  where tenant_id = p_tenant and id = p_order returning * into v_order;
  return v_order;
end $$;

/** Vuelve a "Debe". Es una devolución: solo owner y manager, o el staff podría así cancelar un pagado.
    La devolución entra en la caja abierta ahora, no en la del cobro original. */
create function public.unpay_order(p_tenant uuid, p_order uuid)
returns public.orders language plpgsql security definer set search_path = '' as $$
declare v_order public.orders;
begin
  perform private.require_role(p_tenant, array['owner', 'manager']);
  v_order := private.lock_order(p_tenant, p_order);
  if v_order.paid_at is null then return v_order; end if;
  perform private.record_payment(p_tenant, p_order, v_order.payment_method, -v_order.total);
  update public.orders set paid_at = null
  where tenant_id = p_tenant and id = p_order returning * into v_order;
  return v_order;
end $$;

/** Corrige el medio de pago. Si ya estaba cobrado, pasa el importe de un medio al otro,
    y eso es solo de owner y manager: cambia el efectivo que tiene que haber en la caja. */
create function public.set_payment_method(p_tenant uuid, p_order uuid, p_method text)
returns public.orders language plpgsql security definer set search_path = '' as $$
declare v_order public.orders;
begin
  perform private.require_role(p_tenant);
  v_order := private.lock_order(p_tenant, p_order);
  if v_order.canceled_at is not null then raise exception 'El pedido está cancelado.'; end if;
  if v_order.payment_method is not distinct from p_method then return v_order; end if;
  if v_order.paid_at is not null then
    if not exists (select 1 from private.my_tenants(array['owner', 'manager']) t where t = p_tenant) then
      raise exception 'El pedido está pagado. Solo el encargado o el dueño puede cambiar el medio de pago.' using errcode = '42501';
    end if;
    if p_method is null then raise exception 'El pedido está pagado. Marcalo como Debe para dejarlo sin medio de pago.'; end if;
    perform private.record_payment(p_tenant, p_order, v_order.payment_method, -v_order.total);
    perform private.record_payment(p_tenant, p_order, p_method, v_order.total);
  end if;
  update public.orders set payment_method = p_method
  where tenant_id = p_tenant and id = p_order returning * into v_order;
  return v_order;
end $$;

/** No borra: queda quién y cuándo. Devuelve el cobro y, si no se había empezado, los descartables.
    El staff solo cancela pedidos sin pagar. */
create function public.cancel_order(p_tenant uuid, p_order uuid)
returns public.orders language plpgsql security definer set search_path = '' as $$
declare
  v_order public.orders;
  v_used record;
begin
  perform private.require_role(p_tenant);
  v_order := private.lock_order(p_tenant, p_order);
  if v_order.canceled_at is not null then return v_order; end if;
  -- Se mira con el pedido ya bloqueado: un cobro simultáneo no se puede colar.
  if v_order.paid_at is not null
    and not exists (select 1 from private.my_tenants(array['owner', 'manager']) t where t = p_tenant) then
    raise exception 'El pedido está pagado. Solo el encargado o el dueño puede cancelarlo.' using errcode = '42501';
  end if;
  if v_order.status = 'pendiente' then
    for v_used in
      select stock_item_id, qty from public.order_consumption
      where tenant_id = p_tenant and order_id = p_order order by stock_item_id
    loop
      update public.stock_items set qty = qty + v_used.qty where tenant_id = p_tenant and id = v_used.stock_item_id;
    end loop;
  end if;
  if v_order.paid_at is not null then
    perform private.record_payment(p_tenant, p_order, v_order.payment_method, -v_order.total);
  end if;
  update public.orders set canceled_at = now(), canceled_by = auth.uid(), paid_at = null
  where tenant_id = p_tenant and id = p_order returning * into v_order;
  return v_order;
end $$;

-- ───────────── Catálogo y stock ─────────────

/** p_consumes: [{"stock_item_id": uuid, "qty": 1}]. Reemplaza la lista completa. */
create function public.save_product(
  p_tenant uuid, p_id uuid, p_code text, p_name text, p_category text, p_price numeric, p_consumes jsonb default '[]'
) returns public.products language plpgsql security definer set search_path = '' as $$
declare v_product public.products;
begin
  perform private.require_role(p_tenant, array['owner', 'manager']);
  begin
    insert into public.products (tenant_id, id, code, name, category, price)
    values (p_tenant, p_id, upper(btrim(p_code)), btrim(p_name), btrim(p_category), p_price)
    on conflict (tenant_id, id) do update
    set code = excluded.code, name = excluded.name, category = excluded.category, price = excluded.price
    returning * into v_product;
  exception when unique_violation then
    raise exception 'Ese código ya lo usa otro producto.';
  end;
  delete from public.product_consumption where tenant_id = p_tenant and product_id = p_id;
  insert into public.product_consumption (tenant_id, product_id, stock_item_id, qty)
  select p_tenant, p_id, c.stock_item_id, c.qty
  from jsonb_to_recordset(p_consumes) as c (stock_item_id uuid, qty numeric);
  return v_product;
end $$;

create function public.archive_product(p_tenant uuid, p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_role(p_tenant, array['owner', 'manager']);
  update public.products set archived_at = coalesce(archived_at, now()) where tenant_id = p_tenant and id = p_id;
end $$;

/** p_qty null = no tocar la cantidad, para no pisar lo que se vendió mientras se editaba. */
create function public.save_stock_item(
  p_tenant uuid, p_id uuid, p_name text, p_unit text, p_min numeric, p_pack numeric, p_qty numeric default null
) returns public.stock_items language plpgsql security definer set search_path = '' as $$
declare v_item public.stock_items;
begin
  perform private.require_role(p_tenant, array['owner', 'manager']);
  insert into public.stock_items as s (tenant_id, id, name, unit, min_qty, pack, qty)
  values (p_tenant, p_id, btrim(p_name), btrim(p_unit), p_min, p_pack, coalesce(p_qty, 0))
  on conflict (tenant_id, id) do update
  set name = excluded.name, unit = excluded.unit, min_qty = excluded.min_qty, pack = excluded.pack,
    qty = coalesce(p_qty, s.qty)
  returning * into v_item;
  return v_item;
end $$;

/** Suma o resta. Nunca baja de cero. */
create function public.adjust_stock(p_tenant uuid, p_id uuid, p_delta numeric)
returns public.stock_items language plpgsql security definer set search_path = '' as $$
declare v_item public.stock_items;
begin
  perform private.require_role(p_tenant);
  update public.stock_items set qty = greatest(0, qty + p_delta)
  where tenant_id = p_tenant and id = p_id returning * into v_item;
  if not found then raise exception 'No se encontró el insumo.'; end if;
  return v_item;
end $$;

create function public.archive_stock_item(p_tenant uuid, p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_role(p_tenant, array['owner', 'manager']);
  delete from public.product_consumption where tenant_id = p_tenant and stock_item_id = p_id;
  update public.stock_items set archived_at = coalesce(archived_at, now()) where tenant_id = p_tenant and id = p_id;
end $$;

-- ───────────── Personal ─────────────

create function public.save_employee(p_tenant uuid, p_id uuid, p_name text, p_weekly_salary numeric)
returns public.employees language plpgsql security definer set search_path = '' as $$
declare v_employee public.employees;
begin
  perform private.require_role(p_tenant, array['owner', 'manager']);
  insert into public.employees (tenant_id, id, name, weekly_salary)
  values (p_tenant, p_id, btrim(p_name), p_weekly_salary)
  on conflict (tenant_id, id) do update set name = excluded.name, weekly_salary = excluded.weekly_salary
  returning * into v_employee;
  return v_employee;
end $$;

create function public.archive_employee(p_tenant uuid, p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  perform private.require_role(p_tenant, array['owner', 'manager']);
  perform private.lock_tenant(p_tenant);
  if exists (
    select 1 from public.advances
    where tenant_id = p_tenant and employee_id = p_id and week_closure_id is null and voided_at is null
  ) then
    raise exception 'Tiene adelantos sin liquidar. Cerrá la semana o anulalos primero.';
  end if;
  update public.employees set archived_at = coalesce(archived_at, now()) where tenant_id = p_tenant and id = p_id;
end $$;

/** p_source: 'caja' exige una caja abierta y descuenta del efectivo. */
create function public.add_advance(
  p_tenant uuid, p_id uuid, p_employee uuid, p_amount numeric, p_date date, p_source text, p_note text default ''
) returns public.advances language plpgsql security definer set search_path = '' as $$
declare v_advance public.advances;
begin
  perform private.require_role(p_tenant, array['owner', 'manager']);
  perform private.lock_tenant(p_tenant);
  select * into v_advance from public.advances where tenant_id = p_tenant and id = p_id;
  if found then return v_advance; end if;
  if p_date > private.today(p_tenant) then raise exception 'La fecha no puede ser futura.'; end if;
  if not exists (select 1 from public.employees where tenant_id = p_tenant and id = p_employee and archived_at is null) then
    raise exception 'No se encontró el empleado.';
  end if;
  insert into public.advances (tenant_id, id, employee_id, amount, date, source, note, created_by)
  values (p_tenant, p_id, p_employee, p_amount, p_date, p_source, btrim(coalesce(p_note, '')), auth.uid())
  returning * into v_advance;
  if p_source = 'caja' then
    insert into public.cash_movements (tenant_id, cash_session_id, kind, amount, note, advance_id, created_by)
    values (p_tenant, private.require_open_session(p_tenant), 'adelanto', -v_advance.amount, v_advance.note, p_id, auth.uid());
  end if;
  return v_advance;
end $$;

create function public.void_advance(p_tenant uuid, p_id uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare v_advance public.advances;
begin
  perform private.require_role(p_tenant, array['owner', 'manager']);
  perform private.lock_tenant(p_tenant);
  select * into v_advance from public.advances where tenant_id = p_tenant and id = p_id;
  if not found then raise exception 'No se encontró el adelanto.'; end if;
  if v_advance.voided_at is not null then return; end if;
  if v_advance.week_closure_id is not null then raise exception 'Esa semana ya está liquidada.'; end if;
  update public.advances set voided_at = now(), voided_by = auth.uid() where tenant_id = p_tenant and id = p_id;
  if v_advance.source = 'caja' then
    insert into public.cash_movements (tenant_id, cash_session_id, kind, amount, note, advance_id, created_by)
    values (p_tenant, private.require_open_session(p_tenant), 'adelanto', v_advance.amount, 'Adelanto anulado', p_id, auth.uid());
  end if;
end $$;

/** Liquida la semana que empieza el lunes p_week_start. Una sola vez por semana: repetir devuelve la misma. */
create function public.close_week(p_tenant uuid, p_week_start date, p_from_cash boolean)
returns public.week_closures language plpgsql security definer set search_path = '' as $$
declare
  v_closure public.week_closures;
  v_lines jsonb;
  v_total numeric;
begin
  perform private.require_role(p_tenant, array['owner', 'manager']);
  perform private.lock_tenant(p_tenant);
  select * into v_closure from public.week_closures where tenant_id = p_tenant and week_start = p_week_start;
  if found then return v_closure; end if;
  if p_week_start > private.today(p_tenant) then raise exception 'Esa semana todavía no empezó.'; end if;

  select jsonb_agg(jsonb_build_object('employee_id', e.id, 'name', e.name, 'salary', e.weekly_salary, 'advances', a.list) order by e.name),
    sum(greatest(0, e.weekly_salary - a.total))
  into v_lines, v_total
  from public.employees e
  cross join lateral (
    select coalesce(sum(x.amount), 0) as total,
      coalesce(jsonb_agg(jsonb_build_object('id', x.id, 'amount', x.amount, 'date', x.date, 'note', x.note, 'source', x.source)
        order by x.date, x.created_at), '[]') as list
    from public.advances x
    where x.tenant_id = e.tenant_id and x.employee_id = e.id
      and x.week_closure_id is null and x.voided_at is null and x.date < p_week_start + 7
  ) a
  where e.tenant_id = p_tenant and e.archived_at is null;
  if v_lines is null then raise exception 'No hay empleados para liquidar.'; end if;

  insert into public.week_closures (tenant_id, week_start, closed_by, total_paid, lines)
  values (p_tenant, p_week_start, auth.uid(), v_total, v_lines) returning * into v_closure;
  update public.advances set week_closure_id = v_closure.id
  where tenant_id = p_tenant and week_closure_id is null and voided_at is null and date < p_week_start + 7;
  if p_from_cash and v_total > 0 then
    insert into public.cash_movements (tenant_id, cash_session_id, kind, amount, note, week_closure_id, created_by)
    values (p_tenant, private.require_open_session(p_tenant), 'sueldo', -v_total, 'Pago de la semana', v_closure.id, auth.uid());
  end if;
  return v_closure;
end $$;

-- ───────────── Caja ─────────────

/**
 * Efectivo esperado = fondo + cobros en efectivo + movimientos (cada uno con su signo).
 * Los demás medios se informan para comparar con el banco, pero no suman al efectivo.
 */
create function private.cash_summary(p_tenant uuid, p_session uuid)
returns jsonb language sql stable set search_path = '' as $$
  with s as (
    select * from public.cash_sessions where tenant_id = p_tenant and id = p_session
  ), methods as (
    select m.method, coalesce(sum(p.amount), 0) as total
    from unnest(array['efectivo', 'transferencia', 'qr', 'debito', 'credito']) as m (method)
    left join public.payments p on p.tenant_id = p_tenant and p.cash_session_id = p_session and p.method = m.method
    group by m.method
  ), movements as (
    select k.kind, coalesce(sum(c.amount), 0) as total
    from unnest(array['ingreso', 'gasto', 'retiro', 'adelanto', 'sueldo']) as k (kind)
    left join public.cash_movements c on c.tenant_id = p_tenant and c.cash_session_id = p_session and c.kind = k.kind
    group by k.kind
  ), staff as (
    -- Adelantos del turno por empleado. Los que no salieron de la caja se muestran, pero no descuentan.
    select e.name,
      coalesce(sum(a.amount) filter (where a.source = 'caja'), 0) as cash,
      coalesce(sum(a.amount) filter (where a.source <> 'caja'), 0) as other
    from s
    join public.advances a on a.tenant_id = p_tenant and a.voided_at is null
      and a.created_at >= s.opened_at and a.created_at <= coalesce(s.closed_at, now())
    join public.employees e on e.tenant_id = a.tenant_id and e.id = a.employee_id
    group by e.id, e.name
  ), previous as (
    select max(c.closed_at) as closed_at from public.cash_sessions c, s
    where c.tenant_id = p_tenant and c.closed_at <= s.opened_at
  )
  select jsonb_build_object(
    'opening', s.opening_amount,
    'payments', (select jsonb_object_agg(method, total) from methods),
    'movements', (select jsonb_object_agg(kind, total) from movements),
    'advances', (select coalesce(jsonb_agg(jsonb_build_object('employee', name, 'cash', cash, 'other', other) order by name), '[]') from staff),
    'expected_cash', s.opening_amount + (select total from methods where method = 'efectivo') + (select sum(total) from movements),
    'owed', (select coalesce(sum(total), 0) from public.orders where tenant_id = p_tenant and paid_at is null and canceled_at is null),
    -- Cobros hechos sin caja abierta desde el cierre anterior (como mucho, 24 h antes de abrir). No suman.
    'paid_before_opening', (
      select coalesce(sum(p.amount), 0) from public.payments p, previous
      where p.tenant_id = p_tenant and p.cash_session_id is null
        and p.created_at > greatest(previous.closed_at, s.opened_at - interval '24 hours')
    )
  ) from s;
$$;

create function public.open_cash(p_tenant uuid, p_id uuid, p_opening numeric)
returns public.cash_sessions language plpgsql security definer set search_path = '' as $$
declare v_session public.cash_sessions;
begin
  perform private.require_role(p_tenant, array['owner', 'manager']);
  perform private.lock_tenant(p_tenant);
  select * into v_session from public.cash_sessions where tenant_id = p_tenant and id = p_id;
  if found then return v_session; end if;
  if exists (select 1 from public.cash_sessions where tenant_id = p_tenant and closed_at is null) then
    raise exception 'Ya hay una caja abierta.';
  end if;
  insert into public.cash_sessions (tenant_id, id, opening_amount, opened_by)
  values (p_tenant, p_id, p_opening, auth.uid()) returning * into v_session;
  return v_session;
end $$;

/** p_amount siempre positivo: el signo lo pone el tipo. */
create function public.add_cash_movement(p_tenant uuid, p_id uuid, p_kind text, p_amount numeric, p_note text default '')
returns public.cash_movements language plpgsql security definer set search_path = '' as $$
declare v_movement public.cash_movements;
begin
  perform private.require_role(p_tenant, array['owner', 'manager']);
  perform private.lock_tenant(p_tenant);
  select * into v_movement from public.cash_movements where tenant_id = p_tenant and id = p_id;
  if found then return v_movement; end if;
  if p_kind is null or p_kind not in ('ingreso', 'gasto', 'retiro') then raise exception 'Tipo de movimiento inválido.'; end if;
  if p_amount is null or p_amount <= 0 then raise exception 'El monto tiene que ser mayor a cero.'; end if;
  insert into public.cash_movements (tenant_id, id, cash_session_id, kind, amount, note, created_by)
  values (p_tenant, p_id, private.require_open_session(p_tenant), p_kind,
    case when p_kind = 'ingreso' then p_amount else -p_amount end, btrim(coalesce(p_note, '')), auth.uid())
  returning * into v_movement;
  return v_movement;
end $$;

/** Resumen de una caja. Si está cerrada, devuelve la copia guardada al cerrar. */
create function public.cash_summary(p_tenant uuid, p_session uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare v_summary jsonb;
begin
  perform private.require_role(p_tenant, array['owner', 'manager']);
  select coalesce(summary, private.cash_summary(p_tenant, id)) into v_summary
  from public.cash_sessions where tenant_id = p_tenant and id = p_session;
  if not found then raise exception 'No se encontró la caja.'; end if;
  return v_summary;
end $$;

/** Cierra y congela el resumen. Si el efectivo no coincide, exige una nota. */
create function public.close_cash(p_tenant uuid, p_session uuid, p_counted numeric, p_note text default '')
returns public.cash_sessions language plpgsql security definer set search_path = '' as $$
declare
  v_session public.cash_sessions;
  v_summary jsonb;
  v_expected numeric;
begin
  perform private.require_role(p_tenant, array['owner', 'manager']);
  if p_counted is null then raise exception 'Contá el efectivo antes de cerrar.'; end if;
  -- Espera a los cobros en curso; los que lleguen después ya no ven esta caja abierta.
  select * into v_session from public.cash_sessions where tenant_id = p_tenant and id = p_session for update;
  if not found then raise exception 'No se encontró la caja.'; end if;
  if v_session.closed_at is not null then return v_session; end if;

  v_summary := private.cash_summary(p_tenant, p_session);
  v_expected := (v_summary ->> 'expected_cash')::numeric;
  if p_counted <> v_expected and btrim(coalesce(p_note, '')) = '' then
    raise exception 'La caja no coincide. Escribí una nota con el motivo.';
  end if;
  update public.cash_sessions
  set closed_at = clock_timestamp(), closed_by = auth.uid(), counted_amount = p_counted,
    expected_amount = v_expected, note = btrim(coalesce(p_note, '')), summary = v_summary
  where tenant_id = p_tenant and id = p_session returning * into v_session;
  return v_session;
end $$;

-- ───────────── Alta de locales (solo Seven Tangos) ─────────────

create function public.create_tenant(p_slug text, p_name text, p_owner uuid)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  insert into public.tenants (slug, name) values (p_slug, p_name) returning id into v_id;
  insert into public.tenant_members (tenant_id, user_id, role) values (v_id, p_owner, 'owner');
  return v_id;
end $$;

-- ───────────── Permisos de ejecución ─────────────

-- Supabase deja ejecutar cualquier función nueva a anon: se quita y se da solo lo necesario.
revoke all on all functions in schema private from public, anon, authenticated;
grant execute on function private.my_tenants(text[]) to authenticated;

do $$
declare f record;
begin
  for f in
    select p.oid::regprocedure as signature, p.proname from pg_proc p
    where p.pronamespace = 'public'::regnamespace and p.proname = any (array[
      'create_order', 'set_order_status', 'pay_order', 'unpay_order', 'set_payment_method', 'cancel_order',
      'save_product', 'archive_product', 'save_stock_item', 'adjust_stock', 'archive_stock_item',
      'save_employee', 'archive_employee', 'add_advance', 'void_advance', 'close_week',
      'open_cash', 'add_cash_movement', 'cash_summary', 'close_cash', 'create_tenant'
    ])
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.signature);
    execute format('grant execute on function %s to %I', f.signature,
      case when f.proname = 'create_tenant' then 'service_role' else 'authenticated' end);
  end loop;
end $$;

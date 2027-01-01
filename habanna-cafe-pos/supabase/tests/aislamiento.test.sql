-- Un local no puede leer, escribir ni referenciar nada de otro.
-- Recorre el esquema: una tabla o función nueva queda cubierta sin tocar este archivo.
begin;
select no_plan();

insert into auth.users (id) values
  ('a0000000-0000-4000-8000-000000000001'), ('b0000000-0000-4000-8000-000000000001'), ('d0000000-0000-4000-8000-000000000001');

-- Mismos datos en los dos locales, cargados por su propio dueño. Los ids empiezan con a… o b….
create temp table ids (t text primary key, tenant uuid);
grant select on ids to public;
insert into ids values
  ('a', public.create_tenant('local-a', 'Local A', 'a0000000-0000-4000-8000-000000000001')),
  ('b', public.create_tenant('local-b', 'Local B', 'b0000000-0000-4000-8000-000000000001'));

set local role authenticated;
do $$
declare
  k text; v uuid; pre text;
begin
  foreach k in array array['a', 'b'] loop
    select tenant into v from ids where t = k;
    pre := k || '0000000-0000-4000-8000-0000000000';
    perform set_config('request.jwt.claims', json_build_object('sub', pre || '01')::text, true);
    perform public.save_stock_item(v, (pre || '10')::uuid, 'Vasos', 'u', 5, 50, 100);
    perform public.save_product(v, (pre || '20')::uuid, 'COR', 'Cortado', 'Café', 3000,
      jsonb_build_array(jsonb_build_object('stock_item_id', pre || '10', 'qty', 1)));
    perform public.open_cash(v, (pre || '30')::uuid, 1000);
    perform public.create_order(v, (pre || '40')::uuid, 'delivery', 'Marta',
      jsonb_build_array(jsonb_build_object('product_id', pre || '20', 'qty', 2)), '', 'efectivo', true);
    perform public.save_employee(v, (pre || '50')::uuid, 'Lucía', 180000);
    perform public.add_advance(v, (pre || '60')::uuid, (pre || '50')::uuid, 500, current_date - 14, 'caja');
    perform public.close_week(v, date_trunc('week', current_date - 7)::date, false);
    perform public.add_advance(v, (pre || '61')::uuid, (pre || '50')::uuid, 700, current_date - 1, 'caja');
  end loop;
end $$;
reset role;

-- Huella de todo lo del local B, para confirmar al final que ningún intento lo cambió.
create function pg_temp.huella_b() returns text language plpgsql as $$
declare r record; h text; acc text := '';
begin
  for r in select c.relname from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r' order by 1 loop
    execute format('select md5(coalesce(string_agg(x::text, %L order by x::text), %L)) from public.%I x where %I = (select tenant from ids where t = %L)',
      '|', '', r.relname, case r.relname when 'tenants' then 'id' else 'tenant_id' end, 'b') into h;
    acc := acc || r.relname || h;
  end loop;
  return acc;
end $$;
create temp table antes as select pg_temp.huella_b() as h;

-- ───── Estructura ─────
select ok(c.relrowsecurity, 'RLS activo en ' || c.relname)
from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r';

select ok(not has_table_privilege(r, c.oid, 'insert, update, delete, truncate'), r || ' no escribe directo en ' || c.relname)
from pg_class c, unnest(array['anon', 'authenticated']) r where c.relnamespace = 'public'::regnamespace and c.relkind = 'r';

select ok(not has_table_privilege('anon', c.oid, 'select'), 'anon no lee ' || c.relname)
from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r';

select ok(not has_function_privilege('anon', p.oid, 'execute'), 'anon no ejecuta ' || p.proname)
from pg_proc p where p.pronamespace in ('public'::regnamespace, 'private'::regnamespace);

select ok(p.proconfig @> array['search_path=""'], 'search_path fijo en ' || p.proname)
from pg_proc p where p.pronamespace in ('public'::regnamespace, 'private'::regnamespace);

select ok(not has_function_privilege('authenticated', 'public.create_tenant(text, text, uuid)', 'execute'), 'un cliente no puede crear locales');

select ok(
  exists (select 1 from pg_attribute a where a.attrelid = f.conrelid and a.attnum = any (f.conkey) and a.attname = 'tenant_id'),
  'la clave foránea ' || f.conname || ' incluye tenant_id')
from pg_constraint f
where f.contype = 'f' and f.connamespace = 'public'::regnamespace and f.confrelid::regclass::text not in ('auth.users');

-- ───── Lectura: el dueño de A ─────
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"a0000000-0000-4000-8000-000000000001"}', true);

create function pg_temp.filas(p_table text, p_tenant uuid) returns bigint language plpgsql as $$
declare n bigint;
begin
  execute format('select count(*) from public.%I where %I = $1', p_table, case p_table when 'tenants' then 'id' else 'tenant_id' end) into n using p_tenant;
  return n;
end $$;

select cmp_ok(pg_temp.filas(c.relname, (select tenant from ids where t = 'a')), '>', 0::bigint, 'A ve lo suyo en ' || c.relname)
from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r';
select is(pg_temp.filas(c.relname, (select tenant from ids where t = 'b')), 0::bigint, 'A no ve nada de B en ' || c.relname)
from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind = 'r';

-- ───── Escritura: todas las funciones, apuntando al local B ─────
select throws_ok(
  format('select public.%I(%s)', p.proname, (
    select string_agg(case when a.n = 1 then quote_literal((select tenant from ids where t = 'b')) || '::uuid' else 'null::' || format_type(a.t, null) end, ', ' order by a.n)
    from unnest(p.proargtypes::oid[]) with ordinality a (t, n))),
  '42501', 'No tenés permiso para hacer esto en este local.', 'A no puede usar ' || p.proname || ' en B')
from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proargnames[1] = 'p_tenant';

select throws_ok('update public.orders set total = 1', '42501', null, 'update directo rechazado');
select throws_ok('delete from public.payments', '42501', null, 'delete directo rechazado');
select throws_ok($$insert into public.tenant_members values ((select tenant from ids where t = 'b'), 'a0000000-0000-4000-8000-000000000001', 'owner')$$,
  '42501', null, 'A no puede sumarse a B');

-- ───── Escritura: el local propio con ids ajenos ─────
create function pg_temp.a() returns uuid language sql as $$ select tenant from ids where t = 'a' $$;
select throws_ok($$select create_order(pg_temp.a(), gen_random_uuid(), 'salon', 'x', '[{"product_id":"b0000000-0000-4000-8000-000000000020","qty":1}]')$$,
  'P0001', null, 'no vende un producto de B');
select throws_ok($$select pay_order(pg_temp.a(), 'b0000000-0000-4000-8000-000000000040', 'qr')$$, 'P0001', 'No se encontró el pedido.', 'no cobra un pedido de B');
select throws_ok($$select unpay_order(pg_temp.a(), 'b0000000-0000-4000-8000-000000000040')$$, 'P0001', 'No se encontró el pedido.', 'no descobra un pedido de B');
select throws_ok($$select set_payment_method(pg_temp.a(), 'b0000000-0000-4000-8000-000000000040', 'qr')$$, 'P0001', 'No se encontró el pedido.', 'no cambia el medio de un pedido de B');
select throws_ok($$select set_order_status(pg_temp.a(), 'b0000000-0000-4000-8000-000000000040', 'proceso')$$, 'P0001', 'No se encontró el pedido.', 'no mueve un pedido de B');
select throws_ok($$select cancel_order(pg_temp.a(), 'b0000000-0000-4000-8000-000000000040')$$, 'P0001', 'No se encontró el pedido.', 'no cancela un pedido de B');
select throws_ok($$select adjust_stock(pg_temp.a(), 'b0000000-0000-4000-8000-000000000010', -5)$$, 'P0001', null, 'no toca el stock de B');
select throws_ok($$select save_product(pg_temp.a(), gen_random_uuid(), 'XXX', 'x', 'x', 1, '[{"stock_item_id":"b0000000-0000-4000-8000-000000000010","qty":1}]')$$,
  '23503', null, 'no asocia un insumo de B');
select throws_ok($$select add_advance(pg_temp.a(), gen_random_uuid(), 'b0000000-0000-4000-8000-000000000050', 1, current_date - 1, 'otro')$$, 'P0001', null, 'no adelanta a un empleado de B');
select throws_ok($$select void_advance(pg_temp.a(), 'b0000000-0000-4000-8000-000000000061')$$, 'P0001', null, 'no anula un adelanto de B');
select throws_ok($$select cash_summary(pg_temp.a(), 'b0000000-0000-4000-8000-000000000030')$$, 'P0001', null, 'no ve la caja de B');
select throws_ok($$select close_cash(pg_temp.a(), 'b0000000-0000-4000-8000-000000000030', 0, 'x')$$, 'P0001', null, 'no cierra la caja de B');
select lives_ok($$select archive_product(pg_temp.a(), 'b0000000-0000-4000-8000-000000000020'),
  archive_stock_item(pg_temp.a(), 'b0000000-0000-4000-8000-000000000010'), archive_employee(pg_temp.a(), 'b0000000-0000-4000-8000-000000000050')$$, 'archivar ids de B no da error (y abajo se ve que no hizo nada)');
-- El mismo id en otro local es otro registro: ni choca ni revela que existe.
select lives_ok($$select save_product(pg_temp.a(), 'b0000000-0000-4000-8000-000000000020', 'AJE', 'Ajeno', 'x', 1)$$, 'un id repetido crea un registro propio');

-- ───── Usuario sin local ─────
select set_config('request.jwt.claims', '{"sub":"d0000000-0000-4000-8000-000000000001"}', true);
select is((select count(*) from public.tenants) + (select count(*) from public.orders) + (select count(*) from public.tenant_members), 0::bigint, 'un usuario sin local no ve nada');

-- ───── Sin sesión ─────
reset role;
select set_config('request.jwt.claims', '', true);
set local role anon;
select throws_ok('select * from public.orders', '42501', null, 'sin login no se leen pedidos');
select throws_ok($$select public.adjust_stock((select tenant from ids where t = 'b'), 'b0000000-0000-4000-8000-000000000010', 1)$$, '42501', null, 'sin login no se ejecuta nada');
reset role;

-- ───── La base misma, sin RLS de por medio ─────
select throws_ok($$insert into public.payments (tenant_id, order_id, method, amount) values (pg_temp.a(), 'b0000000-0000-4000-8000-000000000040', 'qr', 1)$$,
  '23503', null, 'la clave compuesta rechaza un cobro de A sobre un pedido de B');
select throws_ok($$insert into public.advances (tenant_id, employee_id, amount, date, source) values (pg_temp.a(), 'b0000000-0000-4000-8000-000000000050', 1, current_date, 'otro')$$,
  '23503', null, 'la clave compuesta rechaza un adelanto de A a un empleado de B');

select is(pg_temp.huella_b(), (select h from antes), 'los datos de B quedaron idénticos');

-- ───── Baja de un usuario ─────
delete from public.tenant_members where user_id = 'a0000000-0000-4000-8000-000000000001';
set local role authenticated;
select set_config('request.jwt.claims', '{"sub":"a0000000-0000-4000-8000-000000000001"}', true);
select is((select count(*) from public.orders), 0::bigint, 'quien deja el equipo pierde el acceso en el momento');

reset role;
select * from finish();
rollback;

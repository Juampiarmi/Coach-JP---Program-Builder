-- Roles, pedidos, stock, personal y cierre de caja dentro de un local.
begin;
select no_plan();

insert into auth.users (id) values
  ('a0000000-0000-4000-8000-000000000001'), ('a0000000-0000-4000-8000-000000000002'), ('a0000000-0000-4000-8000-000000000003');
create temp table x as select public.create_tenant('local', 'Local', 'a0000000-0000-4000-8000-000000000001') as t;
grant select on x to public;
insert into public.tenant_members select t, 'a0000000-0000-4000-8000-000000000002', 'staff' from x;
insert into public.tenant_members select t, 'a0000000-0000-4000-8000-000000000003', 'manager' from x;

create function pg_temp.t() returns uuid language sql as $$ select t from x $$;
create function pg_temp.id(n int) returns uuid language sql as $$ select ('a0000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid $$;
create function pg_temp.items(variadic p int[]) returns jsonb language sql as $$
  select jsonb_agg(jsonb_build_object('product_id', pg_temp.id(p[i]), 'qty', p[i + 1])) from generate_series(1, array_length(p, 1), 2) i $$;
create function pg_temp.soy(n int) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', pg_temp.id(n))::text, true) $$;
create function pg_temp.stock(n int) returns numeric language sql as $$ select qty from public.stock_items where id = pg_temp.id(n) $$;
create function pg_temp.caja(n int) returns jsonb language sql as $$ select public.cash_summary(pg_temp.t(), pg_temp.id(n)) $$;

set local role authenticated;
select pg_temp.soy(1);
select public.save_stock_item(pg_temp.t(), pg_temp.id(10), 'Vasos', 'u', 5, 50, 10);
select public.save_stock_item(pg_temp.t(), pg_temp.id(11), 'Bolsas', 'u', 5, 50, 3);
select public.save_product(pg_temp.t(), pg_temp.id(20), 'COR', 'Cortado', 'Café', 3000, jsonb_build_array(jsonb_build_object('stock_item_id', pg_temp.id(10), 'qty', 1)));
select public.save_product(pg_temp.t(), pg_temp.id(21), 'TOR', 'Tortilla', 'Panadería', 1800, jsonb_build_array(jsonb_build_object('stock_item_id', pg_temp.id(11), 'qty', 1)));
select public.save_employee(pg_temp.t(), pg_temp.id(50), 'Lucía', 180000);

-- ───── Roles ─────
select pg_temp.soy(2);
select is((select count(*) from public.products), 2::bigint, 'staff ve el catálogo');
select is((select count(*) from public.employees), 0::bigint, 'staff no ve sueldos');
select is((select count(*) from public.tenant_members), 1::bigint, 'staff solo ve su propia membresía');
select throws_ok(format('select public.%s', f), '42501', null, 'staff no puede: ' || f) from unnest(array[
  $$save_product(pg_temp.t(), pg_temp.id(20), 'COR', 'Cortado', 'Café', 1)$$, $$archive_product(pg_temp.t(), pg_temp.id(20))$$,
  $$save_stock_item(pg_temp.t(), pg_temp.id(10), 'Vasos', 'u', 5, 50)$$, $$archive_stock_item(pg_temp.t(), pg_temp.id(10))$$,
  $$save_employee(pg_temp.t(), pg_temp.id(50), 'Lucía', 1)$$, $$archive_employee(pg_temp.t(), pg_temp.id(50))$$,
  $$add_advance(pg_temp.t(), pg_temp.id(60), pg_temp.id(50), 1, current_date, 'otro')$$, $$void_advance(pg_temp.t(), pg_temp.id(60))$$,
  $$close_week(pg_temp.t(), date_trunc('week', current_date)::date, false)$$, $$open_cash(pg_temp.t(), pg_temp.id(30), 0)$$,
  $$add_cash_movement(pg_temp.t(), pg_temp.id(70), 'retiro', 1)$$, $$cash_summary(pg_temp.t(), pg_temp.id(30))$$, $$close_cash(pg_temp.t(), pg_temp.id(30), 0)$$
]) f;

-- ───── Pedidos y stock (staff) ─────
select is((public.create_order(pg_temp.t(), pg_temp.id(40), 'delivery', 'Marta', pg_temp.items(20, 2, 21, 1))).total, 7800.00, 'el total sale de los precios de la base');
select is(pg_temp.stock(10), 8.00, 'delivery descuenta descartables');
select is((public.create_order(pg_temp.t(), pg_temp.id(40), 'delivery', 'Marta', pg_temp.items(20, 2, 21, 1))).number, 1, 'reenviar el mismo pedido devuelve el mismo');
select is(pg_temp.stock(10), 8.00, 'reenviar no vuelve a descontar');
select is((public.create_order(pg_temp.t(), pg_temp.id(41), 'salon', 'Mesa 2', pg_temp.items(20, 5))).number, 2, 'numeración correlativa');
select is(pg_temp.stock(10), 8.00, 'salón no descuenta');
select public.create_order(pg_temp.t(), pg_temp.id(42), 'delivery', 'Juan', pg_temp.items(21, 9));
select is(pg_temp.stock(11), 0.00, 'si falta stock, la venta sigue y queda en cero');
select public.cancel_order(pg_temp.t(), pg_temp.id(42));
select is(pg_temp.stock(11), 2.00, 'cancelar devuelve solo lo que se había descontado');
select public.cancel_order(pg_temp.t(), pg_temp.id(42));
select is(pg_temp.stock(11), 2.00, 'cancelar dos veces no devuelve dos veces');
select is((select canceled_by from public.orders where id = pg_temp.id(42)), pg_temp.id(2), 'queda quién canceló');
select throws_ok($$select public.pay_order(pg_temp.t(), pg_temp.id(42), 'qr')$$, 'P0001', 'El pedido está cancelado.', 'no se cobra un cancelado');
-- Un pedido pagado: el staff no lo cancela ni devuelve la plata por otro camino.
select public.create_order(pg_temp.t(), pg_temp.id(45), 'delivery', 'Pagado', pg_temp.items(20, 1), '', 'qr', true);
select throws_ok($$select public.cancel_order(pg_temp.t(), pg_temp.id(45))$$, '42501', 'El pedido está pagado. Solo el encargado o el dueño puede cancelarlo.', 'staff no cancela un pedido pagado');
select throws_ok($$select public.unpay_order(pg_temp.t(), pg_temp.id(45))$$, '42501', null, 'staff no lo vuelve a Debe para después cancelarlo');
select throws_ok($$select public.set_payment_method(pg_temp.t(), pg_temp.id(45), 'efectivo')$$, '42501', 'El pedido está pagado. Solo el encargado o el dueño puede cambiar el medio de pago.', 'staff no cambia el medio de un pedido cobrado');
select is((select payment_method from public.orders where id = pg_temp.id(45)), 'qr', 'y el medio sigue igual');
select is((public.set_payment_method(pg_temp.t(), pg_temp.id(41), 'transferencia')).payment_method, 'transferencia', 'staff sí lo cambia si todavía no se cobró');
select ok(paid_at is not null and canceled_at is null, 'el pedido sigue pagado y activo') from public.orders where id = pg_temp.id(45);
select is(pg_temp.stock(10), 7.00, 'y el stock no se devolvió');
select pg_temp.soy(3);
select is((select sum(amount) from public.payments where order_id = pg_temp.id(45)), 3000.00, 'y el cobro no cambió');
select isnt((public.cancel_order(pg_temp.t(), pg_temp.id(45))).canceled_at, null, 'manager sí cancela un pedido pagado');
select is((select sum(amount) from public.payments where order_id = pg_temp.id(45)), 0.00, 'y queda registrada la devolución');
select pg_temp.soy(1);
select public.create_order(pg_temp.t(), pg_temp.id(46), 'salon', 'Pagado', pg_temp.items(20, 1), '', 'qr', true);
select isnt((public.cancel_order(pg_temp.t(), pg_temp.id(46))).canceled_at, null, 'owner también');
select pg_temp.soy(2);
select throws_ok($$select public.create_order(pg_temp.t(), pg_temp.id(43), 'salon', 'x', '[]')$$, 'P0001', 'El pedido no tiene productos.', 'pedido vacío rechazado');
select throws_ok($$select public.create_order(pg_temp.t(), pg_temp.id(43), 'salon', 'x', pg_temp.items(20, -1))$$, 'P0001', null, 'cantidad negativa rechazada');
select throws_ok($$select public.create_order(pg_temp.t(), pg_temp.id(43), 'salon', 'x', pg_temp.items(20, 1), '', null, true)$$, 'P0001', 'Elegí con qué medio pagó.', 'pagado sin medio: no se asume efectivo');
select is((select count(*) from public.orders where id = pg_temp.id(43)), 0::bigint, 'un pedido rechazado no deja nada a medias');
select isnt((public.set_order_status(pg_temp.t(), pg_temp.id(40), 'entregado')).delivered_at, null, 'entregar guarda la hora');
select is((public.set_order_status(pg_temp.t(), pg_temp.id(40), 'proceso')).delivered_at, null, 'deshacer la borra');

select pg_temp.soy(3);
select throws_ok($$select public.save_product(pg_temp.t(), pg_temp.id(22), 'COR', 'Corto', 'Café', 1)$$, 'P0001', 'Ese código ya lo usa otro producto.', 'código repetido');
select public.save_product(pg_temp.t(), pg_temp.id(20), 'COR', 'Cortado', 'Café', 9999);
select is((select total from public.orders where id = pg_temp.id(40)), 7800.00, 'cambiar un precio no altera pedidos viejos');
select public.save_stock_item(pg_temp.t(), pg_temp.id(10), 'Vasos 8oz', 'u', 5, 50);
select is(pg_temp.stock(10), 8.00, 'editar un insumo sin cantidad no pisa el stock');

-- ───── Caja (manager) ─────
select throws_ok($$select public.add_advance(pg_temp.t(), pg_temp.id(60), pg_temp.id(50), 20000, current_date - 1, 'caja')$$, 'P0001', null, 'adelanto de caja sin caja abierta: rechazado');
select is((select count(*) from public.advances), 0::bigint, 'y el adelanto no quedó cargado');
select public.pay_order(pg_temp.t(), pg_temp.id(41), 'efectivo'); -- 15000 sin caja abierta
select public.open_cash(pg_temp.t(), pg_temp.id(30), 50000);
select throws_ok($$select public.open_cash(pg_temp.t(), pg_temp.id(31), 0)$$, 'P0001', 'Ya hay una caja abierta.', 'una sola caja abierta');
select is((pg_temp.caja(30) ->> 'paid_before_opening')::numeric, 15000.00, 'informa lo cobrado sin caja');
select is((pg_temp.caja(30) ->> 'expected_cash')::numeric, 50000.00, 'y no lo suma al efectivo');
select is((pg_temp.caja(30) ->> 'owed')::numeric, 7800.00, 'lo que deben va aparte');

-- Deuda de ayer cobrada hoy.
reset role;
update public.orders set created_at = now() - interval '1 day', day = day - 1 where id = pg_temp.id(40);
set local role authenticated;
select public.pay_order(pg_temp.t(), pg_temp.id(40), 'efectivo');
select is((pg_temp.caja(30) ->> 'expected_cash')::numeric, 57800.00, 'una deuda de ayer entra en la caja de hoy');
select is((public.pay_order(pg_temp.t(), pg_temp.id(40), 'qr')).payment_method, 'efectivo', 'cobrar otra vez no cambia nada');
select public.set_payment_method(pg_temp.t(), pg_temp.id(40), 'transferencia');
select is((pg_temp.caja(30) ->> 'expected_cash')::numeric, 50000.00, 'corregir a transferencia saca el efectivo');
select is((pg_temp.caja(30) #>> '{payments,transferencia}')::numeric, 7800.00, 'y lo pasa al otro medio');
select public.set_payment_method(pg_temp.t(), pg_temp.id(40), 'efectivo');
select public.unpay_order(pg_temp.t(), pg_temp.id(40));
select is((pg_temp.caja(30) ->> 'expected_cash')::numeric, 50000.00, 'volver a Debe descuenta el cobro');
select public.pay_order(pg_temp.t(), pg_temp.id(40), 'efectivo');
select public.create_order(pg_temp.t(), pg_temp.id(44), 'salon', 'Mesa 1', pg_temp.items(21, 1), '', 'efectivo', true);
select public.cancel_order(pg_temp.t(), pg_temp.id(44));
select is((pg_temp.caja(30) ->> 'expected_cash')::numeric, 57800.00, 'cancelar un pedido pagado devuelve el cobro');

select public.add_cash_movement(pg_temp.t(), pg_temp.id(70), 'gasto', 5000, 'Leche');
select public.add_cash_movement(pg_temp.t(), pg_temp.id(70), 'gasto', 5000, 'Leche');
select public.add_cash_movement(pg_temp.t(), pg_temp.id(71), 'ingreso', 1000);
select public.add_cash_movement(pg_temp.t(), pg_temp.id(72), 'retiro', 10000);
select is((pg_temp.caja(30) ->> 'expected_cash')::numeric, 43800.00, 'gasto (reenviado), ingreso y retiro');

select public.add_advance(pg_temp.t(), pg_temp.id(60), pg_temp.id(50), 20000, current_date - 1, 'caja', 'Para el cole');
select public.add_advance(pg_temp.t(), pg_temp.id(61), pg_temp.id(50), 15000, current_date - 1, 'transferencia');
select is((pg_temp.caja(30) ->> 'expected_cash')::numeric, 23800.00, 'solo descuenta el adelanto que salió de la caja');
select is(pg_temp.caja(30) -> 'advances', '[{"employee": "Lucía", "cash": 20000.00, "other": 15000.00}]'::jsonb, 'adelantos por empleado, separados');
select public.void_advance(pg_temp.t(), pg_temp.id(60));
select is((pg_temp.caja(30) ->> 'expected_cash')::numeric, 43800.00, 'anular un adelanto lo devuelve');
select throws_ok($$select public.archive_employee(pg_temp.t(), pg_temp.id(50))$$, 'P0001', null, 'no se elimina a alguien con adelantos sin liquidar');

select throws_ok($$select public.close_cash(pg_temp.t(), pg_temp.id(30), 43000)$$, 'P0001', null, 'si no coincide, pide una nota');
select is((public.close_cash(pg_temp.t(), pg_temp.id(30), 43000, 'Faltó cambio')).difference, -800.00, 'diferencia = contado − esperado');
select is((public.close_cash(pg_temp.t(), pg_temp.id(30), 1, 'otra')).counted_amount, 43000.00, 'cerrar de nuevo no cambia el cierre');

-- La devolución de un cobro ya cerrado va a la caja siguiente.
select public.open_cash(pg_temp.t(), pg_temp.id(31), 43000);
select public.unpay_order(pg_temp.t(), pg_temp.id(40));
select is((pg_temp.caja(31) ->> 'expected_cash')::numeric, 35200.00, 'la devolución impacta en la caja actual');
select is((pg_temp.caja(30) ->> 'expected_cash')::numeric, 43800.00, 'la caja cerrada no cambia');

-- ───── Semana ─────
select public.add_cash_movement(pg_temp.t(), pg_temp.id(73), 'ingreso', 200000, 'Del banco');
select is((public.close_week(pg_temp.t(), date_trunc('week', current_date - 1)::date, true)).total_paid, 165000.00, 'sueldo menos adelantos vigentes');
select public.close_week(pg_temp.t(), date_trunc('week', current_date - 1)::date, true);
select is((pg_temp.caja(31) ->> 'expected_cash')::numeric, 70200.00, 'los sueldos salen de la caja una sola vez');
select throws_ok($$select public.void_advance(pg_temp.t(), pg_temp.id(61))$$, 'P0001', 'Esa semana ya está liquidada.', 'lo liquidado no se anula');
select is((select count(*) from public.advances where week_closure_id is null and voided_at is null), 0::bigint, 'los adelantos quedan en cero');

reset role;
select throws_ok($$insert into public.cash_sessions (tenant_id, opening_amount) values (pg_temp.t(), 0)$$, '23505', null, 'la base misma impide dos cajas abiertas');

select * from finish();
rollback;

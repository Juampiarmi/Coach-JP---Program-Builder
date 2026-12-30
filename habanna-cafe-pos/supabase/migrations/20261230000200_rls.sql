-- Permisos. Leer: según el local y el rol. Escribir: nadie en forma directa,
-- solo por las funciones de la migración siguiente.
--
--   owner / manager  todo
--   staff            pedidos, catálogo y stock. No ve sueldos, adelantos ni caja.

grant usage on schema private to authenticated;

/** Locales donde el usuario actual tiene alguno de esos roles. */
create function private.my_tenants(p_roles text[] default array['owner', 'manager', 'staff'])
returns setof uuid language sql stable security definer set search_path = '' as $$
  select m.tenant_id from public.tenant_members m
  where m.user_id = (select auth.uid()) and m.role = any (p_roles);
$$;
revoke all on function private.my_tenants(text[]) from public;
grant execute on function private.my_tenants(text[]) to authenticated;

-- Supabase da todos los permisos sobre tablas nuevas a anon y authenticated: se quitan.
do $$
declare t text;
begin
  foreach t in array array[
    'tenants', 'tenant_members', 'stock_items', 'products', 'product_consumption', 'cash_sessions',
    'orders', 'order_items', 'order_consumption', 'payments', 'employees', 'week_closures', 'advances', 'cash_movements'
  ] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant select on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;

  foreach t in array array['stock_items', 'products', 'product_consumption', 'orders', 'order_items', 'order_consumption'] loop
    execute format(
      'create policy team_reads on public.%I for select to authenticated
         using (tenant_id in (select private.my_tenants()))', t);
  end loop;

  foreach t in array array['cash_sessions', 'payments', 'employees', 'week_closures', 'advances', 'cash_movements'] loop
    execute format(
      'create policy managers_read on public.%I for select to authenticated
         using (tenant_id in (select private.my_tenants(array[''owner'', ''manager''])))', t);
  end loop;
end $$;

create policy team_reads on public.tenants for select to authenticated
  using (id in (select private.my_tenants()));

create policy own_or_owner_reads on public.tenant_members for select to authenticated
  using (user_id = (select auth.uid()) or tenant_id in (select private.my_tenants(array['owner'])));

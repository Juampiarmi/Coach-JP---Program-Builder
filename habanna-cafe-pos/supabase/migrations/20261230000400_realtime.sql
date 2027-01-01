-- Tablas que avisan sus cambios a las pantallas abiertas. Realtime aplica las mismas políticas RLS.
-- Renglones, consumos y cobros no hacen falta: cambian siempre junto con su pedido o producto.
alter publication supabase_realtime add table
  public.orders, public.products, public.stock_items,
  public.employees, public.advances, public.week_closures,
  public.cash_sessions, public.cash_movements;

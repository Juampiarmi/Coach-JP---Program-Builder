#!/usr/bin/env bash
# Varios dispositivos a la vez. Lo llama probar.sh: pgTAP usa una sola conexión y no puede probar esto.
set -euo pipefail
case "${PGHOST:-}" in /*) ;; *) echo "Correlo con probar.sh"; exit 1 ;; esac

U=c0000000-0000-4000-8000-000000000001
P=c0000000-0000-4000-8000-0000000000a1
S=c0000000-0000-4000-8000-0000000000b1
C=c0000000-0000-4000-8000-0000000000c1
run() { psql -X -q -At -v ON_ERROR_STOP=1 -c "$1"; }
as_user() { run "set request.jwt.claims = '{\"sub\":\"$U\"}'; set role authenticated; $1" >/dev/null; }
check() { if [ "$2" = "$3" ]; then echo "OK     $1"; else echo "FALLA  $1: esperaba $3, dio $2"; bad=1; fi; }
bad=0

run "insert into auth.users values ('$U')"
T=$(run "select public.create_tenant('concurrencia', 'Concurrencia', '$U')")
as_user "select save_stock_item('$T','$S','Vasos','u',5,50,100)"
as_user "select save_product('$T','$P','COR','Cortado','Café',100,'[{\"stock_item_id\":\"$S\",\"qty\":1}]')"
as_user "select open_cash('$T','$C',0)"
ITEMS="[{\"product_id\":\"$P\",\"qty\":1}]"

pids=()
wait_all() { for p in "${pids[@]}"; do wait "$p"; done; pids=(); }

for i in $(seq 1 30); do as_user "select create_order('$T',gen_random_uuid(),'delivery','Mesa','$ITEMS')" & pids+=($!); done; wait_all
check "30 pedidos a la vez: números 1 a 30 sin repetir" "$(run "select count(distinct number)||'-'||max(number) from orders where tenant_id='$T'")" "30-30"
check "30 pedidos a la vez: stock exacto" "$(run "select qty from stock_items where tenant_id='$T'")" "70.00"

O=c0000000-0000-4000-8000-0000000000d1
for i in $(seq 1 10); do as_user "select create_order('$T','$O','delivery','Reintento','$ITEMS')" & pids+=($!); done; wait_all
check "el mismo pedido enviado 10 veces: uno solo" "$(run "select count(*)||'-'||(select qty from stock_items where tenant_id='$T') from orders where tenant_id='$T' and ref='Reintento'")" "1-69.00"

# El primero queda a medio confirmar mientras entran los otros siete.
as_user "select pay_order('$T','$O','efectivo'); select pg_sleep(0.6)" & pids+=($!)
sleep 0.2
for m in qr transferencia debito credito efectivo qr transferencia; do as_user "select pay_order('$T','$O','$m')" & pids+=($!); done; wait_all
check "8 dispositivos cobran el mismo pedido: un cobro" "$(run "select count(*)||'-'||sum(amount) from payments where tenant_id='$T' and order_id='$O'")" "1-100.00"

# Cobros mientras se cierra la caja: cada uno queda dentro del cierre o afuera, nunca a medias.
for id in $(run "select id from orders where tenant_id='$T' and paid_at is null"); do as_user "select pay_order('$T','$id','efectivo')" & pids+=($!); done
as_user "select close_cash('$T','$C',0,'prueba')" & pids+=($!)
wait_all
check "cobros durante el cierre: el esperado es igual a lo cobrado en esa caja" \
  "$(run "select expected_amount = (select coalesce(sum(amount),0) from payments where tenant_id='$T' and cash_session_id='$C' and method='efectivo') from cash_sessions where tenant_id='$T' and id='$C'")" "t"
check "cobros durante el cierre: no se perdió ninguno" "$(run "select count(*) from payments where tenant_id='$T'")" "31"
exit $bad

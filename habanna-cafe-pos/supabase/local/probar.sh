#!/usr/bin/env bash
# Crea un Postgres temporal, aplica las migraciones, corre las pruebas y lo borra.
# Requiere PostgreSQL 15+ y pgTAP. En Ubuntu: apt install postgresql-16 postgresql-16-pgtap
set -euo pipefail
cd "$(dirname "$0")/.."

BIN=$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1 || true)
[ -n "$BIN" ] && PATH="$BIN:$PATH"
DIR=$(mktemp -d)
# Postgres no arranca como root.
as_pg() { if [ "$(id -u)" = 0 ]; then runuser -u postgres -- env PATH="$PATH" "$@"; else "$@"; fi; }
[ "$(id -u)" = 0 ] && chown postgres "$DIR"
trap 'as_pg pg_ctl -D "$DIR/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$DIR"' EXIT

as_pg initdb -D "$DIR/data" -U postgres -A trust -E UTF8 --locale=C.UTF-8 >/dev/null
# Solo socket local: no abre ningún puerto.
as_pg pg_ctl -D "$DIR/data" -o "-k $DIR -c listen_addresses='' -c fsync=off -c wal_level=logical" -l "$DIR/log" -w start >/dev/null

# Fija la conexión al Postgres temporal, aunque haya otra configurada en el entorno.
unset PGSERVICE PGHOSTADDR DATABASE_URL
export PGHOST="$DIR" PGPORT=5432 PGUSER=postgres PGDATABASE=postgres PGOPTIONS='-c search_path=public,extensions -c client_min_messages=warning'
sql() { psql -X -q -v ON_ERROR_STOP=1 "$@"; }

sql -f local/stub.sql
for f in migrations/*.sql; do sql -1 -f "$f"; done
echo "Migraciones aplicadas: $(ls migrations/*.sql | wc -l)"

fail=0
for f in tests/*.test.sql; do
  out=$(sql -At -f "$f" 2>&1) || { echo "ERROR en $f"; echo "$out" | tail -15; fail=1; continue; }
  ok=$(grep -c '^ok' <<<"$out" || true)
  if grep -qE '^not ok|# Looks like|# No tests' <<<"$out"; then
    echo "FALLA  $f"; grep -A6 -E '^not ok|# Looks like|# No tests' <<<"$out"; fail=1
  else
    echo "OK     $f ($ok pruebas)"
  fi
done

bash local/concurrencia.sh || fail=1
exit $fail

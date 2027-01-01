# Base de datos multi-tenant

Una sola base para todos los locales. Cada local es un *tenant* y nadie ve ni toca los datos de otro.

> La app todavía usa `localStorage`. Conectarla a esta base es el paso siguiente.

| Archivo | Qué hace |
| --- | --- |
| `migrations/…100_tablas.sql` | Tablas. Clave primaria `(tenant_id, id)` y claves foráneas compuestas |
| `migrations/…200_rls.sql` | Qué puede leer cada rol. Nadie escribe directo en las tablas |
| `migrations/…300_funciones.sql` | Única vía de escritura: pedidos, cobros, stock, personal y caja |
| `migrations/…400_realtime.sql` | Tablas que actualizan las pantallas abiertas |
| `tests/` | Aislamiento entre locales y operación (pgTAP) |
| `local/` | Prueba en un Postgres temporal. No se usa en Supabase |

## Roles

| | owner | manager | staff |
| --- | --- | --- | --- |
| Pedidos, cobros, cancelar sin pagar, sumar o restar stock | ✓ | ✓ | ✓ |
| En un pedido pagado: cancelarlo, volverlo a "Debe" o cambiar el medio de pago | ✓ | ✓ | |
| Editar catálogo e insumos | ✓ | ✓ | |
| Sueldos, adelantos, liquidación y caja | ✓ | ✓ | |
| Ver los usuarios del equipo | ✓ | | |

## Probar

```bash
bash supabase/local/probar.sh
```

Requiere PostgreSQL 15 o más y pgTAP (`apt install postgresql-16 postgresql-16-pgtap`). Crea una base temporal y la borra al terminar.

## Aplicar en Supabase

Desde `habanna-cafe-pos`, en un proyecto vacío:

```bash
npx supabase init
npx supabase link --project-ref <ref>
npx supabase db push
```

Para dar de alta un local: crear el usuario en *Authentication* y correr en el *SQL Editor*:

```sql
select public.create_tenant('cafe-demo', 'Café Demo', '<id del usuario>');

-- Sumar a alguien más: 'manager' o 'staff'.
insert into public.tenant_members (tenant_id, user_id, role)
select id, '<id del otro usuario>', 'staff' from public.tenants where slug = 'cafe-demo';
```

Desactivar el registro público en *Authentication*: las cuentas las crea Seven Tangos.

## Al agregar algo

- **Tabla nueva:** `tenant_id`, clave primaria `(tenant_id, id)`, claves foráneas con `tenant_id`, RLS, y quitar los permisos a `anon` y `authenticated` como en `…200_rls.sql`.
- **Función nueva:** primer parámetro `p_tenant`, primera línea `private.require_role`, y quitar la ejecución a `anon`.
- `aislamiento.test.sql` recorre el esquema y falla si falta algo de esto. Una tabla nueva necesita además un dato de ejemplo ahí.

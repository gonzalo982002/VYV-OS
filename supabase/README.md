# supabase/

Esquema de base de datos (K2). Un archivo por bloque temático en
`migrations/`, idempotente — se puede correr más de una vez sin romper
nada.

## Aplicar las migraciones

Con la [Supabase CLI](https://supabase.com/docs/guides/cli) enlazada a tu
proyecto:

```bash
supabase link --project-ref <tu-project-ref>
supabase db push
```

O pegando cada archivo de `migrations/`, en orden, en el **SQL Editor**
del dashboard de Supabase.

## Orden y contenido

1. `extensions_types.sql` — extensión `pgcrypto`, tipos enumerados, trigger genérico `set_updated_at`.
2. `organizaciones_usuarios.sql` — `organizaciones`, `usuarios`, funciones helper de sesión (`current_organizacion_id()`, `current_rol()`, `is_admin()`, etc.) que usan las políticas RLS.
3. `clientes_talentos.sql` — `clientes`, `talentos`, `talento_plataformas`, `talento_tarifas`.
4. `oportunidades.sql` — `oportunidades`, `oportunidad_items`.
5. `campanas.sql` — `plantillas_checklist`, `plantilla_pasos`, `campanas`, `campana_talentos`, `pasos`.
6. `cuentas_movimientos.sql` — `cuentas`, `movimientos`, `repartos`.
7. `agenda_bitacora.sql` — `agenda`, `bitacora`.
8. `rls_policies_negocio.sql` — políticas RLS de los 4 roles sobre organizaciones, usuarios, clientes, talentos y oportunidades.
9. `rls_policies_operaciones.sql` — políticas RLS sobre plantillas de checklist, campañas, finanzas, agenda y bitácora (continúa el archivo anterior; se partió en dos para respetar el límite de 300 líneas por archivo).
10. `seed.sql` — una organización, un usuario admin (`admin@vyv.local` / `vyv-admin-dev`, **solo para desarrollo local**), una plantilla de checklist por defecto y dos cuentas de ejemplo.

## Validado

Las 9 migraciones se probaron contra un Postgres 16 real (con un stub del
esquema `auth` de Supabase): corren sin errores, son idempotentes (correrlas
dos veces no rompe nada), y las políticas RLS se probaron con un rol no
superusuario — un vendedor solo ve sus propios clientes, no puede editarlos,
y el admin ve todo dentro de su organización.

En producción, no insertes el usuario admin vía `seed.sql` — creá el
usuario real desde el dashboard de Supabase Auth (o su API) e insertá su
fila en `public.usuarios` con ese mismo `id`.

-- Datos semilla mínimos: una organización, un usuario admin, una
-- plantilla de checklist por defecto y un par de cuentas de ejemplo.
-- Idempotente (usa IDs/nombres fijos y valida existencia antes de insertar).
--
-- ADVERTENCIA: el usuario admin se crea insertando directo en auth.users
-- con una contraseña de desarrollo. Esto es el patrón estándar de un
-- seed.sql de Supabase para entornos locales — en producción, en cambio,
-- creá el usuario real desde el dashboard de Supabase Auth (o su API) y
-- después insertá su fila en public.usuarios con ese mismo id.

do $$
declare
  v_org_id uuid;
  v_admin_id uuid := '00000000-0000-0000-0000-000000000001';
  v_plantilla_id uuid;
begin
  select id into v_org_id from public.organizaciones where nombre = 'VYV Agencia' limit 1;
  if v_org_id is null then
    insert into public.organizaciones (nombre, moneda_base, minimo_garantizado_mensual)
    values ('VYV Agencia', 'USD', 350)
    returning id into v_org_id;
  end if;

  if not exists (select 1 from auth.users where id = v_admin_id) then
    insert into auth.users (
      id, instance_id, aud, role, email, encrypted_password,
      email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at
    ) values (
      v_admin_id, '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated',
      'admin@vyv.local', crypt('vyv-admin-dev', gen_salt('bf')),
      now(), '{"provider":"email","providers":["email"]}', '{}',
      now(), now()
    );

    insert into auth.identities (
      id, user_id, provider_id, identity_data, provider, created_at, updated_at
    ) values (
      gen_random_uuid(), v_admin_id, v_admin_id::text,
      jsonb_build_object('sub', v_admin_id::text, 'email', 'admin@vyv.local'),
      'email', now(), now()
    );
  end if;

  if not exists (select 1 from public.usuarios where id = v_admin_id) then
    insert into public.usuarios (id, organizacion_id, nombre, email, rol)
    values (v_admin_id, v_org_id, 'Admin VYV', 'admin@vyv.local', 'admin');
  end if;

  select id into v_plantilla_id from public.plantillas_checklist
    where organizacion_id = v_org_id and es_default = true limit 1;
  if v_plantilla_id is null then
    insert into public.plantillas_checklist (organizacion_id, nombre, es_default)
    values (v_org_id, 'Checklist estándar de campaña', true)
    returning id into v_plantilla_id;

    insert into public.plantilla_pasos (plantilla_id, nombre, orden) values
      (v_plantilla_id, 'Brief enviado al talento', 1),
      (v_plantilla_id, 'Contenido en revisión', 2),
      (v_plantilla_id, 'Contenido aprobado por el cliente', 3),
      (v_plantilla_id, 'Contenido publicado', 4),
      (v_plantilla_id, 'Métricas entregadas al cliente', 5);
  end if;

  if not exists (select 1 from public.cuentas where organizacion_id = v_org_id) then
    insert into public.cuentas (organizacion_id, nombre, moneda, saldo, tipo) values
      (v_org_id, 'Cuenta principal USD', 'USD', 0, 'banco'),
      (v_org_id, 'Caja chica ARS', 'ARS', 0, 'efectivo');
  end if;
end $$;

-- Políticas RLS para los cuatro roles (sección 4 del documento de
-- arranque): organizaciones, usuarios, clientes, talentos y oportunidades.
-- Continúa en rls_policies_operaciones.sql (campañas, finanzas, agenda).
-- Segunda capa de permisos: la primera es domain/permisos.ts, esto
-- refuerza a nivel de base de datos. Idempotente (drop + create).
--
-- Resumen de las reglas que se implementan en ambos archivos:
--   admin       -> control total dentro de su organización.
--   supervisor  -> lee todo, whitelist explícita, nunca escribe.
--   vendedor    -> crea, ve solo lo suyo (creado_por / asignado), no edita
--                  clientes/talentos/campañas una vez cargados; su agenda
--                  es 100% suya.
--   talento     -> portal propio: sus campañas, sus pagos, su agenda.

-- ---------- organizaciones ----------
alter table public.organizaciones enable row level security;

drop policy if exists organizaciones_select on public.organizaciones;
create policy organizaciones_select on public.organizaciones
  for select using (id = public.current_organizacion_id());

drop policy if exists organizaciones_update on public.organizaciones;
create policy organizaciones_update on public.organizaciones
  for update using (id = public.current_organizacion_id() and public.is_admin());

-- ---------- usuarios ----------
alter table public.usuarios enable row level security;

drop policy if exists usuarios_select on public.usuarios;
create policy usuarios_select on public.usuarios
  for select using (
    organizacion_id = public.current_organizacion_id()
    and (public.is_admin() or public.is_supervisor() or id = auth.uid())
  );

drop policy if exists usuarios_insert on public.usuarios;
create policy usuarios_insert on public.usuarios
  for insert with check (public.is_admin());

drop policy if exists usuarios_update on public.usuarios;
create policy usuarios_update on public.usuarios
  for update using (organizacion_id = public.current_organizacion_id() and public.is_admin());

drop policy if exists usuarios_delete on public.usuarios;
create policy usuarios_delete on public.usuarios
  for delete using (organizacion_id = public.current_organizacion_id() and public.is_admin());

-- ---------- clientes ----------
alter table public.clientes enable row level security;

drop policy if exists clientes_select on public.clientes;
create policy clientes_select on public.clientes
  for select using (
    organizacion_id = public.current_organizacion_id()
    and (public.is_admin() or public.is_supervisor() or creado_por = auth.uid())
  );

drop policy if exists clientes_insert on public.clientes;
create policy clientes_insert on public.clientes
  for insert with check (
    organizacion_id = public.current_organizacion_id()
    and (public.is_admin() or public.is_vendedor())
  );

drop policy if exists clientes_update on public.clientes;
create policy clientes_update on public.clientes
  for update using (organizacion_id = public.current_organizacion_id() and public.is_admin());

drop policy if exists clientes_delete on public.clientes;
create policy clientes_delete on public.clientes
  for delete using (organizacion_id = public.current_organizacion_id() and public.is_admin());

-- ---------- talentos ----------
alter table public.talentos enable row level security;

drop policy if exists talentos_select on public.talentos;
create policy talentos_select on public.talentos
  for select using (
    organizacion_id = public.current_organizacion_id()
    and (
      public.is_admin() or public.is_supervisor()
      or creado_por = auth.uid()
      or (public.is_talento() and id = public.current_talento_id())
    )
  );

drop policy if exists talentos_insert on public.talentos;
create policy talentos_insert on public.talentos
  for insert with check (
    organizacion_id = public.current_organizacion_id()
    and (public.is_admin() or public.is_vendedor())
  );

drop policy if exists talentos_update on public.talentos;
create policy talentos_update on public.talentos
  for update using (organizacion_id = public.current_organizacion_id() and public.is_admin());

drop policy if exists talentos_delete on public.talentos;
create policy talentos_delete on public.talentos
  for delete using (organizacion_id = public.current_organizacion_id() and public.is_admin());

-- ---------- talento_plataformas / talento_tarifas ----------
-- Siguen la visibilidad de la fila de talentos a la que pertenecen.
alter table public.talento_plataformas enable row level security;

drop policy if exists talento_plataformas_select on public.talento_plataformas;
create policy talento_plataformas_select on public.talento_plataformas
  for select using (
    exists (select 1 from public.talentos t where t.id = talento_plataformas.talento_id)
  );

drop policy if exists talento_plataformas_write on public.talento_plataformas;
create policy talento_plataformas_write on public.talento_plataformas
  for all using (public.is_admin() or public.is_vendedor())
  with check (public.is_admin() or public.is_vendedor());

alter table public.talento_tarifas enable row level security;

drop policy if exists talento_tarifas_select on public.talento_tarifas;
create policy talento_tarifas_select on public.talento_tarifas
  for select using (
    exists (select 1 from public.talentos t where t.id = talento_tarifas.talento_id)
  );

drop policy if exists talento_tarifas_write on public.talento_tarifas;
create policy talento_tarifas_write on public.talento_tarifas
  for all using (public.is_admin() or public.is_vendedor())
  with check (public.is_admin() or public.is_vendedor());

-- ---------- oportunidades ----------
alter table public.oportunidades enable row level security;

drop policy if exists oportunidades_select on public.oportunidades;
create policy oportunidades_select on public.oportunidades
  for select using (
    organizacion_id = public.current_organizacion_id()
    and (public.is_admin() or public.is_supervisor() or vendedor_id = auth.uid())
  );

drop policy if exists oportunidades_insert on public.oportunidades;
create policy oportunidades_insert on public.oportunidades
  for insert with check (
    organizacion_id = public.current_organizacion_id()
    and (public.is_admin() or public.is_vendedor())
  );

drop policy if exists oportunidades_update on public.oportunidades;
create policy oportunidades_update on public.oportunidades
  for update using (
    organizacion_id = public.current_organizacion_id()
    and (public.is_admin() or (public.is_vendedor() and vendedor_id = auth.uid()))
  );

drop policy if exists oportunidades_delete on public.oportunidades;
create policy oportunidades_delete on public.oportunidades
  for delete using (organizacion_id = public.current_organizacion_id() and public.is_admin());

-- ---------- oportunidad_items ----------
alter table public.oportunidad_items enable row level security;

drop policy if exists oportunidad_items_select on public.oportunidad_items;
create policy oportunidad_items_select on public.oportunidad_items
  for select using (
    exists (
      select 1 from public.oportunidades o
      where o.id = oportunidad_items.oportunidad_id
        and (public.is_admin() or public.is_supervisor() or o.vendedor_id = auth.uid())
    )
  );

drop policy if exists oportunidad_items_write on public.oportunidad_items;
create policy oportunidad_items_write on public.oportunidad_items
  for all using (
    exists (
      select 1 from public.oportunidades o
      where o.id = oportunidad_items.oportunidad_id
        and (public.is_admin() or (public.is_vendedor() and o.vendedor_id = auth.uid()))
    )
  )
  with check (
    exists (
      select 1 from public.oportunidades o
      where o.id = oportunidad_items.oportunidad_id
        and (public.is_admin() or (public.is_vendedor() and o.vendedor_id = auth.uid()))
    )
  );

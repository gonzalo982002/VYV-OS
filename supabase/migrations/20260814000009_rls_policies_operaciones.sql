-- Políticas RLS, continuación de rls_policies_negocio.sql: plantillas de
-- checklist, campañas, finanzas, agenda y bitácora. Idempotente.

-- ---------- plantillas_checklist / plantilla_pasos ----------
-- Config de Ajustes: solo admin y supervisor las ven, solo admin escribe.
alter table public.plantillas_checklist enable row level security;

drop policy if exists plantillas_checklist_select on public.plantillas_checklist;
create policy plantillas_checklist_select on public.plantillas_checklist
  for select using (
    organizacion_id = public.current_organizacion_id()
    and (public.is_admin() or public.is_supervisor())
  );

drop policy if exists plantillas_checklist_write on public.plantillas_checklist;
create policy plantillas_checklist_write on public.plantillas_checklist
  for all using (organizacion_id = public.current_organizacion_id() and public.is_admin())
  with check (organizacion_id = public.current_organizacion_id() and public.is_admin());

alter table public.plantilla_pasos enable row level security;

drop policy if exists plantilla_pasos_select on public.plantilla_pasos;
create policy plantilla_pasos_select on public.plantilla_pasos
  for select using (
    exists (
      select 1 from public.plantillas_checklist p
      where p.id = plantilla_pasos.plantilla_id
        and (public.is_admin() or public.is_supervisor())
    )
  );

drop policy if exists plantilla_pasos_write on public.plantilla_pasos;
create policy plantilla_pasos_write on public.plantilla_pasos
  for all using (public.is_admin())
  with check (public.is_admin());

-- ---------- campañas ----------
alter table public.campanas enable row level security;

drop policy if exists campanas_select on public.campanas;
create policy campanas_select on public.campanas
  for select using (
    organizacion_id = public.current_organizacion_id()
    and (
      public.is_admin() or public.is_supervisor()
      or creado_por = auth.uid()
      or (
        public.is_talento() and exists (
          select 1 from public.campana_talentos ct
          where ct.campana_id = campanas.id and ct.talento_id = public.current_talento_id()
        )
      )
    )
  );

drop policy if exists campanas_insert on public.campanas;
create policy campanas_insert on public.campanas
  for insert with check (
    organizacion_id = public.current_organizacion_id()
    and (public.is_admin() or public.is_vendedor())
  );

drop policy if exists campanas_update on public.campanas;
create policy campanas_update on public.campanas
  for update using (organizacion_id = public.current_organizacion_id() and public.is_admin());

drop policy if exists campanas_delete on public.campanas;
create policy campanas_delete on public.campanas
  for delete using (organizacion_id = public.current_organizacion_id() and public.is_admin());

-- ---------- campana_talentos ----------
alter table public.campana_talentos enable row level security;

drop policy if exists campana_talentos_select on public.campana_talentos;
create policy campana_talentos_select on public.campana_talentos
  for select using (
    exists (
      select 1 from public.campanas c
      where c.id = campana_talentos.campana_id
        and (
          public.is_admin() or public.is_supervisor()
          or c.creado_por = auth.uid()
          or (public.is_talento() and campana_talentos.talento_id = public.current_talento_id())
        )
    )
  );

drop policy if exists campana_talentos_write on public.campana_talentos;
create policy campana_talentos_write on public.campana_talentos
  for all using (public.is_admin())
  with check (public.is_admin());

-- ---------- pasos ----------
alter table public.pasos enable row level security;

drop policy if exists pasos_select on public.pasos;
create policy pasos_select on public.pasos
  for select using (
    exists (
      select 1 from public.campanas c
      where c.id = pasos.campana_id
        and (
          public.is_admin() or public.is_supervisor()
          or c.creado_por = auth.uid()
          or (
            public.is_talento() and exists (
              select 1 from public.campana_talentos ct
              where ct.campana_id = c.id and ct.talento_id = public.current_talento_id()
            )
          )
        )
    )
  );

drop policy if exists pasos_insert on public.pasos;
create policy pasos_insert on public.pasos
  for insert with check (public.is_admin());

drop policy if exists pasos_update on public.pasos;
create policy pasos_update on public.pasos
  for update using (
    exists (
      select 1 from public.campanas c
      where c.id = pasos.campana_id
        and (public.is_admin() or (public.is_vendedor() and c.creado_por = auth.uid()))
    )
  );

drop policy if exists pasos_delete on public.pasos;
create policy pasos_delete on public.pasos
  for delete using (public.is_admin());

-- ---------- cuentas ----------
-- Finanzas: territorio de admin/supervisor únicamente.
alter table public.cuentas enable row level security;

drop policy if exists cuentas_select on public.cuentas;
create policy cuentas_select on public.cuentas
  for select using (
    organizacion_id = public.current_organizacion_id()
    and (public.is_admin() or public.is_supervisor())
  );

drop policy if exists cuentas_write on public.cuentas;
create policy cuentas_write on public.cuentas
  for all using (organizacion_id = public.current_organizacion_id() and public.is_admin())
  with check (organizacion_id = public.current_organizacion_id() and public.is_admin());

-- ---------- movimientos ----------
-- Admin único que carga y liquida dinero. Vendedor ve solo su propia
-- comisión. Talento ve solo sus propios pagos.
alter table public.movimientos enable row level security;

drop policy if exists movimientos_select on public.movimientos;
create policy movimientos_select on public.movimientos
  for select using (
    organizacion_id = public.current_organizacion_id()
    and (
      public.is_admin() or public.is_supervisor()
      or (public.is_vendedor() and tipo = 'comision' and usuario_id = auth.uid())
      or (public.is_talento() and tipo = 'pago_talento' and talento_id = public.current_talento_id())
    )
  );

drop policy if exists movimientos_write on public.movimientos;
create policy movimientos_write on public.movimientos
  for all using (organizacion_id = public.current_organizacion_id() and public.is_admin())
  with check (organizacion_id = public.current_organizacion_id() and public.is_admin());

-- ---------- repartos ----------
alter table public.repartos enable row level security;

drop policy if exists repartos_select on public.repartos;
create policy repartos_select on public.repartos
  for select using (
    exists (
      select 1 from public.movimientos m
      where m.id = repartos.movimiento_id
        and (
          public.is_admin() or public.is_supervisor()
          or (public.is_talento() and repartos.talento_id = public.current_talento_id())
        )
    )
  );

drop policy if exists repartos_write on public.repartos;
create policy repartos_write on public.repartos
  for all using (public.is_admin())
  with check (public.is_admin());

-- ---------- agenda ----------
-- Regla más estricta: una entrada sin responsable no es de nadie más que
-- admin/supervisor.
alter table public.agenda enable row level security;

drop policy if exists agenda_select on public.agenda;
create policy agenda_select on public.agenda
  for select using (
    organizacion_id = public.current_organizacion_id()
    and (
      public.is_admin() or public.is_supervisor()
      or responsable_id = auth.uid()
      or (public.is_talento() and talento_id = public.current_talento_id())
    )
  );

drop policy if exists agenda_insert on public.agenda;
create policy agenda_insert on public.agenda
  for insert with check (
    organizacion_id = public.current_organizacion_id()
    and (public.is_admin() or public.is_vendedor())
  );

drop policy if exists agenda_update on public.agenda;
create policy agenda_update on public.agenda
  for update using (
    organizacion_id = public.current_organizacion_id()
    and (public.is_admin() or responsable_id = auth.uid())
  );

drop policy if exists agenda_delete on public.agenda;
create policy agenda_delete on public.agenda
  for delete using (
    organizacion_id = public.current_organizacion_id()
    and (public.is_admin() or responsable_id = auth.uid())
  );

-- ---------- bitácora ----------
-- Solo lectura para admin/supervisor. La escritura la hace domain/ con la
-- service role (bypassa RLS), nunca el cliente directamente.
alter table public.bitacora enable row level security;

drop policy if exists bitacora_select on public.bitacora;
create policy bitacora_select on public.bitacora
  for select using (
    organizacion_id = public.current_organizacion_id()
    and (public.is_admin() or public.is_supervisor())
  );

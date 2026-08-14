-- agenda (tareas + eventos unificados) y bitácora. Idempotente.

create table if not exists public.agenda (
  id uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null references public.organizaciones (id) on delete cascade,
  tipo tipo_agenda not null,
  titulo text not null,
  descripcion text,
  -- Una tarea sin fecha es válida (pendiente); un evento siempre la tiene.
  fecha timestamptz,
  cliente_id uuid references public.clientes (id),
  campana_id uuid references public.campanas (id),
  talento_id uuid references public.talentos (id),
  responsable_id uuid references public.usuarios (id),
  estado estado_agenda not null default 'pendiente',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint agenda_evento_requiere_fecha check (tipo <> 'evento' or fecha is not null)
);

create index if not exists agenda_organizacion_id_idx on public.agenda (organizacion_id);
create index if not exists agenda_fecha_idx on public.agenda (fecha);
create index if not exists agenda_responsable_id_idx on public.agenda (responsable_id);
create index if not exists agenda_cliente_id_idx on public.agenda (cliente_id);
create index if not exists agenda_campana_id_idx on public.agenda (campana_id);
create index if not exists agenda_talento_id_idx on public.agenda (talento_id);

drop trigger if exists set_updated_at on public.agenda;
create trigger set_updated_at
  before update on public.agenda
  for each row execute function public.set_updated_at();

create table if not exists public.bitacora (
  id uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null references public.organizaciones (id) on delete cascade,
  usuario_id uuid references public.usuarios (id),
  accion text not null,
  entidad_tipo text,
  entidad_id uuid,
  detalle jsonb,
  created_at timestamptz not null default now()
);

create index if not exists bitacora_organizacion_id_idx on public.bitacora (organizacion_id);
create index if not exists bitacora_usuario_id_idx on public.bitacora (usuario_id);
create index if not exists bitacora_created_at_idx on public.bitacora (created_at);

-- Plantillas de checklist, campañas, talentos asignados y pasos
-- (checklist encadenado). Idempotente.

create table if not exists public.plantillas_checklist (
  id uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null references public.organizaciones (id) on delete cascade,
  nombre text not null,
  es_default boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists plantillas_checklist_organizacion_id_idx on public.plantillas_checklist (organizacion_id);

create table if not exists public.plantilla_pasos (
  id uuid primary key default gen_random_uuid(),
  plantilla_id uuid not null references public.plantillas_checklist (id) on delete cascade,
  nombre text not null,
  orden integer not null,
  created_at timestamptz not null default now(),
  unique (plantilla_id, orden)
);

create table if not exists public.campanas (
  id uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null references public.organizaciones (id) on delete cascade,
  cliente_id uuid not null references public.clientes (id),
  oportunidad_id uuid references public.oportunidades (id),
  nombre text not null,
  presupuesto numeric(14, 2) not null default 0,
  moneda text not null default 'USD',
  estado estado_campana not null default 'activa',
  creado_por uuid references public.usuarios (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists campanas_organizacion_id_idx on public.campanas (organizacion_id);
create index if not exists campanas_cliente_id_idx on public.campanas (cliente_id);
create index if not exists campanas_oportunidad_id_idx on public.campanas (oportunidad_id);
create index if not exists campanas_creado_por_idx on public.campanas (creado_por);

drop trigger if exists set_updated_at on public.campanas;
create trigger set_updated_at
  before update on public.campanas
  for each row execute function public.set_updated_at();

-- Dependencia circular: una oportunidad ganada queda vinculada a la
-- campaña que generó. Se agrega ahora que campanas ya existe.
alter table public.oportunidades
  add column if not exists campana_id uuid references public.campanas (id);

create index if not exists oportunidades_campana_id_idx on public.oportunidades (campana_id);

create table if not exists public.campana_talentos (
  id uuid primary key default gen_random_uuid(),
  campana_id uuid not null references public.campanas (id) on delete cascade,
  talento_id uuid not null references public.talentos (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (campana_id, talento_id)
);

create index if not exists campana_talentos_talento_id_idx on public.campana_talentos (talento_id);

-- Checklist encadenado de una campaña: solo el primer paso nace
-- "pendiente", el resto "bloqueado" (lo aplica domain/ al instanciar).
create table if not exists public.pasos (
  id uuid primary key default gen_random_uuid(),
  campana_id uuid not null references public.campanas (id) on delete cascade,
  plantilla_paso_id uuid references public.plantilla_pasos (id),
  nombre text not null,
  orden integer not null,
  estado estado_paso not null default 'bloqueado',
  fecha_vencimiento date,
  completado_at timestamptz,
  created_at timestamptz not null default now(),
  unique (campana_id, orden)
);

create index if not exists pasos_campana_id_idx on public.pasos (campana_id);
create index if not exists pasos_estado_idx on public.pasos (estado);
create index if not exists pasos_fecha_vencimiento_idx on public.pasos (fecha_vencimiento);

-- clientes, talentos, tarifas y plataformas. Idempotente.

create table if not exists public.clientes (
  id uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null references public.organizaciones (id) on delete cascade,
  nombre text not null,
  email text,
  telefono text,
  notas text,
  creado_por uuid references public.usuarios (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists clientes_organizacion_id_idx on public.clientes (organizacion_id);
create index if not exists clientes_creado_por_idx on public.clientes (creado_por);

drop trigger if exists set_updated_at on public.clientes;
create trigger set_updated_at
  before update on public.clientes
  for each row execute function public.set_updated_at();

create table if not exists public.talentos (
  id uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null references public.organizaciones (id) on delete cascade,
  nombre text not null,
  email text,
  notas text,
  creado_por uuid references public.usuarios (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists talentos_organizacion_id_idx on public.talentos (organizacion_id);
create index if not exists talentos_creado_por_idx on public.talentos (creado_por);

drop trigger if exists set_updated_at on public.talentos;
create trigger set_updated_at
  before update on public.talentos
  for each row execute function public.set_updated_at();

-- Dependencia circular con usuarios (un usuario con rol talento apunta a
-- su fila de talentos): se agrega la columna acá, ya con talentos creada.
alter table public.usuarios
  add column if not exists talento_id uuid references public.talentos (id);

create index if not exists usuarios_talento_id_idx on public.usuarios (talento_id);

-- Depende de la columna usuarios.talento_id recién agregada; por eso este
-- helper vive acá y no junto a current_organizacion_id()/current_rol() en
-- la migración de organizaciones_usuarios.
create or replace function public.current_talento_id()
returns uuid as $$
  select talento_id from public.usuarios where id = auth.uid();
$$ language sql stable security definer set search_path = public;

create table if not exists public.talento_plataformas (
  id uuid primary key default gen_random_uuid(),
  talento_id uuid not null references public.talentos (id) on delete cascade,
  plataforma text not null,
  usuario_plataforma text,
  seguidores integer,
  created_at timestamptz not null default now(),
  unique (talento_id, plataforma)
);

create table if not exists public.talento_tarifas (
  id uuid primary key default gen_random_uuid(),
  talento_id uuid not null references public.talentos (id) on delete cascade,
  plataforma text not null,
  tipo_contenido text not null,
  precio numeric(12, 2) not null,
  moneda text not null default 'USD',
  created_at timestamptz not null default now()
);

create index if not exists talento_tarifas_talento_id_idx on public.talento_tarifas (talento_id);

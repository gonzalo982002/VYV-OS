-- organizaciones + usuarios, y las funciones helper que usan las políticas
-- RLS de todas las tablas siguientes. Idempotente.

create table if not exists public.organizaciones (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  logo_url text,
  moneda_base text not null default 'USD',
  minimo_garantizado_mensual numeric(12, 2) not null default 350,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists set_updated_at on public.organizaciones;
create trigger set_updated_at
  before update on public.organizaciones
  for each row execute function public.set_updated_at();

-- usuarios.id = auth.users.id: cada usuario de la app es un usuario de
-- Supabase Auth con un perfil acá. talento_id se agrega en la migración de
-- talentos (dependencia circular: talentos.creado_por -> usuarios.id).
create table if not exists public.usuarios (
  id uuid primary key references auth.users (id) on delete cascade,
  organizacion_id uuid not null references public.organizaciones (id) on delete cascade,
  nombre text not null,
  email text not null,
  rol rol_usuario not null default 'vendedor',
  activo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists usuarios_organizacion_id_idx on public.usuarios (organizacion_id);
create index if not exists usuarios_rol_idx on public.usuarios (rol);

drop trigger if exists set_updated_at on public.usuarios;
create trigger set_updated_at
  before update on public.usuarios
  for each row execute function public.set_updated_at();

-- ---------- Helpers de sesión, usados por las políticas RLS ----------
-- security definer + search_path fijo: leen usuarios sin quedar atrapadas
-- en la propia RLS de esa tabla (evita recursión infinita en la policy).

create or replace function public.current_organizacion_id()
returns uuid as $$
  select organizacion_id from public.usuarios where id = auth.uid();
$$ language sql stable security definer set search_path = public;

create or replace function public.current_rol()
returns rol_usuario as $$
  select rol from public.usuarios where id = auth.uid();
$$ language sql stable security definer set search_path = public;

create or replace function public.is_admin()
returns boolean as $$
  select public.current_rol() = 'admin';
$$ language sql stable security definer set search_path = public;

create or replace function public.is_supervisor()
returns boolean as $$
  select public.current_rol() = 'supervisor';
$$ language sql stable security definer set search_path = public;

create or replace function public.is_vendedor()
returns boolean as $$
  select public.current_rol() = 'vendedor';
$$ language sql stable security definer set search_path = public;

create or replace function public.is_talento()
returns boolean as $$
  select public.current_rol() = 'talento';
$$ language sql stable security definer set search_path = public;

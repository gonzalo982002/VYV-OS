-- Cuentas, movimientos (todo lo que es dinero) y repartos entre talentos.
-- Idempotente.

create table if not exists public.cuentas (
  id uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null references public.organizaciones (id) on delete cascade,
  nombre text not null,
  moneda text not null default 'USD',
  saldo numeric(14, 2) not null default 0,
  tipo text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cuentas_organizacion_id_idx on public.cuentas (organizacion_id);

drop trigger if exists set_updated_at on public.cuentas;
create trigger set_updated_at
  before update on public.cuentas
  for each row execute function public.set_updated_at();

create table if not exists public.movimientos (
  id uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null references public.organizaciones (id) on delete cascade,
  tipo tipo_movimiento not null,
  estado estado_movimiento not null default 'pendiente',
  monto numeric(14, 2) not null,
  moneda text not null default 'USD',
  cuenta_id uuid references public.cuentas (id),
  campana_id uuid references public.campanas (id),
  oportunidad_id uuid references public.oportunidades (id),
  talento_id uuid references public.talentos (id),
  -- Vendedor dueño de una comisión, cuando tipo = 'comision'.
  usuario_id uuid references public.usuarios (id),
  descripcion text,
  fecha_vencimiento date,
  fecha_pago date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists movimientos_organizacion_id_idx on public.movimientos (organizacion_id);
create index if not exists movimientos_tipo_idx on public.movimientos (tipo);
create index if not exists movimientos_estado_idx on public.movimientos (estado);
create index if not exists movimientos_campana_id_idx on public.movimientos (campana_id);
create index if not exists movimientos_talento_id_idx on public.movimientos (talento_id);
create index if not exists movimientos_usuario_id_idx on public.movimientos (usuario_id);
create index if not exists movimientos_fecha_vencimiento_idx on public.movimientos (fecha_vencimiento);

drop trigger if exists set_updated_at on public.movimientos;
create trigger set_updated_at
  before update on public.movimientos
  for each row execute function public.set_updated_at();

-- Split de un pago entre varios talentos.
create table if not exists public.repartos (
  id uuid primary key default gen_random_uuid(),
  movimiento_id uuid not null references public.movimientos (id) on delete cascade,
  talento_id uuid not null references public.talentos (id),
  monto numeric(14, 2) not null,
  created_at timestamptz not null default now()
);

create index if not exists repartos_movimiento_id_idx on public.repartos (movimiento_id);
create index if not exists repartos_talento_id_idx on public.repartos (talento_id);

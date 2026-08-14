-- oportunidades (cotización + trato comercial fusionados) e ítems.
-- Idempotente.

create table if not exists public.oportunidades (
  id uuid primary key default gen_random_uuid(),
  organizacion_id uuid not null references public.organizaciones (id) on delete cascade,
  cliente_id uuid not null references public.clientes (id) on delete cascade,
  vendedor_id uuid references public.usuarios (id),
  etapa etapa_oportunidad not null default 'contacto',
  moneda text not null default 'USD',
  caso_comision caso_comision,
  -- Solo aplica al caso "referido" (rango 5%-10%, requiere aprobación).
  porcentaje_comision_referido numeric(5, 2),
  comision_aprobada boolean not null default false,
  regla_facturacion regla_facturacion not null default 'pago_unico',
  cuotas_cantidad integer,
  fecha_proxima_accion date,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint oportunidades_referido_rango check (
    caso_comision <> 'referido'
    or (porcentaje_comision_referido between 5 and 10)
  )
);

create index if not exists oportunidades_organizacion_id_idx on public.oportunidades (organizacion_id);
create index if not exists oportunidades_cliente_id_idx on public.oportunidades (cliente_id);
create index if not exists oportunidades_vendedor_id_idx on public.oportunidades (vendedor_id);
create index if not exists oportunidades_etapa_idx on public.oportunidades (etapa);

drop trigger if exists set_updated_at on public.oportunidades;
create trigger set_updated_at
  before update on public.oportunidades
  for each row execute function public.set_updated_at();

create table if not exists public.oportunidad_items (
  id uuid primary key default gen_random_uuid(),
  oportunidad_id uuid not null references public.oportunidades (id) on delete cascade,
  talento_id uuid not null references public.talentos (id),
  plataforma text,
  tipo_contenido text not null,
  cantidad integer not null default 1,
  -- Lo que cobra el creador. Nunca se le suma el fee de agencia.
  precio_talento numeric(12, 2) not null default 0,
  -- Lo que suma la agencia. El cliente paga precio_talento + fee_agencia.
  fee_agencia numeric(12, 2) not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists oportunidad_items_oportunidad_id_idx on public.oportunidad_items (oportunidad_id);
create index if not exists oportunidad_items_talento_id_idx on public.oportunidad_items (talento_id);

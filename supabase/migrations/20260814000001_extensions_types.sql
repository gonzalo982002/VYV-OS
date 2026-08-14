-- Extensiones y tipos enumerados base. Idempotente.

create extension if not exists pgcrypto;

-- Tipos enumerados: se crean solo si no existen (Postgres no soporta
-- "create type if not exists").
do $$ begin
  create type rol_usuario as enum ('admin', 'supervisor', 'vendedor', 'talento');
exception when duplicate_object then null; end $$;

do $$ begin
  create type etapa_oportunidad as enum ('contacto', 'propuesta', 'negociacion', 'ganada', 'perdida');
exception when duplicate_object then null; end $$;

do $$ begin
  create type caso_comision as enum (
    'delegada_implementar',
    'conseguida_cerrada',
    'recurrente_gestiona',
    'recurrente_delegada',
    'referido'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type regla_facturacion as enum ('pago_unico', 'deposito_saldo', 'cuotas', 'mensual');
exception when duplicate_object then null; end $$;

do $$ begin
  create type estado_campana as enum ('activa', 'pausada', 'finalizada');
exception when duplicate_object then null; end $$;

do $$ begin
  create type estado_paso as enum ('bloqueado', 'pendiente', 'hecho', 'omitido');
exception when duplicate_object then null; end $$;

do $$ begin
  create type tipo_movimiento as enum ('cobro', 'gasto', 'pago_talento', 'comision', 'transferencia');
exception when duplicate_object then null; end $$;

do $$ begin
  create type estado_movimiento as enum ('pendiente', 'completado');
exception when duplicate_object then null; end $$;

do $$ begin
  create type tipo_agenda as enum ('tarea', 'evento');
exception when duplicate_object then null; end $$;

do $$ begin
  create type estado_agenda as enum ('pendiente', 'hecho');
exception when duplicate_object then null; end $$;

-- Trigger genérico para mantener updated_at al día en cualquier tabla que
-- lo tenga. Se reutiliza en todas las migraciones siguientes.
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

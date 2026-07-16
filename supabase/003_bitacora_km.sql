-- ============================================================
-- 003 — Bitácora de kilometraje del operador + enlace a unidad Draco
-- Ejecutar en el SQL Editor de Supabase después de 002.
-- ============================================================

-- 1) Enlace operador ↔ unidad Draco. Se usa para autopoblar
--    envios.tracking_movil_id al asignar el operador.
alter table operadores add column if not exists movil_id text;

-- 2) BITÁCORA DE KILOMETRAJE
create table if not exists bitacora_km (
  id bigint generated always as identity primary key,
  envio_id uuid not null references envios(id) on delete cascade,
  operador_id uuid references operadores(id),
  tipo text not null check (tipo in ('inicial','intermedio','final')),
  kilometraje int not null check (kilometraje >= 0),
  lat double precision,
  lng double precision,
  nota text,
  created_at timestamptz not null default now()
);

create index if not exists idx_bitacora_envio
  on bitacora_km (envio_id, created_at);

-- Un solo registro 'inicial' y 'final' por envío; intermedios son múltiples.
create unique index if not exists uq_bitacora_inicial
  on bitacora_km (envio_id) where tipo = 'inicial';
create unique index if not exists uq_bitacora_final
  on bitacora_km (envio_id) where tipo = 'final';

-- 3) RLS
alter table bitacora_km enable row level security;

drop policy if exists "Lectura pública de bitácora" on bitacora_km;
create policy "Lectura pública de bitácora" on bitacora_km
  for select using (true);

drop policy if exists "Operador registra km de su envío" on bitacora_km;
create policy "Operador registra km de su envío" on bitacora_km
  for insert to authenticated with check (
    operador_id = auth.uid()
    and exists (select 1 from envios e
                where e.id = envio_id and e.operador_id = auth.uid())
  );

-- 4) REALTIME (opcional: para que el admin vea km en vivo)
do $$
begin
  alter publication supabase_realtime add table bitacora_km;
exception when duplicate_object then null;
end $$;

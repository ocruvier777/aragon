-- ============================================================
-- 002 — Rastreo por operador (estilo Uber). Reemplaza Draco.
-- Ejecutar en el SQL Editor de Supabase del proyecto de rastreo.
-- ============================================================

-- 1) OPERADORES (perfil ligado a auth.users)
create table if not exists operadores (
  id uuid primary key references auth.users(id) on delete cascade,
  nombre text not null,
  telefono text,
  unidad_nombre text,
  unidad_placas text,
  activo boolean not null default true,
  created_at timestamptz default now()
);

-- 2) ENVIOS: nuevo flujo de estatus + operador asignado
alter table envios drop constraint if exists envios_estatus_check;
alter table envios add constraint envios_estatus_check
  check (estatus in (
    'pendiente',
    'en_camino_a_recoleccion',
    'carga_recogida',
    'en_transito',
    'entregado',
    'cancelado'
  ));
alter table envios add column if not exists operador_id uuid references operadores(id);
-- tracking_movil_id (Draco) queda obsoleto; se deja nullable y se eliminará después.

-- 3) POSICIONES (histórico de GPS que manda el operador)
create table if not exists posiciones (
  id bigint generated always as identity primary key,
  envio_id uuid not null references envios(id) on delete cascade,
  operador_id uuid references operadores(id),
  lat double precision not null,
  lng double precision not null,
  velocidad double precision,   -- km/h
  rumbo double precision,       -- grados 0-360
  precision_m double precision, -- exactitud GPS (m)
  bateria int,                  -- % batería del teléfono (opcional)
  created_at timestamptz not null default now()
);
create index if not exists idx_posiciones_envio_fecha
  on posiciones (envio_id, created_at desc);

-- 4) EVENTOS_ENVIO (bitácora de cambios de estatus hechos por el operador)
create table if not exists eventos_envio (
  id bigint generated always as identity primary key,
  envio_id uuid not null references envios(id) on delete cascade,
  operador_id uuid references operadores(id),
  estatus text not null,
  lat double precision,
  lng double precision,
  nota text,
  created_at timestamptz not null default now()
);
create index if not exists idx_eventos_envio
  on eventos_envio (envio_id, created_at desc);

-- 5) TRIGGER: al insertar un evento, sincroniza estatus + fechas del envío
create or replace function aplicar_evento_envio()
returns trigger language plpgsql security definer as $$
begin
  update envios
     set estatus = new.estatus,
         fecha_salida = case
            when fecha_salida is null
                 and new.estatus in ('en_camino_a_recoleccion','en_transito')
            then now() else fecha_salida end,
         fecha_entrega_real = case
            when new.estatus = 'entregado' then now()
            else fecha_entrega_real end,
         updated_at = now()
   where id = new.envio_id;
  return new;
end; $$;

drop trigger if exists eventos_envio_aplica on eventos_envio;
create trigger eventos_envio_aplica
  after insert on eventos_envio
  for each row execute function aplicar_evento_envio();

-- 6) RLS
alter table operadores    enable row level security;
alter table posiciones    enable row level security;
alter table eventos_envio enable row level security;

-- operadores: el operador ve su propio perfil; admin gestiona todo
drop policy if exists "Operador ve su perfil" on operadores;
create policy "Operador ve su perfil" on operadores
  for select to authenticated using (id = auth.uid());
drop policy if exists "Admin gestiona operadores" on operadores;
create policy "Admin gestiona operadores" on operadores
  for all to authenticated using (true) with check (true);

-- posiciones: operador inserta solo para SU envío; lectura pública (vista del cliente)
drop policy if exists "Lectura pública de posiciones" on posiciones;
create policy "Lectura pública de posiciones" on posiciones
  for select using (true);
drop policy if exists "Operador inserta posición de su envío" on posiciones;
create policy "Operador inserta posición de su envío" on posiciones
  for insert to authenticated with check (
    operador_id = auth.uid()
    and exists (select 1 from envios e
                where e.id = envio_id and e.operador_id = auth.uid())
  );

-- eventos_envio: mismo criterio
drop policy if exists "Lectura pública de eventos" on eventos_envio;
create policy "Lectura pública de eventos" on eventos_envio
  for select using (true);
drop policy if exists "Operador registra evento de su envío" on eventos_envio;
create policy "Operador registra evento de su envío" on eventos_envio
  for insert to authenticated with check (
    operador_id = auth.uid()
    and exists (select 1 from envios e
                where e.id = envio_id and e.operador_id = auth.uid())
  );

-- envios: ya existe "Lectura pública de envíos por guía" (select using true),
-- así que el operador puede leer sus envíos. No se tocan las políticas admin.

-- 7) REALTIME: publicar para suscripción en vivo desde el cliente
-- (idempotente: ignora el error si la tabla ya está en la publicación)
do $$
begin
  alter publication supabase_realtime add table posiciones;
exception when duplicate_object then null;
end $$;
do $$
begin
  alter publication supabase_realtime add table eventos_envio;
exception when duplicate_object then null;
end $$;

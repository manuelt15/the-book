-- The Book · esquema inicial
--
-- Cuatro tablas: sessions, session_players, buys y cashouts. Todo el dinero va en
-- céntimos enteros (integer), nunca en float ni decimal.
--
-- Cómo se aplica:
--   1. Supabase CLI: `supabase db push` desde la raíz del repo, con el proyecto enlazado.
--   2. SQL editor del panel de Supabase: pegar este fichero y ejecutar.
--
-- Este fichero usa auth.users y auth.uid(), que solo existen en Supabase. Para validar la
-- sintaxis contra un Postgres pelado hay que crear antes un esquema auth de prueba.

create table public.sessions (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  played_on date not null,
  place text not null check (length(btrim(place)) > 0),
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now()
);

create table public.session_players (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.sessions (id) on delete cascade,
  name text not null check (length(btrim(name)) > 0),
  position integer not null,
  unique (session_id, position),
  -- Clave compuesta para que buys y cashouts no puedan apuntar a un jugador de otra sesión.
  unique (id, session_id)
);

create table public.buys (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  player_id uuid not null,
  kind text not null check (kind in ('buyin', 'rebuy')),
  amount_cents integer not null check (amount_cents > 0),
  created_at timestamptz not null default now(),
  foreign key (player_id, session_id)
    references public.session_players (id, session_id) on delete cascade
);

create table public.cashouts (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null,
  player_id uuid not null,
  amount_cents integer not null check (amount_cents >= 0),
  created_at timestamptz not null default now(),
  unique (player_id),
  foreign key (player_id, session_id)
    references public.session_players (id, session_id) on delete cascade
);

create index sessions_owner_id_idx on public.sessions (owner_id);
create index buys_session_id_idx on public.buys (session_id);
create index buys_player_id_idx on public.buys (player_id, session_id);
create index cashouts_session_id_idx on public.cashouts (session_id);

-- RLS activado en las cuatro tablas. Cada fila queda atada al dueño de su sesión.
alter table public.sessions enable row level security;
alter table public.session_players enable row level security;
alter table public.buys enable row level security;
alter table public.cashouts enable row level security;

create policy "sessions_owner" on public.sessions
  for all
  to authenticated
  using (owner_id = (select auth.uid()))
  with check (owner_id = (select auth.uid()));

create policy "session_players_owner" on public.session_players
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.sessions s
      where s.id = session_id and s.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.sessions s
      where s.id = session_id and s.owner_id = (select auth.uid())
    )
  );

create policy "buys_owner" on public.buys
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.sessions s
      where s.id = session_id and s.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.sessions s
      where s.id = session_id and s.owner_id = (select auth.uid())
    )
  );

create policy "cashouts_owner" on public.cashouts
  for all
  to authenticated
  using (
    exists (
      select 1
      from public.sessions s
      where s.id = session_id and s.owner_id = (select auth.uid())
    )
  )
  with check (
    exists (
      select 1
      from public.sessions s
      where s.id = session_id and s.owner_id = (select auth.uid())
    )
  );

-- Permisos explícitos para el rol autenticado. Hacen falta porque el proyecto se creó
-- con «Grant API access to new tables automatically» desmarcado, así que nada está
-- concedido por defecto. El RLS de arriba es lo que filtra las filas; el GRANT solo abre
-- la puerta de la tabla. Sin GRANT, PostgREST responde «permission denied for table».
grant select, insert, update, delete on public.sessions to authenticated;
grant select, insert, update, delete on public.session_players to authenticated;
grant select, insert, update, delete on public.buys to authenticated;
grant select, insert, update, delete on public.cashouts to authenticated;


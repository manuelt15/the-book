-- The Book · seed de un libro ficticio para el proyecto de demo
--
-- Qué hace: deja en las cuatro tablas dos sesiones inventadas y ya cuadradas, del dueño que se
-- indique abajo. Una CERRADA (Lavapiés, 2026-11-21, 5 jugadores, con recompras) cuya liquidación
-- está equilibrada al céntimo, y una ABIERTA (Malasaña, 2026-11-28, 4 jugadores, con recompras).
-- Los nombres y los importes son inventados (D10). El único correo del fichero es de example.com.
--
-- Cómo se aplica, en este orden:
--   1. Ejecuta supabase/migrations/0001_schema.sql en el SQL Editor y pulsa Run.
--   2. Crea el usuario de prueba en Authentication → Users → Add user
--      (con «Auto Confirm User» marcado, para poder entrar sin confirmar el correo).
--   3. Escribe ese correo en la línea marcada más abajo, pega este fichero entero en el SQL Editor
--      y pulsa Run.
--
-- Resultado esperado: «Success. No rows returned». Los mensajes informativos (NOTICE) aparecen en
-- la pestaña de mensajes del editor; no son un error.
--
-- Idempotente: todas las filas llevan id fijo y se insertan con «on conflict do nothing», así que
-- pegar el fichero dos veces no duplica nada ni revienta por clave duplicada. Si el correo de
-- abajo no existe en auth.users, no se inserta ninguna fila y el NOTICE lo dice.
--
-- Todas las columnas son las de 0001_schema.sql. El dinero va en céntimos enteros (integer) y las
-- claves ajenas de buys y cashouts son compuestas (player_id, session_id), así que este fichero
-- inserta sesiones → jugadores → compras → cajas, en ese orden, dentro de una sola transacción.

do $$
declare
  -- ✏️ CAMBIA SOLO ESTA LÍNEA: el correo del usuario de prueba creado en Authentication → Users.
  v_email constant text := 'demo@example.com';
  v_owner uuid;
begin
  select u.id into v_owner from auth.users u where u.email = v_email;

  if v_owner is null then
    raise notice 'The Book seed: no hay ningún usuario con el correo «%» en auth.users. No se ha insertado nada. Crea el usuario en Authentication → Users y vuelve a ejecutar el seed.', v_email;
    return;
  end if;

  -- ---------------------------------------------------------------------------------------------
  -- Sesión 1 · CERRADA, 2026-11-21, Lavapiés. Jugadores y compras:
  --   Ana    buy-in 20.00 + recompras 20.00 y 5.00 = 45.00   caja 69.00   neto +24.00
  --   Bruno  buy-in 20.00 + recompra 10.00          = 30.00   caja 21.00   neto  -9.00
  --   Carla  buy-in 20.00 + recompras 10.00 y 10.00 = 40.00   caja 25.00   neto -15.00
  --   Diego  buy-in 20.00 + recompra 20.00          = 40.00   caja 55.00   neto +15.00
  --   Elena  buy-in 20.00 + recompra 10.00          = 30.00   caja 15.00   neto -15.00
  --   Entradas 185.00 = cajas 185.00. Saldos: +24.00, -9.00, -15.00, +15.00, -15.00 → suman 0.
  --   Liquidación real que produce settle() (mínimo de transferencias, 3):
  --   Carla→Diego 15.00; Elena→Ana 15.00; Bruno→Ana 9.00.
  -- ---------------------------------------------------------------------------------------------
  insert into public.sessions (id, owner_id, played_on, place, status)
  values ('11111111-1111-1111-1111-111111111111', v_owner, date '2026-11-21', 'Lavapiés', 'closed')
  on conflict do nothing;

  insert into public.session_players (id, session_id, name, position) values
    ('11111111-1111-1111-1111-111111111001', '11111111-1111-1111-1111-111111111111', 'Ana',   1),
    ('11111111-1111-1111-1111-111111111002', '11111111-1111-1111-1111-111111111111', 'Bruno', 2),
    ('11111111-1111-1111-1111-111111111003', '11111111-1111-1111-1111-111111111111', 'Carla', 3),
    ('11111111-1111-1111-1111-111111111004', '11111111-1111-1111-1111-111111111111', 'Diego', 4),
    ('11111111-1111-1111-1111-111111111005', '11111111-1111-1111-1111-111111111111', 'Elena', 5)
  on conflict do nothing;

  insert into public.buys (id, session_id, player_id, kind, amount_cents) values
    ('11111111-1111-1111-1111-111111112001', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111001', 'buyin', 2000),
    ('11111111-1111-1111-1111-111111112002', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111001', 'rebuy', 2000),
    ('11111111-1111-1111-1111-111111112003', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111001', 'rebuy',  500),
    ('11111111-1111-1111-1111-111111112004', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111002', 'buyin', 2000),
    ('11111111-1111-1111-1111-111111112005', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111002', 'rebuy', 1000),
    ('11111111-1111-1111-1111-111111112006', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111003', 'buyin', 2000),
    ('11111111-1111-1111-1111-111111112007', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111003', 'rebuy', 1000),
    ('11111111-1111-1111-1111-111111112008', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111003', 'rebuy', 1000),
    ('11111111-1111-1111-1111-111111112009', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111004', 'buyin', 2000),
    ('11111111-1111-1111-1111-111111112010', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111004', 'rebuy', 2000),
    ('11111111-1111-1111-1111-111111112011', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111005', 'buyin', 2000),
    ('11111111-1111-1111-1111-111111112012', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111005', 'rebuy', 1000)
  on conflict do nothing;

  insert into public.cashouts (id, session_id, player_id, amount_cents) values
    ('11111111-1111-1111-1111-111111113001', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111001', 6900),
    ('11111111-1111-1111-1111-111111113002', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111002', 2100),
    ('11111111-1111-1111-1111-111111113003', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111003', 2500),
    ('11111111-1111-1111-1111-111111113004', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111004', 5500),
    ('11111111-1111-1111-1111-111111113005', '11111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111005', 1500)
  on conflict do nothing;

  -- ---------------------------------------------------------------------------------------------
  -- Sesión 2 · ABIERTA, 2026-11-28, Malasaña. Sin cajas: la sesión sigue en juego.
  --   Ana    buy-in 20.00 + recompra 20.00 = 40.00
  --   Bruno  buy-in 20.00 + recompra 10.00 = 30.00
  --   Carla  buy-in 20.00                  = 20.00
  --   Diego  buy-in 20.00 + recompra 20.00 = 40.00
  --   Bote 130.00.
  -- ---------------------------------------------------------------------------------------------
  insert into public.sessions (id, owner_id, played_on, place, status)
  values ('22222222-2222-2222-2222-222222222222', v_owner, date '2026-11-28', 'Malasaña', 'open')
  on conflict do nothing;

  insert into public.session_players (id, session_id, name, position) values
    ('22222222-2222-2222-2222-222222222001', '22222222-2222-2222-2222-222222222222', 'Ana',   1),
    ('22222222-2222-2222-2222-222222222002', '22222222-2222-2222-2222-222222222222', 'Bruno', 2),
    ('22222222-2222-2222-2222-222222222003', '22222222-2222-2222-2222-222222222222', 'Carla', 3),
    ('22222222-2222-2222-2222-222222222004', '22222222-2222-2222-2222-222222222222', 'Diego', 4)
  on conflict do nothing;

  insert into public.buys (id, session_id, player_id, kind, amount_cents) values
    ('22222222-2222-2222-2222-222222223001', '22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222001', 'buyin', 2000),
    ('22222222-2222-2222-2222-222222223002', '22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222001', 'rebuy', 2000),
    ('22222222-2222-2222-2222-222222223003', '22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222002', 'buyin', 2000),
    ('22222222-2222-2222-2222-222222223004', '22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222002', 'rebuy', 1000),
    ('22222222-2222-2222-2222-222222223005', '22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222003', 'buyin', 2000),
    ('22222222-2222-2222-2222-222222223006', '22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222004', 'buyin', 2000),
    ('22222222-2222-2222-2222-222222223007', '22222222-2222-2222-2222-222222222222', '22222222-2222-2222-2222-222222222004', 'rebuy', 2000)
  on conflict do nothing;

  raise notice 'The Book seed: libro ficticio listo para «%» (2 sesiones, 9 jugadores, 19 compras, 5 cajas).', v_email;
end
$$;

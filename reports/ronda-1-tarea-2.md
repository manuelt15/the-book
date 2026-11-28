# Ronda 1 · Tarea 2 — Informe de Testing

- **Ronda:** 1
- **Tarea:** 2 — seed ficticio (`supabase/seed.sql`) para el proyecto de demo, y D10 verificable
- **Rama:** `feat/modo-demo-publico`
- **Commit revisado:** `ea15c36` — `feat(db): seed ficticio para el proyecto de demo`
  (`git show --numstat`: `116 0 supabase/seed.sql`; nada más)
- **Fichero auditado:** `supabase/seed.sql`, 116 líneas, `sha256`
  `8efb7b968d147412fbc5ae557d3bd0dcd5e3833d1122329b33a3f4162bc4f48c` (leído sin modificar)
- **Fecha:** 2026-11-28 (CET)
- **Revisor:** Testing
- **Entorno:** macOS, Node v26.12.1, PostgreSQL 17.12 (Homebrew), sin proyecto Supabase alojado.
  Para validar el SQL levanté un **clúster Postgres temporal** con `initdb`/`pg_ctl` en
  `:55432` (fuera del rango 3000-3010), le apliqué `0001_schema.sql` sin cambios, con un esquema
  `auth` de prueba (`auth.users`, `auth.uid()`) y el rol `authenticated`. **Clúster parado y
  borrado** al terminar; `procesos-abiertos.py` → «limpio», puertos 3000-3010 libres. No se ha
  tocado el seed, ni código, ni tests, ni README; no hay commit ni push.

## Veredicto por punto

| # | Punto del encargo | Veredicto | Prueba (hecho, no lectura) |
|---|---|---|---|
| 1 | **D10**: el fichero existe, es ficticio y su único correo es de `example.com` | **PASA** | `supabase/seed.sql` existe y está versionado (116 líneas). `grep -oE '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+'` devuelve **una sola** coincidencia: `demo@example.com` (línea 29, `v_email`). No hay ningún otro `@`, ni `.com`/`.es`/`.net` fuera de esa línea y su comentario. Los jugadores son Ana, Bruno, Carla, Diego y Elena (5 en una sesión, 4 en la otra), sin apellidos, sin teléfonos, sin direcciones y sin identificadores reales: los `uuid` son literales de relleno (`1111…`, `2222…`). |
| 2 | Cada columna del seed existe en `0001_schema.sql` con el mismo tipo | **PASA** | Comprobado dos veces: (a) cotejo de las 4 listas de columnas del seed con las 4 `create table` de la migración; (b) **la migración se aplicó tal cual en Postgres 17 y el seed entró sin un solo error** (`ON_ERROR_STOP=1`, exit 0) — un tipo distinto o una columna inexistente habría reventado. `information_schema.columns` sobre ese esquema confirma 21 columnas y **0 columnas `not null` sin default que el seed deje sin rellenar**. |
| 3 | Cuadre numérico de la sesión cerrada | **PASA** | Parseado el SQL (no los comentarios) con un script propio: compras **18500** céntimos = cajas **18500**; netos `Ana +2400, Bruno -900, Carla -1500, Diego +1500, Elena -1500` → **suman 0**. En la base recién sembrada, la misma consulta por subconsultas da idéntico resultado. La liquidación la calculé llamando al `settle()` real del repo: `Carla→Diego 1500`, `Elena→Ana 1500`, `Bruno→Ana 900` — **exactamente** lo que dice el comentario de las líneas 47-48, y son 3 transferencias, el mínimo (5 jugadores − 2 bloques de suma cero). |
| 4 | Idempotencia: pegado dos veces no duplica ni falla | **PASA** | Ejecutado **tres veces** seguidas el mismo fichero con `psql -v ON_ERROR_STOP=1`: exit 0 las tres, y tras cada una `sessions=2 players=9 buys=19 cashouts=5` sin variar. El mecanismo está en el SQL: todos los `id` son literales fijos y los cuatro `insert` llevan `on conflict do nothing`. |
| 5 | Camino de error: correo inexistente en `auth.users` → no inserta y avisa | **PASA** | Con `auth.users` vacía: exit 0, `NOTICE: The Book seed: no hay ningún usuario con el correo «demo@example.com» en auth.users. No se ha insertado nada…` y `sessions=0 players=0 buys=0 cashouts=0`. El `return;` del bloque `do` corta antes del primer `insert`. No lanza excepción: es un aviso, como promete la cabecera. |
| 6 | **D7**: `tsc`, tests y build; y el commit solo añade el seed | **PASA** | `npx tsc --noEmit` → `TSC_EXIT=0`; `npm test` (`vitest run`) → 15 ficheros, 108 tests, `TEST_EXIT=0`; `npm run build` → `BUILD_EXIT=0`. `git show --numstat ea15c36` → `116 0 supabase/seed.sql`, un único fichero, autor `manuelt15 <195821676+manuelt15@users.noreply.github.com>`. |
| 7 | «Pegable» en un Supabase **alojado** (SQL Editor, botón Run, pestaña de mensajes) | **NO VERIFICABLE AQUÍ** | No hay proyecto Supabase accesible en este entorno ni credenciales. Lo que sí está probado es el SQL: el fichero, **byte a byte**, se ejecutó en PostgreSQL 17.12 con el esquema de `0001_schema.sql` sin modificar y solo un `auth` mínimo de prueba. Queda sin probar el envoltorio de la UI (el texto «Success. No rows returned», la pestaña de mensajes) y la versión exacta del motor del proyecto alojado. |

## Fallos

**Ninguno.** Los seis puntos del contrato pasan y el seed entra en un Postgres real sin tocar una
línea. Lo que sigue no son fallos del seed: son cosas que puede aprender quien lo use mal, y una
que el repositorio no puede cerrar solo.

### Observaciones no bloqueantes

- **O1 · El `NOTICE` final puede mentir si cambias el correo con el libro ya sembrado.** El mensaje
  de la línea 114 se emite siempre que exista un usuario con ese correo, sin comprobar que las
  sesiones hayan quedado suyas. Con las dos sesiones ya creadas por el usuario A, ejecutar el seed
  con el correo del usuario B responde `libro ficticio listo para «otro@example.com» (2 sesiones,
  9 jugadores, 19 compras, 5 cajas)` y, sin embargo, las sesiones siguen siendo de A y B ve **0
  filas** con RLS activo. Los `on conflict do nothing` protegen de duplicar; no protegen de creer
  que has sembrado tu libro. Impacto: solo al reejecutar con otro correo (o al recrear el usuario).
  Reproducción abajo, en «O1».
- **O2 · Nadie en el repositorio apunta al seed.** `git grep seed` fuera del propio fichero solo
  encuentra el modo demo en TypeScript (`lib/sessions/demo-store.ts`) y la línea de D10 en
  `DIRECTRICES.md`. El `README.md` no menciona `supabase/seed.sql`, no hay `supabase/config.toml`
  (así que `supabase db reset` no lo aplicaría) y `supabase db push` no ejecuta seeds. El único
  manual de uso es la cabecera del propio fichero: suficiente para pegarlo, insuficiente para que
  alguien lo encuentre.
- **O3 · El seed escribe `status = 'closed'` directamente**, sin pasar por la API de cierre. Los
  números cuadran al céntimo (punto 3), así que el estado es coherente, pero el seed no ejercita la
  regla D4: si mañana cambia lo que se exige para cerrar, el seed seguirá insertando una sesión
  cerrada que ya no cumple.
- **O4 · `cashouts` tiene `unique (player_id)` global** (`0001_schema.sql:49`): una caja por jugador
  en toda la base. El seed lo respeta (5 jugadores cerrados, 5 cajas). No es un defecto del seed,
  pero conviene saberlo antes de ampliarlo.

## Evidencia de los comandos

### Estado del repositorio y commit

```console
$ date && git branch --show-current && git status --short && git log --oneline -3
Sat Nov 28 18:44:59 CET 2026
feat/modo-demo-publico
(árbol limpio)
ea15c36 feat(db): seed ficticio para el proyecto de demo
ba22bcf docs(reports): ronda 2 tarea 1 - APTO tras corregir F1 y F2
9da873e fix(readme): F1 F2 sesion abierta y modo en runtime

$ git show ea15c36 --numstat
116	0	supabase/seed.sql

$ git show ea15c36 --format='%an <%ae>%n%s' --stat
manuelt15 <195821676+manuelt15@users.noreply.github.com>
feat(db): seed ficticio para el proyecto de demo
 supabase/seed.sql | 116 ++++++++++++++++++++++++++++++++++++++++++
 1 file changed, 116 insertions(+)

$ sha256sum supabase/seed.sql && wc -l supabase/seed.sql
8efb7b968d147412fbc5ae557d3bd0dcd5e3833d1122329b33a3f4162bc4f48c  supabase/seed.sql
     116 supabase/seed.sql
```

### Punto 1 · D10, el fichero es ficticio y usa `example.com`

```console
$ grep -n -oE '[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+' supabase/seed.sql | sort | uniq -c
   1 29:demo@example.com

$ grep -nE '@|\.com|\.es|\.net' supabase/seed.sql
6:-- Los nombres y los importes son inventados (D10). El único correo del fichero es de example.com.
29:  v_email constant text := 'demo@example.com';

$ grep -oE "'(Ana|Bruno|Carla|Diego|Elena|Fermín|Lucía|Marta|Pablo)'" supabase/seed.sql | sort | uniq -c
   2 'Ana'
   2 'Bruno'
   2 'Carla'
   2 'Diego'
   1 'Elena'
```

Un solo correo, de `example.com` (RFC 2606, dominio reservado para documentación). Cero apellidos,
cero teléfonos, cero direcciones. `Lavapiés` y `Malasaña` son nombres de barrio, no datos de nadie;
los `uuid` son literales de relleno.

### Punto 2 · Columnas del seed contra la migración

Las columnas que inserta el seed, literalmente:

```console
$ grep -n "insert into public" supabase/seed.sql
50:  insert into public.sessions (id, owner_id, played_on, place, status)
54:  insert into public.session_players (id, session_id, name, position) values
62:  insert into public.buys (id, session_id, player_id, kind, amount_cents) values
77:  insert into public.cashouts (id, session_id, player_id, amount_cents) values
93:  insert into public.sessions (id, owner_id, played_on, place, status)
97:  insert into public.session_players (id, session_id, name, position) values
104:  insert into public.buys (id, session_id, player_id, kind, amount_cents) values
```

Cotejo con `0001_schema.sql` y, sobre todo, con la base real donde se aplicó la migración:

```console
$ psql ... -c "select table_name, ordinal_position, column_name, data_type, is_nullable,
                column_default is not null as tiene_default
                from information_schema.columns where table_schema='public' order by 1,2;"
 table_name    | pos | column_name  |        data_type         | is_nullable | tiene_default
 buys            |   1 | id           | uuid                     | NO          | t
 buys            |   2 | session_id   | uuid                     | NO          | f
 buys            |   3 | player_id    | uuid                     | NO          | f
 buys            |   4 | kind         | text                     | NO          | f
 buys            |   5 | amount_cents | integer                  | NO          | f
 buys            |   6 | created_at   | timestamp with time zone | NO          | t
 cashouts        |   1 | id           | uuid                     | NO          | t
 cashouts        |   2 | session_id   | uuid                     | NO          | f
 cashouts        |   3 | player_id    | uuid                     | NO          | f
 cashouts        |   4 | amount_cents | integer                     | NO          | f
 cashouts        |   5 | created_at   | timestamp with time zone | NO          | t
 session_players |   1 | id           | uuid                     | NO          | t
 session_players |   2 | session_id   | uuid                     | NO          | f
 session_players |   3 | name         | text                     | NO          | f
 session_players |   4 | position     | integer                  | NO          | f
 sessions        |   1 | id           | uuid                     | NO          | t
 sessions        |   2 | owner_id     | uuid                     | NO          | t
 sessions        |   3 | played_on    | date                     | NO          | f
 sessions        |   4 | place        | text                     | NO          | f
 sessions        |   5 | status       | text                     | NO          | t
 sessions        |   6 | created_at   | timestamp with time zone | NO          | t
(21 rows)

# Columnas NOT NULL sin default que el seed no rellene (consulta con la lista del seed incrustada):
 table_name | column_name
------------+-------------
(0 rows)
```

El seed pasa `uuid` a las `uuid`, `date '2026-11-21'` a `played_on`, enteros a los `amount_cents` y
texto a `place`/`name`/`kind`/`status`. La única columna que no rellena es `created_at`, que tiene
`default now()`. Los `check` de la migración (`status in ('open','closed')`, `kind in
('buyin','rebuy')`, `amount_cents > 0` en `buys` y `>= 0` en `cashouts`, `btrim(place) <> ''`) se
cumplen en las 35 filas insertadas (2 sesiones + 9 jugadores + 19 compras + 5 cajas): si uno solo
fallara, la ejecución habría abortado con `ON_ERROR_STOP=1`.

Preparación del clúster de prueba (esquema `auth` mínimo, tal como exige la cabecera de la
migración para validarla contra un Postgres pelado):

```console
$ LANG=C LC_ALL=C initdb -D data -U postgres --auth=trust --locale=C --encoding=UTF8
INITDB=0
$ LC_ALL=C pg_ctl -D data -l pg.log -o "-p 55432 -c listen_addresses=127.0.0.1" start
server started ; START=0
$ psql -p 55432 -tAc 'select version();'
PostgreSQL 17.12 (Homebrew) on aarch64-apple-darwin25.6.0, compiled by Apple clang ...

$ psql -d thebook -f supabase/migrations/0001_schema.sql
MIGRATION_EXIT=0        # 4 tablas, 4 políticas (select count(*) from pg_policies → 4), 4 GRANT
```

Nota de montaje: la migración necesita el rol `authenticated` y el esquema `auth` para aplicarse en
un Postgres pelado (la propia cabecera lo dice de `auth`; del rol no). Con los dos creados, la
migración entra limpia. Eso es entorno de prueba, no defecto de la migración.

### Punto 3 · Cuadre recalculado por mí

Script propio que parsea los `insert` del SQL (sin leer los comentarios) y suma por jugador:

```console
$ python3 cuadre.py
cols players ['id','session_id','name','position'] 9
cols buys ['id','session_id','player_id','kind','amount_cents'] 19
cols cashouts ['id','session_id','player_id','amount_cents'] 5

== sesion 11111111-… jugadores 5 compras 12 cajas 5
  suma compras: 18500 suma cajas: 18500
  Ana    compras   4500 cajas   6900 neto  +2400
  Bruno  compras   3000 cajas   2100 neto   -900
  Carla  compras   4000 cajas   2500 neto  -1500
  Diego  compras   4000 cajas   5500 neto  +1500
  Elena  compras   3000 cajas   1500 neto  -1500
  suma netos: 0
  ids unicos: True

== sesion 22222222-… jugadores 4 compras 7 cajas 0
  suma compras: 13000 suma cajas: 0
  Ana -4000 | Bruno -3000 | Carla -2000 | Diego -4000   suma netos: -13000
  ids unicos: True
```

Los 13 000 de la sesión abierta son el «Bote 130.00» del comentario y no son un descuadre: la sesión
sigue en juego y aún no tiene cajas, así que `settle()` **debe** rechazarla:

```console
$ node --input-type=module -e "import { settle } from './lib/settlement/settle.ts'; …"
balances_1111.json [{"player":"Ana","cents":2400},{"player":"Bruno","cents":-900},
                    {"player":"Carla","cents":-1500},{"player":"Diego","cents":1500},
                    {"player":"Elena","cents":-1500}]
  settle: [{"from":"Carla","to":"Diego","cents":1500},{"from":"Elena","to":"Ana","cents":1500},
           {"from":"Bruno","to":"Ana","cents":900}]
balances_2222.json [{"player":"Ana","cents":-4000},{"player":"Bruno","cents":-3000},
                    {"player":"Carla","cents":-2000},{"player":"Diego","cents":-4000}]
  settle lanza: Los saldos no suman cero: faltan 13000 céntimos.
```

Contraste con el comentario del seed (líneas 41-48):

| Jugador | Comentario del seed | Recalculado | Liquidación del comentario | `settle()` real |
|---|---|---|---|---|
| Ana | 45.00 → 69.00, +24.00 | 4500 → 6900, **+2400** | recibe 15.00 de Elena y 9.00 de Bruno | `Elena→Ana 1500`, `Bruno→Ana 900` ✔ |
| Bruno | 30.00 → 21.00, −9.00 | 3000 → 2100, **−900** | paga 9.00 a Ana | `Bruno→Ana 900` ✔ |
| Carla | 40.00 → 25.00, −15.00 | 4000 → 2500, **−1500** | paga 15.00 a Diego | `Carla→Diego 1500` ✔ |
| Diego | 40.00 → 55.00, +15.00 | 4000 → 5500, **+1500** | recibe 15.00 de Carla | `Carla→Diego 1500` ✔ |
| Elena | 30.00 → 15.00, −15.00 | 3000 → 1500, **−1500** | paga 15.00 a Ana | `Elena→Ana 1500` ✔ |
| **Totales** | 185.00 = 185.00; saldos suman 0 | **18500 = 18500; suman 0** | 3 transferencias | **3 transferencias** ✔ |

Las 3 transferencias son el mínimo: de los 5 saldos, 2 bloques suman cero (`Diego+Carla`,
`Ana+Bruno+Elena`), y 5 − 2 = 3. No puede haber 3 bloques, porque un bloque de un solo jugador
exigiría un saldo cero y ninguno lo es.

La misma cuenta, pero **contra la base sembrada** (subconsultas independientes por jugador, sin
`join` entre `buys` y `cashouts` para no multiplicar filas):

```console
$ psql -d thebook -c "select p.name, (select sum(amount_cents) from buys b where b.player_id=p.id) compras,
                             (select coalesce(sum(amount_cents),0) from cashouts c where c.player_id=p.id) cajas, …
                      where p.session_id='1111…' order by neto desc;"
 name  | compras | cajas | neto
-------+---------+-------+------
 Ana   |    4500 |  6900 |  2400
 Diego |    4000 |  5500 |  1500
 Bruno |    3000 |  2100 |  -900
 Carla |    4000 |  2500 | -1500
 Elena |    3000 |  1500 | -1500

$ psql -d thebook -tAc "with n as (…) select 'suma de netos = '||sum(neto)||' (jugadores con saldo
                                  distinto de 0: '||count(*) filter (where neto<>0)||')' from n;"
suma de netos = 0 (jugadores con saldo distinto de 0: 5)

$ psql -d thebook -c "select s.place, s.status, s.played_on,
        (select sum(amount_cents) from buys b where b.session_id=s.id) compras,
        (select coalesce(sum(amount_cents),0) from cashouts c where c.session_id=s.id) cajas,
        (select count(*) from session_players p where p.session_id=s.id) jugadores,
        (s.owner_id = (select id from auth.users where email='demo@example.com')) dueno_ok
      from sessions s order by s.played_on;"
   place   | status | played_on  | compras | cajas | jugadores | dueno_ok
-----------+--------+------------+---------+-------+-----------+----------
 Lavapiés  | closed | 2026-11-21 |   18500 | 18500 |         5 | t
 Malasaña  | open   | 2026-11-28 |   13000 |     0 |         4 | t
```

### Punto 4 · Idempotencia: tres ejecuciones

```console
$ psql -d thebook -v ON_ERROR_STOP=1 -f supabase/seed.sql     # 1ª
NOTICE:  The Book seed: libro ficticio listo para «demo@example.com»
         (2 sesiones, 9 jugadores, 19 compras, 5 cajas).
DO
SEED1_EXIT=0
sessions=2 players=9 buys=19 cashouts=5

$ psql -d thebook -v ON_ERROR_STOP=1 -f supabase/seed.sql     # 2ª
NOTICE:  … (mismo mensaje) …
SEED2_EXIT=0
sessions=2 players=9 buys=19 cashouts=5

$ psql -d thebook -v ON_ERROR_STOP=1 -f supabase/seed.sql     # 3ª
SEED3_EXIT=0
sessions=2 players=9 buys=19 cashouts=5
```

Sin `duplicate key value violates unique constraint`, sin crecimiento de filas. Los recuentos del
`NOTICE` (2/9/19/5) coinciden con lo que hay en la base y con lo que conté parseando el fichero
(9 jugadores = 5 + 4; 19 compras = 12 + 7; 5 cajas).

### Punto 5 · Camino de error, correo que no existe

```console
$ psql -d thebook -tAc "select count(*) from auth.users;"
0
$ psql -d thebook -v ON_ERROR_STOP=1 -f supabase/seed.sql
SEED_NOUSER_EXIT=0
DO
NOTICE:  The Book seed: no hay ningún usuario con el correo «demo@example.com» en auth.users.
         No se ha insertado nada. Crea el usuario en Authentication → Users y vuelve a ejecutar el seed.

$ psql -d thebook -tAc "select 'sessions='||(select count(*) from public.sessions)||
    ' players='||(select count(*) from public.session_players)||
    ' buys='||(select count(*) from public.buys)||' cashouts='||(select count(*) from public.cashouts);"
sessions=0 players=0 buys=0 cashouts=0
```

Exit 0 y sin excepción: avisa, no falla, y no deja filas a medias. Los mensajes en español usan
`raise notice`, así que no tiñen de rojo la ejecución.

### Punto 6 · D7 y alcance del commit

```console
$ npx tsc --noEmit; echo "TSC_EXIT=$?"
TSC_EXIT=0

$ npm test; echo "TEST_EXIT=$?"
> the-book@0.1.0 test
> vitest run
 RUN  v5.1.2 the-book

 Test Files  15 passed (15)
      Tests  108 passed (108)
   Start at  18:44:41
   Duration  318ms (import 50%, tests 26%, transform 17%, worker 7%)
TEST_EXIT=0

$ npm run build; echo "BUILD_EXIT=$?"
▲ Next.js 16.4.6 (Turbopack)
  Finished TypeScript in 665ms ...
✓ Generating static pages using 9 workers (11/11) in 100ms
Route (app): / , /_not-found , /api/login , /api/sessions , /api/sessions/[id]/close ,
/api/sessions/[id]/delete , /api/sessions/[id]/rebuy , /auth/signout , /login , /sessions ,
/sessions/[id] , /sessions/new ; ƒ Proxy (Middleware)
BUILD_EXIT=0
```

(Los exit code están leídos sin tubería: el comando se lanzó solo, la salida se guardó en un log y
`$?` se captura en la línea siguiente.)

### O1 · El `NOTICE` final no comprueba de quién son las sesiones

Reproducción en una segunda base, con una **copia** del seed en el directorio de trabajo temporal
(el fichero del repo no se ha tocado):

```console
$ psql -d thebook2 -tAc "insert into auth.users (email) values ('demo@example.com') returning id;"
usuarioA=2460a9c5-1fbd-4606-8468-ebcb57a20b36
$ psql -d thebook2 -f supabase/seed.sql
NOTICE:  … libro ficticio listo para «demo@example.com» …
DO

$ sed 's|demo@example.com|otro@example.com|' supabase/seed.sql > seed-otro.sql   # solo la copia
$ psql -d thebook2 -tAc "insert into auth.users (email) values ('otro@example.com') returning id;"
usuarioB=c30831b8-e13f-49b6-ba17-4d6e32061e93
$ psql -d thebook2 -f seed-otro.sql
NOTICE:  The Book seed: libro ficticio listo para «otro@example.com» (2 sesiones, 9 jugadores,
         19 compras, 5 cajas).
DO
EXIT=0

$ psql -d thebook2 -c "select s.place, u.email from public.sessions s join auth.users u on u.id=s.owner_id;"
  place   |       email
----------+-------------------
 Lavapiés | demo@example.com
 Malasaña | demo@example.com

$ psql -d thebook2 -c "set role authenticated; select count(*) as sesiones_visibles from public.sessions;"
 sesiones_visibles
-------------------
                 0
```

El usuario B recibe un «listo» y un libro vacío. Sugerencia para Develop (no lo arreglo yo): antes
del `NOTICE` final, comprobar `(select owner_id from public.sessions where id = '1111…') = v_owner`
y, si no coincide, avisar de que el libro ya existe a nombre de otro usuario.

### Limpieza

```console
$ pg_ctl -D data stop -m fast
server stopped ; STOP=0
$ rm -rf data seed-otro.sql

$ python3 ~/.hermes/scripts/procesos-abiertos.py
Puertos de preview (3000-3010): limpios
Veredicto: limpio

$ lsof -nP -iTCP -sTCP:LISTEN | awk '… /:(30[0-9][0-9]|55432)/'
(sin filas)
```

## Qué queda sin cubrir y por qué

1. **El Supabase alojado (UI del SQL Editor).** Aquí no hay proyecto ni credenciales. Probé el SQL
   en PostgreSQL 17.12, que es el motor que Supabase usa hoy, con el esquema de la migración sin
   tocar y un `auth.users` de la forma mínima que el seed consulta (`id`, `email`). Lo que no puedo
   firmar es el envoltorio de la UI: que el editor muestre «Success. No rows returned», que los
   `NOTICE` aparezcan en su pestaña, o que el proyecto del dueño esté en la misma versión mayor.
   En `psql` la salida del bloque `do` es `DO`, no ese texto. Cerrarlo exige pegar el fichero una vez
   en el proyecto real y adjuntar la captura; el repositorio no puede probarlo solo.
2. **Comportamiento del seed con RLS y como `authenticated`.** Lo ejecuté como superusuario, que es
   como corre el SQL Editor de Supabase (rol `postgres`, con `bypassrls`). Si alguien lo ejecuta
   como `authenticated` desde la API, las políticas lo frenarían. No hay un camino documentado para
   eso y no lo considero un caso a cubrir, pero queda dicho.
3. **Nada vigila el seed automáticamente.** El cuadre, los tipos y la idempotencia los he comprobado
   a mano, una vez. No hay test que impida que un cambio futuro en `0001_schema.sql` o en el seed
   rompa el cuadre. Sería un `node:test`/`vitest` que parsee `seed.sql` y compruebe
   «compras = cajas» y «netos suman 0» en la sesión cerrada; lo propongo, no lo escribo en esta
   ronda porque el encargo no lo pide y tocaría añadir un test sin haberlo visto fallar contra un
   defecto real.
4. **`O3`**: el seed inserta la sesión ya `closed` sin pasar por la API, así que no ejercita D4.

## Veredicto final

**APTO.**

D10 deja de ser «no verificable»: el artefacto que cita la directriz existe, es ficticio y su único
correo es `demo@example.com`. Además el seed no es decorativo: se aplicó sobre el esquema real en
PostgreSQL 17 sin un error, tres veces seguidas sin duplicar, con un camino de error que avisa y no
inserta, y con la sesión cerrada cuadrada al céntimo (18 500 = 18 500, saldos que suman 0), cuya
liquidación coincide exactamente con la que calcula el `settle()` del repo. `tsc`, los 108 tests y
el build pasan; el commit solo añade `supabase/seed.sql`.

Queda un pendiente declarado, **no bloqueante y fuera del alcance del repositorio**: la ejecución en
un Supabase alojado y el texto de su UI no se han podido probar aquí. Si el dueño quiere ese cierre,
es un pegado en el proyecto real y una captura, no un cambio de código.

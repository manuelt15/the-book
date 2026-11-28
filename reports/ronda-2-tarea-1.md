# Ronda 2 · Tarea 1 — Informe de Testing

- **Ronda:** 2
- **Tarea:** 1 — modo demo público sin base de datos ni login, y README real
- **Rama:** `feat/modo-demo-publico`
- **Commit revisado:** `11e0b23` — `fix(readme): F1 F2 sesion abierta y modo en runtime`
- **Diff revisado:** `git show 11e0b23` (solo `README.md`, 20 insertadas / 10 borradas)
- **Fecha:** 2026-11-28 18:41 CET
- **Revisor:** Testing
- **Alcance de la ronda:** cerrar F1 y F2 del informe de ronda 1 y confirmar que D7 no se ha roto.
- **Entorno:** macOS, Node v26.12.1, Next.js 16.4.6. Pruebas con `.env.local` apartado (sin variables
  `NEXT_PUBLIC_*` en el shell): `npm run dev` en `:3007` y `next start` en `:3008`. **Todos los
  servidores parados** al terminar, puertos 3000-3010 limpios, `.env.local` restaurado (sha256
  idéntico al de partida) y navegador de pruebas cerrado.

## Veredicto por punto

| Punto | Qué se comprobó | Veredicto | Prueba (hecho, no lectura) |
|---|---|---|---|
| **F1** | El paso 3 del README se puede seguir de verdad: sesión abierta, importes, mensaje exacto y cierre con el céntimo devuelto | **PASA** | `npm run dev -- -p 3007` sin `.env.local`. `/sessions` lista **una sola** sesión `Open`: `2026-11-28 · Malasaña · Open · 3 · 90.00`. En `/sessions/s1`: fecha `2026-11-28`, Malasaña, `OPEN`, `POT IN 90.00`, tabla `Ana IN 40.00`, `Bruno IN 30.00`, `Carla IN 20.00` y formulario con `cashOut_p1..p3` + botón *Close session*. Con `40.00 / 30.00 / 19.99` el navegador muestra **«The pot does not balance: 0.01 missing.»**, la sesión sigue `OPEN`, el bote sigue `90.00` y la columna `OUT` queda en `-` para los tres (nada escrito). Con `40.00 / 30.00 / 20.00` cierra: aviso «The session is closed. The balances are settled.», estado `CLOSED`, `POT IN 90.00` / `POT OUT 90.00`, `OUT 40.00 / 30.00 / 20.00`. El paso 4 también cuadra: `/sessions/s2` da `Ana +17.50`, `Bruno -17.50`, `Carla 0.00` y una transferencia `Bruno to Ana 17.50`. |
| **F2** | La frase nueva sobre el modo en runtime es cierta, con un mismo build arrancado dos veces | **PASA** | Un solo `npm run build` (sin `.env.local`, `env \| grep -c NEXT_PUBLIC` → `0`), `BUILD_EXIT=0`. Arranque 1, mismo build, sin variables: `/sessions` → `HTTP 200` con «This deployment has no database settings.» Arranque 2, mismo build, `NEXT_PUBLIC_SUPABASE_URL=https://dummy.supabase.co` y `NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-anon-key`: `/sessions` → `307`, `location: /login`; `/sessions/s1` → `307` a `/login`; `/login` → `200` con el formulario de acceso. Sin rebuild entre los dos arranques. El bundle estático del build no contiene `supabase.co`, que es exactamente lo que dice la letra pequeña del README (la copia del cliente se fija al compilar). |
| **D7** | Tipos, tests y build siguen en verde | **PASA** | `npx tsc --noEmit` → `TSC_EXIT=0`; `npm test` → 15 ficheros, 108 tests, `TEST_EXIT=0`; `npm run build` → `BUILD_EXIT=0`. Salidas abajo. |
| **D7-bis** | El commit no toca nada más que el README | **PASA** | `git show --name-only --format="" 11e0b23` → solo `README.md`; `git status --porcelain` vacío antes y después; HEAD `11e0b23`. |
| **O1** | Ruido de errores en modo `misconfigured` (ronda 1) | **OBSERVACIÓN** (no bloqueante) | Sigue igual: con `next start` y sin variables, **cada** petición escribe **2** bloques `⨯ Error: Falta NEXT_PUBLIC_SUPABASE_URL en .env.local.` en el log (uno con digest de `lib/sessions/data.ts`, otro desde `app/(book)/sessions/page.tsx`). Medido: tras la petición de arranque 2 bloques; tras una petición más, 4. La pantalla responde `200` y no filtra nada al usuario. |

## Fallos

Ninguno. F1 y F2 quedan cerrados con hechos, no con lectura del README.

## Observaciones no bloqueantes

- **O1 · Ruido de errores en modo `misconfigured`.** Sin cambios respecto a la ronda 1: el `return`
  temprano del layout no impide que la página ejecute su carga de datos, así que el log se llena de
  errores en cada petición. No es visible para el usuario y no rompe ninguna directriz. Se mantiene
  como observación, no como fallo; el arreglo (un guardia también en `bookStore()`) sigue pendiente
  y es decisión del orquestador si entra en alcance.
- **O2 · Términos de poker en español.** Fuera del alcance de esta ronda (el commit no toca el
  glosario); no se ha vuelto a evaluar.
- **Nota de método, no del producto.** Con `next dev`, abrir por `127.0.0.1:3007` hace que Next
  bloquee `/_next/hmr` por origen distinto («Blocked cross-origin request … from "127.0.0.1"») y la
  página no hidrata: el formulario de cierre hace un `GET` nativo. Por `localhost:3007`, que es la URL
  que da el README, hidrata y todo funciona. Afecta solo a la forma de probar, no al flujo del
  revisor; se deja escrito para que nadie lo confunda con un fallo del formulario.

## Evidencia de los comandos

### Estado del repositorio y alcance del commit

```console
$ git log --oneline -3 && git status --porcelain && git branch --show-current
11e0b23 fix(readme): F1 F2 sesion abierta y modo en runtime
0d26dbf docs(reports): ronda 1 tarea 1 - NO APTO con dos fallos de documentacion (F1, F2)
f8af200 docs(readme): README en inglés para probar la app sin ayuda
feat/modo-demo-publico

$ git show --stat 11e0b23
commit 11e0b237092a3dd14f4ec44278d24d02f075f04a
Author: manuelt15 <195821676+manuelt15@users.noreply.github.com>
Date:   Sat Nov 28 18:38:14 2026 +0100

    fix(readme): F1 F2 sesion abierta y modo en runtime

 README.md | 30 ++++++++++++++++++++----------
 1 file changed, 20 insertions(+), 10 deletions(-)

$ git show --name-only --format="" 11e0b23
README.md

$ date '+%Y-%m-%d %H:%M %Z' && node -v && npx next --version
2026-11-28 18:41 CET
v26.12.1
Next.js v16.4.6
```

### F1 · El paso 3 del README, ejecutado en el navegador

Punto de partida: `.env.local` apartado y ninguna variable en el shell.

```console
$ ls .env.local
ls: .env.local: No such file or directory
$ env | grep -E 'NEXT_PUBLIC|NODE_ENV'
SIN VARIABLES NEXT_PUBLIC/NODE_ENV EN EL SHELL

$ npm run dev -- -p 3007
▲ Next.js 16.4.6 (Turbopack)
✓ Ready in 129ms
```

Lista (texto de la página, `/sessions`): **una sola sesión abierta**.

```text
DEMO
Fictional data kept in memory. Nothing is saved, and it resets when the server restarts.
SESSIONS
Every session, settled.
Open ones take buy-ins and rebuys. Closed ones show who pays whom.
Date      Place      players   pot in
2026-11-28  Malasaña  Open      3   90.00
2026-11-21  Lavapiés  Closed    3   90.00
2026-11-14  Malasaña  Closed    3   60.00
```

`/sessions/s1`, antes de tocar nada: nombres e importes del README, uno a uno.

```text
2026-11-28
Malasaña
OPEN
3 PLAYERS
90.00 POT IN
WAITING FOR CASH-OUTS
PLAYER  BUY-INS  REBUYS  IN     OUT  NET
Ana     20.00    1       40.00  -    -
Bruno   20.00    1       30.00  -    -
Carla   20.00    0       20.00  -    -
CLOSE THE SESSION
Every player's cash-out. The session only closes when the pot balances to the cent.
Ana [   ]  Bruno [   ]  Carla [   ]
Close session
```

Formulario presente (`input[name=cashOut_p1..p3]`, botón `submit: Close session`), lo que faltaba en
la ronda 1. Relleno con los importes del README `40.00 / 30.00 / 19.99` y pulso *Close session*:

```text
Ana [40.00]  Bruno [30.00]  Carla [19.99]
⚠ The pot does not balance: 0.01 missing.
```

Estado tras el rechazo (misma página, `innerText`): la sesión sigue `OPEN`, `90.00 POT IN`, y los tres
con `OUT` en `-`. Nada escrito.

Cierre con el céntimo devuelto:

```text
The session is closed. The balances are settled.
2026-11-28
Malasaña
CLOSED
Session closed. Balances settled.
3 PLAYERS
90.00 POT IN
90.00 POT OUT
PLAYER  BUY-INS  REBUYS  IN     OUT    NET
Ana     20.00    1       40.00  40.00  0.00
Bruno   20.00    1       30.00  30.00  0.00
Carla   20.00    0       20.00  20.00  0.00
SETTLE UP
MINIMUM TRANSFERS
Nothing to settle.
```

Paso 4 del README (`/sessions/s2`, Lavapiés):

```text
2026-11-21
Lavapiés
CLOSED
90.00 POT IN
90.00 POT OUT
PLAYER  BUY-INS  REBUYS  IN     OUT    NET
Ana     20.00    1       40.00  57.50  +17.50
Bruno   20.00    1       30.00  12.50  -17.50
Carla   20.00    0       20.00  20.00  0.00
SETTLE UP
MINIMUM TRANSFERS
Bruno to Ana 17.50
```

### F2 · Un build sin variables, dos arranques

Build, con `.env.local` ausente y sin variables en el shell:

```console
$ ls .env.local
ls: .env.local: No such file or directory
$ env | grep -c NEXT_PUBLIC
0

$ npm run build
▲ Next.js 16.4.6 (Turbopack)
✓ Compiled successfully in 451ms
  Finished TypeScript in 623ms ...
✓ Generating static pages using 9 workers (11/11) in 97ms
BUILD_EXIT=0
```

Arranque 1, ese mismo build, **sin** variables (producción → `misconfigured`):

```console
$ npm start -- -p 3008
✓ Ready in 49ms

$ curl -s -w '\nHTTP=%{http_code}\n' http://127.0.0.1:3008/sessions
CONFIGURATION
This deployment has no database settings.
Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in the environment and restart. Demo mode is off in production on purpose: there, a demo would pass for the real app.
NEXT_PUBLIC_SUPABASE_URL · NEXT_PUBLIC_SUPABASE_ANON_KEY
HTTP=200

$ curl -s -o /dev/null -w 'HTTP=%{http_code}\n' http://127.0.0.1:3008/login
HTTP=200
```

Arranque 2, el **mismo** build (sin volver a compilar), **con** las dos variables exportadas:

```console
$ NEXT_PUBLIC_SUPABASE_URL=https://dummy.supabase.co \
  NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-anon-key \
  npm start -- -p 3008
✓ Ready in 48ms

$ curl -s -D - -o /dev/null http://127.0.0.1:3008/sessions
HTTP/1.1 307 Temporary Redirect
location: /login

$ curl -s -o /dev/null -w 'HTTP=%{http_code} location=%{redirect_url}\n' http://127.0.0.1:3008/sessions/s1
HTTP=307 location=http://127.0.0.1:3008/login

$ curl -s -o /dev/null -w 'HTTP=%{http_code}\n' http://127.0.0.1:3008/login
HTTP=200
```

Y en el navegador (`http://localhost:3008/sessions` → redirige a `/login`):

```text
The Book
EN  ES
SIGN IN
The ledger is private.
One account and no sign-up. Every session is only visible to its owner.
EMAIL
PASSWORD
Sign in
```

La letra pequeña del README también es cierta: el bundle del build hecho sin variables no lleva
valores inlinados.

```console
$ grep -rl "dummy.supabase.co" .next/static ; echo "dummy_en_bundle_exit=$?"
dummy_en_bundle_exit=1
$ grep -rlo "supabase\.co" .next/static | head -5
# (sin salida)
```

Es decir: el modo lo decide el entorno de arranque (307 a `/login` en cuanto hay variables), y lo que
quedó fijado en el build es solo la copia del cliente, que en este build está vacía. Eso es
exactamente lo que dice el párrafo nuevo de `README.md:57-65`, y la frase corregida de
`README.md:34-36` se cumplió en esta misma prueba: se aterrizó en `/login` sin `.env.local`, con las
variables exportadas en el shell.

### D7 · Tipos, tests y build

```console
$ npx tsc --noEmit; echo "TSC_EXIT=$?"
TSC_EXIT=0

$ npm test
 RUN  v5.1.2 the-book
 Test Files  15 passed (15)
      Tests  108 passed (108)
   Start at  18:39:59
   Duration  281ms (import 51%, tests 21%, transform 20%, worker 8%)
TEST_EXIT=0

$ npm run build
✓ Compiled successfully in 451ms
  Finished TypeScript in 623ms ...
✓ Generating static pages using 9 workers (11/11) in 97ms
BUILD_EXIT=0
```

### O1 · Dos errores por petición en `misconfigured`

```console
$ npm start -- -p 3008            # build sin variables
✓ Ready in 47ms
$ curl -s -o /dev/null -w 'HTTP=%{http_code}\n' http://127.0.0.1:3008/sessions
HTTP=200
$ grep -c 'Falta NEXT_PUBLIC_SUPABASE_URL' /tmp/thebook-o1.log
2
$ curl -s -o /dev/null -w 'HTTP=%{http_code}\n' http://127.0.0.1:3008/sessions
HTTP=200
$ grep -c 'Falta NEXT_PUBLIC_SUPABASE_URL' /tmp/thebook-o1.log
4

# log (recortado, un bloque por digest)
⨯ Error: Falta NEXT_PUBLIC_SUPABASE_URL en .env.local.
    at async s (.next/server/chunks/ssr/lib_sessions_data_ts_0-xxjc65s1crv._.js:1:9892)
  digest: '1229678019'
⨯ Error: Falta NEXT_PUBLIC_SUPABASE_URL en .env.local.
    at async k (.next/server/chunks/ssr/app_(book)_sessions_page_tsx_0vuryvjlnqqpl._.js:1:216)
  digest: '3296154044'
```

### Cierre: servidores parados, entorno restaurado

```console
$ lsof -nP -iTCP:3007 -sTCP:LISTEN ; lsof -nP -iTCP:3008 -sTCP:LISTEN
3007 LIBRE
3008 LIBRE
$ pgrep -fl "next start|next-server|next dev"
sin procesos next
$ python3 scripts/procesos-abiertos.py
Puertos de preview (3000-3010): limpios

$ shasum -a 256 .env.local /…/scratch/ronda2/env.local.backup
61139637f1083bccb6aa171843490bb5d34d1378f5cbb5b29a1f83ccf345a9d1  .env.local
61139637f1083bccb6aa171843490bb5d34d1378f5cbb5b29a1f83ccf345a9d1  …/env.local.backup
$ git status --porcelain ; git log --oneline -1
11e0b23 fix(readme): F1 F2 sesion abierta y modo en runtime
```

## Qué queda sin cubrir y por qué

Igual que en la ronda 1, y sin relación con este commit (que solo toca `README.md`):

- **D3:** sin un Supabase vivo ni un segundo usuario no se puede firmar como A y pedir la sesión de B.
- **D9:** no hay URL de producción en este entorno; `next start` local no demuestra el despliegue.
- **D10:** no existe `supabase/seed.sql`; el seed de la demo es TypeScript y no es el artefacto que
  pide la directriz.
- **Camino autenticado real** (cookies, `@supabase/ssr`, `proxy.ts` con una cuenta de verdad) y **RLS
  con dos usuarios**: siguen fuera del alcance de lo que se puede probar aquí.

## Veredicto

**APTO**

Motivo: F1 y F2 quedan cerrados con hechos —el paso 3 del README se sigue de principio a fin con el
mensaje exacto y el cierre al devolver el céntimo, y un mismo build cambia de modo al arrancarlo con
o sin variables, sin rebuild—; D7 sigue en verde (108 tests, `tsc` y build) y `11e0b23` solo toca
`README.md`. D3, D9 y D10 siguen sin ser verificables en este entorno, igual que en la ronda 1, y O1
se mantiene como observación no bloqueante.

*Testing no ha modificado código, tests, `README.md` ni `reports/README.md`; solo crea este informe.
No ha hecho commit ni push. Servidores de :3007 y :3008 parados, puertos 3000-3010 limpios,
`.env.local` restaurado con el mismo sha256 y navegador de pruebas cerrado.*

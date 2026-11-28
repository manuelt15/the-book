# Ronda 1 · Tarea 1 — Informe de Testing

- **Ronda:** 1
- **Tarea:** 1 — modo demo público sin base de datos ni login, y README real
- **Rama:** `feat/modo-demo-publico`
- **Diff revisado:** `git diff feat/pantallas-del-libro..HEAD`
- **Commits revisados:**
  - `313006f` — `feat(demo): modo demo en memoria sin base de datos ni login`
  - `f8af200` — `docs(readme): README en inglés para probar la app sin ayuda`
- **Fecha:** 2026-11-28 (CET)
- **Revisor:** Testing
- **Entorno:** macOS, Node v26.12.1, Next.js 16.4.6, sin proyecto Supabase vivo ni URL de producción.
  Servidor de desarrollo en `:3007` (sin `.env.local`) y `next start` en `:3008`; **ambos parados** al
  terminar. `.env.local` se apartó durante las pruebas del modo demo y se restauró después; los
  puertos 3000-3010 quedaron limpios.

## Veredicto por directriz

| ID | Directriz | Veredicto | Prueba (hecho, no lectura) |
|---|---|---|---|
| D1 | El dinero se guarda en céntimos enteros | **PASA** | `amount_cents integer` en las dos tablas de dinero (`supabase/migrations/0001_schema.sql:37,47`); `parseAmountToCents()` devuelve enteros y rechaza más de dos decimales; los 5 tests de `money.test.ts` pasan. Los únicos decimales en tests (`12.5`, `1000.5`) son entradas inválidas que se exige rechazar. |
| D2 | `settle()` liquida con el mínimo de transferencias | **PASA** | Tests exactos para 3, 4 y 7 jugadores; el de 7 exige 4 transferencias y una lista concreta. `npx vitest run lib/settlement/settle.test.ts --reporter=verbose`: los 3 tests D2 pasan (salida abajo). |
| D3 | Nadie ve una sesión que no es suya | **NO VERIFICABLE AQUÍ** | Requiere un Supabase vivo y dos usuarios (A pide la sesión de B y debe recibir 0 filas). En este entorno no hay proyecto Supabase accesible ni segundo usuario. Las políticas RLS existen (`0001_schema.sql:65-121`, `owner_id = auth.uid()`), pero leerlas no es comprobarlas. |
| D4 | La sesión solo cierra si buy-ins y cajas cuadran al céntimo | **PASA** | Contra el servidor demo: cierre con 1 céntimo de menos → `400 {"error":{"code":"potShort","params":{"amountCents":1}}}`; con 1 de más → `potOver` 1. La sesión sigue `Open` y sin cajas. Los tests de servicio cubren ambos casos. |
| D5 | Borrar una sesión deja el libro como estaba | **PASA** | Snapshot del libro y de la sesión `s2`; borrado de `s3` → la lista pasa de 3 a 2 filas y el HTML de `s2` queda byte a byte igual (`sha256` idéntico, `diff` sin cambios). El test de servicio comprueba además la cascada a hijos. |
| D6 | Los formularios muestran el mensaje del servidor | **PASA** | En pantalla, cierre descuadrado: «The pot does not balance: 0.01 missing.»; buy-in 0: «The buy-in for Ana is not valid. Write an amount above zero, with at most two decimals.» (texto `innerText` y capturas revisadas). |
| D7 | `npm run build`, `npx tsc --noEmit` y `npx vitest run` pasan | **PASA** | `tsc --noEmit` → exit 0; `vitest run` → 15 ficheros, 108 tests, todos en verde; `next build` → exit 0. Salidas abajo. |
| D8 | Ningún secreto en el repositorio | **PASA** | `git grep` de patrones de claves/tokens → sin coincidencias; `git ls-files` solo versiona `.env.example`; `git check-ignore -v .env.local` → `.gitignore:34:.env*`. |
| D9 | La app responde en producción sin login de Vercel | **NO VERIFICABLE AQUÍ** | No hay URL de producción ni despliegue en este entorno (`git grep` de `*.vercel.app` → sin resultados). Solo se pudo probar `next start` local, que no es producción. |
| D10 | Los datos semilla son ficticios y usan `example.com` | **NO VERIFICABLE AQUÍ** | No existe `supabase/seed.sql` en el repositorio, así que no hay el artefacto que la directriz manda leer. El seed de la demo es TypeScript (`lib/sessions/demo-store.ts`) y no contiene emails, pero eso no es lo que pide D10. |
| D11 | La interfaz está en inglés y el cambio traduce todo al español | **PASA** | Cambio EN→ES en `/sessions`, `/sessions/s2` y el calendario: «Todas las sesiones, cuadradas.», «Sesión cerrada. Saldos liquidados.», «LIQUIDAR», «TRANSFERENCIAS MÍNIMAS», «NOVIEMBRE 2026», y el error «La caja no cuadra: faltan 0,01.». Observación: «BUY-INS»/«buy-ins» se conserva como término de póker en ambos idiomas; no hay frases en inglés. |

## Fallos

### F1 · El README manda cerrar una sesión que ya está cerrada — BLOQUEANTE (documentación)

`README.md:86-88` dice:

> **Break the invariant.** Close the Lavapiés session with Bruno's cash-out one cent short (12.49
> instead of 12.50). It refuses with the exact difference: *The pot does not balance: 0.01 missing.*

Pero Lavapiés (`2026-11-21`) se siembra **cerrada**: los tres jugadores tienen `cashOutCents` en
`lib/sessions/demo-store.ts`, y el test de la demo exige `["open", "closed", "closed"]`. La pantalla
de `s2` no tiene formulario de cierre ni campos `cashOut_`; muestra «Session closed. Balances
settled.». El revisor no puede ejecutar el paso 3 tal como está escrito.

**Cómo reproducir**

```bash
# sin .env.local
npm run dev -- -p 3007
curl -s http://127.0.0.1:3007/sessions/s2 | grep -o 'cashOut_[a-zA-Z0-9]*' | sort -u
# (sin salida: no hay formulario de cierre)
curl -s http://127.0.0.1:3007/sessions/s2 | python3 -c \
  "import sys,re,html; t=sys.stdin.read(); t=re.sub(r'<script.*?</script>','',t,flags=re.S); t=re.sub(r'<[^>]+>','\n',t); print('\n'.join(x.strip() for x in html.unescape(t).splitlines() if x.strip()))" | head -20
# 2026-11-21
# Lavapiés
# Closed
# Session closed. Balances settled.
```

La sesión abierta es Malasaña `2026-11-28` (90.00, dos recompras). Para que el paso sea cierto, el
README debe apuntar a esa sesión con las cajas 40.00 / 30.00 / 19.99, o el seed debe dejar Lavapiés
abierta. No toco ni el README ni el código: lo devuelvo a Develop.

### F2 · El README afirma que un build sin variables se queda en demo/misconfigured, y no es cierto — BLOQUEANTE (documentación)

`README.md:56-57` dice:

> `NEXT_PUBLIC_*` variables are baked in at build time, so a build made without them stays in demo or
> misconfigured mode after you set them. Rebuild after changing the environment.

Comprobado con el **mismo build** hecho sin `.env.local` y sin variables en el shell: al arrancarlo
con las dos variables puestas, la app entra en modo Supabase y `/sessions` responde `307 /login`. El
modo del servidor se lee en tiempo de ejecución, no queda congelado en el build. La frase, tal como
está, es falsa.

**Cómo reproducir**

```bash
# .env.local ausente y sin NEXT_PUBLIC_* en el shell
npm run build                       # BUILD_EXIT=0
NEXT_PUBLIC_SUPABASE_URL=https://dummy.supabase.co \
NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-anon-key \
npm start -- -p 3008

curl -s -D - -o /dev/null http://127.0.0.1:3008/sessions
# HTTP/1.1 307 Temporary Redirect
# location: /login
```

El mismo build sin variables sirve la pantalla de configuración (`HTTP 200`, «This deployment has no
database settings.»), lo que confirma que la diferencia es el entorno de arranque. El README debe
decir que el servidor lee el entorno al arrancar y que solo los valores `NEXT_PUBLIC_*` del bundle de
cliente quedan fijados en build; el «rebuild after changing the environment» no es necesario para el
modo del servidor.

La misma imprecisión alcanza a `README.md:34` («If you land on a login page, you have a `.env.local`
with Supabase credentials in it»): se puede aterrizar en `/login` sin `.env.local`, con las variables
exportadas en el shell, que es exactamente lo que ocurrió en esta prueba.

### Observaciones no bloqueantes

- **O1 · Ruido de errores en modo `misconfigured`.** Con `next start` y sin variables, `/sessions`
  devuelve 200 con la pantalla de configuración, pero el log del servidor muestra
  `Error: Falta NEXT_PUBLIC_SUPABASE_URL en .env.local` desde `lib/sessions/data.ts`. El `return`
  temprano del layout no impide que la página ejecute su carga de datos. No es visible para el
  usuario, pero ensucia el log y merece un guardia también en `bookStore()`.
- **O2 · Términos de póker en español.** «BUY-INS» y «buy-ins» se mantienen en la versión española
  (tabla y texto de la lista). Es una decisión de glosario defendible, pero D11 dice «every string»;
  conviene que el README o el diccionario la declaren explícitamente.

## Evidencia de los comandos

### Estado del repositorio y commits

```console
$ date && git status --short && git branch --show-current && git log --oneline -6
Sat Nov 28 18:30:31 CET 2026
feat/modo-demo-publico
f8af200 docs(readme): README en inglés para probar la app sin ayuda
313006f feat(demo): modo demo en memoria sin base de datos ni login
1b46c91 fix(ui): el calendario y el desplegable se recortaban contra la tarjeta
375eff9 feat(ui): controles y avisos propios, sin nada nativo del navegador
97095eb fix(db): grant explicito al rol authenticated en las cuatro tablas
9fca72f feat(sesiones): login con Supabase y pantallas de sesion
```

### D7 · Tipos, tests y build

```console
$ npx tsc --noEmit; echo "TSC_EXIT=$?"
TSC_EXIT=0

$ npx vitest run
 RUN  v5.1.2 the-book

 Test Files  15 passed (15)
      Tests  108 passed (108)
   Start at  18:30:59
   Duration  275ms (import 49%, tests 22%, transform 22%, worker 7%)
VITEST_EXIT=0

$ npm run build
▲ Next.js 16.4.6 (Turbopack)
✓ Compiled successfully in 500ms
  Finished TypeScript in 626ms ...
✓ Generating static pages using 9 workers (11/11) in 81ms

Route (app)
┌ ƒ /
├ ƒ /_not-found
├ ƒ /api/login
├ ƒ /api/sessions
├ ƒ /api/sessions/[id]/close
├ ƒ /api/sessions/[id]/delete
├ ƒ /api/sessions/[id]/rebuy
├ ƒ /auth/signout
├ ƒ /login
├ ƒ /sessions
├   /sessions/[id]
│ └ ◐ /sessions/[id]
└ ƒ /sessions/new

ƒ Proxy (Middleware)
BUILD_EXIT=0
```

### D1 · Céntimos enteros

```console
$ grep -n "amount_cents" supabase/migrations/0001_schema.sql
37:  amount_cents integer not null check (amount_cents > 0),
47:  amount_cents integer not null check (amount_cents >= 0),

$ npx vitest run lib/sessions/money.test.ts --reporter=verbose
✓ parseAmountToCents > lee un importe sin decimales en céntimos enteros
✓ parseAmountToCents > acepta coma y punto como separador decimal
✓ parseAmountToCents > rechaza más de dos decimales, que no son céntimos enteros
✓ parseAmountToCents > rechaza negativos, vacíos, ceros a la izquierda y separadores de miles
✓ formatCents > escribe el importe con dos decimales en cada idioma
Test Files  1 passed (1)
     Tests  5 passed (5)

# Calculado aparte, sin pasar por el test (Node 26 importa el .ts):
$ node --input-type=module -e "
import { parseAmountToCents } from './lib/sessions/money.ts';
for (const s of ['20.00','19.99','0.01','1.999','-5','1,50','1.234,56']) console.log(JSON.stringify(s), '->', parseAmountToCents(s));
"
"20.00" -> 2000
"19.99" -> 1999
"0.01" -> 1
"1.999" -> null
"-5" -> null
"1,50" -> 150
"1.234,56" -> null
```

### D2 · Listas exactas de 3, 4 y 7 jugadores

```console
$ npx vitest run lib/settlement/settle.test.ts lib/sessions/money.test.ts lib/sessions/service.test.ts --reporter=verbose
✓ lib/settlement/settle.test.ts > settle > D2: tres jugadores se liquidan con dos transferencias
✓ lib/settlement/settle.test.ts > settle > D2: cuatro jugadores se liquidan con dos transferencias
✓ lib/settlement/settle.test.ts > settle > D2: siete jugadores se liquidan con cuatro transferencias
✓ lib/settlement/settle.test.ts > settle > rechaza saldos que no suman cero y dice cuánto falta
# (resto de tests del mismo comando, todos en verde; resumen al final)
Test Files  3 passed (3)
      Tests  28 passed (28)
```

Las listas que exige el test (no solo el número):

- 3 jugadores: `Bruno→Ana 400`, `Carla→Ana 600` (2 transferencias).
- 4 jugadores: `Carla→Ana 700`, `Diego→Bruno 300` (2).
- 7 jugadores: `Ana→Diego 900`, `Ana→Fermín 100`, `Bruno→Elena 800`, `Carla→Fermín 600` (4; el
  glotón daría 5).

Comprobado también llamando a `settle()` directamente, sin el test de por medio (tres llamadas, una
por conjunto; salida real):

```text
tres   [{"from":"Carla","to":"Ana","cents":600},{"from":"Bruno","to":"Ana","cents":400}]
cuatro [{"from":"Carla","to":"Ana","cents":700},{"from":"Diego","to":"Bruno","cents":300}]
siete  [{"from":"Ana","to":"Diego","cents":900},{"from":"Ana","to":"Fermín","cents":100},
        {"from":"Carla","to":"Fermín","cents":600},{"from":"Bruno","to":"Elena","cents":800}]
```

Las tres listas son exactamente las que exige el contrato (el orden de salida no es el orden del
test; el test ordena antes de comparar, y el número de transferencias es el mínimo).

### D4 · Un céntimo de menos y uno de más

```console
$ curl -s -w '\nHTTP=%{http_code}\n' -X POST http://127.0.0.1:3007/api/sessions/s1/close \
  -H 'content-type: application/json' \
  --data '{"cashouts":[{"playerId":"p1","amount":"40.00"},{"playerId":"p2","amount":"30.00"},{"playerId":"p3","amount":"19.99"}]}'
{"error":{"code":"potShort","params":{"amountCents":1}}}
HTTP=400

$ curl -s -w '\nHTTP=%{http_code}\n' -X POST http://127.0.0.1:3007/api/sessions/s1/close \
  -H 'content-type: application/json' \
  --data '{"cashouts":[{"playerId":"p1","amount":"40.00"},{"playerId":"p2","amount":"30.00"},{"playerId":"p3","amount":"20.01"}]}'
{"error":{"code":"potOver","params":{"amountCents":1}}}
HTTP=400
```

Estado tras el rechazo (la sesión sigue abierta y sin cajas):

```console
$ curl -s http://127.0.0.1:3007/sessions/s1 | python3 -c "import sys,re,html; t=sys.stdin.read(); t=re.sub(r'<script.*?</script>','',t,flags=re.S); t=re.sub(r'<[^>]+>','\n',t); print('\n'.join(x.strip() for x in html.unescape(t).splitlines() if x.strip()))"
Open
90.00
waiting for cash-outs
20.00
40.00
20.00
30.00
20.00
20.00
```

### D5 · Borrar sin tocar el resto del libro

`list-before/after.txt` y `s2-before/after.txt` son el HTML de `/sessions` y `/sessions/s2`
normalizado a texto con la misma extracción que en D4, antes y después del borrado.

```console
$ sha256sum s2-before.txt
656e0c8fb55b9b18383955438dc0e3f206d9b4593775a25fb5d7ba1337d57b29  s2-before.txt

$ curl -s -w '\nHTTP=%{http_code}\n' -X POST http://127.0.0.1:3007/api/sessions/s3/delete
{"value":{"deleted":true}}
HTTP=200

# lista antes: 2026-11-28 Malasaña Open 90.00 | 2026-11-21 Lavapiés Closed 90.00 | 2026-11-14 Malasaña Closed 60.00
# lista después: 2026-11-28 Malasaña Open 90.00 | 2026-11-21 Lavapiés Closed 90.00

$ sha256sum s2-after.txt
656e0c8fb55b9b18383955438dc0e3f206d9b4593775a25fb5d7ba1337d57b29  s2-after.txt
$ diff s2-before.txt s2-after.txt && echo 'SIN CAMBIOS'
SIN CAMBIOS
```

### D6 · Mensajes del servidor leídos en pantalla

Cierre descuadrado, texto `innerText` de la página:

```text
The pot does not balance: 0.01 missing.
```

Buy-in 0, texto `innerText` de la página:

```text
The buy-in for Ana is not valid. Write an amount above zero, with at most two decimals.
```

Capturas revisadas en la sesión de navegador: aviso ámbar bajo el formulario de cierre y bajo el
formulario de alta. El formulario no genera el texto: lo pinta `errorText(result.error, locale)` a
partir del código que devuelve la API.

### D8 · Secretos y `.env.local`

```console
$ git grep -nIE 'eyJ[A-Za-z0-9_-]{20,}|service_role[^ ]*key|SUPABASE_SERVICE|postgres(ql)?://[^ ]*:[^ ]*@|sk-[A-Za-z0-9]{20,}|BEGIN (RSA|OPENSSH|PRIVATE)' -- . ':(exclude)package-lock.json'
SIN COINCIDENCIAS

$ git ls-files | grep -E '(^|/)\.env'
.env.example

$ git check-ignore -v .env.local
.gitignore:34:.env*	.env.local
```

### D11 · Cambio de idioma

`/sessions` con la cookie `lang=es`:

```text
Nueva sesión
DEMO
DATOS FICTICIOS EN MEMORIA. NO SE GUARDA NADA Y SE REINICIA AL REINICIAR EL SERVIDOR.
SESIONES
Todas las sesiones, cuadradas.
Las abiertas admiten buy-ins y recompras. Las cerradas muestran quién paga a quién.
FECHA	LUGAR	JUGADORES	ENTRA
2026-11-28	Malasaña ABIERTA	3	90,00
2026-11-21	Lavapiés CERRADA	3	90,00
2026-11-14	Malasaña CERRADA	3	60,00
```

`/sessions/s2` en español:

```text
Sesión cerrada. Saldos liquidados.
JUGADOR	BUY-INS	RECOMPRAS	ENTRA	SALE	NETO
Ana	20,00	1	40,00	57,50	+17,50
Bruno	20,00	1	30,00	12,50	-17,50
Carla	20,00	0	20,00	20,00	0,00
LIQUIDAR
TRANSFERENCIAS MÍNIMAS
Bruno a Ana	17,50
```

Error de caja en español (mismo cierre con 0,01 de menos):

```text
La caja no cuadra: faltan 0,01.
```

Calendario en español:

```text
28 de noviembre de 2026
NOVIEMBRE 2026
LU MA MI JU VI SÁ DO
Fecha elegida
```

### Modo demo sin `.env.local`

```console
$ curl -s -o /dev/null -w 'HTTP=%{http_code}\n' http://127.0.0.1:3007/sessions
HTTP=200

# texto de la página
DEMO
Fictional data kept in memory. Nothing is saved, and it resets when the server restarts.
2026-11-28  Malasaña  Open    90.00
2026-11-21  Lavapiés  Closed  90.00
2026-11-14  Malasaña  Closed  60.00
```

Reinicio del servidor: la sesión borrada `s3` vuelve y el bote de `s1` vuelve a 90.00 (el seed se
rehace). Una recompra de 5.00 por la API se refleja en la página (`90.00` → `95.00`), lo que prueba
que páginas y rutas comparten el libro en `globalThis` como dice el README.

### F2 · Mismo build, variables puestas al arrancar

```console
# build hecho sin .env.local y sin variables en el shell
$ npm run build
BUILD_EXIT=0

$ NEXT_PUBLIC_SUPABASE_URL=https://dummy.supabase.co \
  NEXT_PUBLIC_SUPABASE_ANON_KEY=dummy-anon-key \
  npm start -- -p 3008
✓ Ready in 50ms

$ curl -s -D - -o /dev/null http://127.0.0.1:3008/sessions
HTTP/1.1 307 Temporary Redirect
location: /login

# contraste: el mismo build arrancado sin variables
$ npm start -- -p 3008
$ curl -s http://127.0.0.1:3008/sessions
HTTP=200
CONFIGURATION
This deployment has no database settings.
Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in the environment and restart.
# (el texto sigue; truncado aquí)
```

### F1 · Lavapiés ya está cerrada

```console
$ curl -s http://127.0.0.1:3007/sessions/s2 | grep -o 'cashOut_[a-zA-Z0-9]*' | sort -u
# (sin salida)

$ curl -s http://127.0.0.1:3007/sessions/s2 | python3 -c "import sys,re,html; t=sys.stdin.read(); t=re.sub(r'<script.*?</script>','',t,flags=re.S); t=re.sub(r'<[^>]+>','\n',t); print('\n'.join(x.strip() for x in html.unescape(t).splitlines() if x.strip()))"
2026-11-21
Lavapiés
Closed
Session closed. Balances settled.
# (filas de la tabla omitidas)
Carla	20.00	0	20.00	20.00	0.00
```

Y el seed/test lo fijan (resumen de las líneas relevantes):

```text
lib/sessions/demo-store.ts: SEEDS[1] = 2026-11-21 Lavapiés, los tres con cashOutCents
lib/sessions/demo-store.test.ts: expect(overview.map((session) => session.status)).toEqual(["open", "closed", "closed"]);
```

## Lo que el README acierta (comprobado)

Para que el jurado vea que no se ha revisado solo lo que falla:

- `Node.js 20.9 or newer`: `next/package.json` declara `engines.node: ">=20.9.0"`.
- «four tables, turns RLS on and grants the authenticated role»: 4 `create table`, 4 `enable row
  level security`, 4 `grant ... to authenticated` en `0001_schema.sql`.
- Los tres seeds y sus botes: 90.00 / 90.00 / 60.00; la sesión abierta tiene exactamente 2 recompras.
- La liquidación de Lavapiés: Ana +17.50, Bruno −17.50, una transferencia Bruno→Ana 17.50.
- «caps a session at 16 players»: `MAX_PLAYERS = 16` y `tooManyPlayers`.
- `npm test`, `npx tsc --noEmit`, `npm run build`, `npm run verify`: los scripts existen y los tres
  primeros pasan.
- «There are no real players, emails or personal data»: `git grep` de emails → ninguno.
- La demo reutiliza `createSession`/`addRebuy`/`closeSession` y `FakeStore`; no hay una segunda
  implementación de las reglas.

## Qué queda sin cubrir y por qué

- **D3:** sin Supabase vivo y sin un segundo usuario no puedo firmar como A y pedir la sesión de B.
  Las políticas están escritas, pero eso no es una prueba.
- **D9:** no hay URL pública ni despliegue; `next start` local no demuestra producción ni la ausencia
  de login de Vercel.
- **D10:** no existe `supabase/seed.sql`; el seed de la demo es TypeScript y no es el artefacto que
  pide la directriz.
- **Camino autenticado real:** cookies, `@supabase/ssr` y el redirect de `proxy.ts` con una cuenta
  real siguen sin probarse de extremo a extremo (el propio README lo declara).
- **RLS con dos usuarios:** no automatizado, como el README reconoce.

## Veredicto

**NO APTO**

Motivo: el README contiene dos afirmaciones falsas que afectan al flujo que se le promete al
revisor —cerrar Lavapiés, que ya está cerrada (F1), y que un build sin variables se queda en
demo/misconfigured (F2)— y, además, D3, D9 y D10 no son verificables en este entorno. D1, D2, D4,
D5, D6, D7, D8 y D11 pasan con la evidencia de arriba.

*Testing no ha modificado código, tests ni `reports/README.md`; no ha hecho commit ni push. Los
servidores de :3007 y :3008 están parados y los puertos 3000-3010 limpios.*

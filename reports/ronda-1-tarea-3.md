# Ronda 1 · Tarea 3 — Informe de Testing

- **Ronda:** 1
- **Tarea:** 3 — `ENTREGA.md` verificable paso a paso contra la app, respuestas reales del formulario y seed en el README
- **Rama:** `feat/modo-demo-publico`
- **Commit revisado:** `611d38f379e837cd6d3d33c04a0b07766977e860` — `docs(entrega): seed en el README y respuestas reales del formulario`
  (`git show --numstat`: `38 18 ENTREGA.md`, `10 1 README.md`; 48 inserciones / 19 borrados, dos ficheros, nada más)
- **Alcance de la ronda:** cada paso numerado de `ENTREGA.md` y el paso nuevo del `README`, ejecutados; las cinco
  respuestas; las dos notas de «Notes»; y que el commit no toque nada más.
- **Fecha:** 2026-11-28, 18:48–18:55 CET
- **Revisor:** Testing
- **Entorno:** macOS, Node v26.12.1, Next.js 16.4.6, PostgreSQL 17.12 (Homebrew). **Sin proyecto Supabase alojado,
  sin URL de producción y sin credenciales de la app.** La app se levantó desde un **clon limpio de `611d38f`** en
  `…/cache/scratch/thebook-demo` (sin `.env.local`, que es `gitignored` y por tanto no viaja al clon): `npm run dev`
  en `:3005` (demo) y `next start` sobre el mismo build en `:3006` con dos variables `NEXT_PUBLIC_*` de mentira para
  ver `/login`. El `.env.local` del repo **no se ha movido ni tocado**. Para las notas del seed, clúster Postgres
  temporal en `:55433`, parado y borrado al terminar. Servidores y navegador **cerrados**: `procesos-abiertos.py` →
  «limpio», puertos 3000-3010 libres. No se ha modificado ningún fichero del repo salvo este informe; sin commit ni push.

## Veredicto por paso de `ENTREGA.md`

| # | Paso (literal, con su línea) | Veredicto | Prueba (hecho, no lectura) |
|---|---|---|---|
| 0 | Cabecera `App [DATO]` / `Repo [DATO]` / `Test user [DATO: correo] / [DATO: contraseña]` (líneas 6-8) | **FALLA (F3)** | `grep -c '\[DATO' ENTREGA.md` → **3**. Los tres huecos siguen sin rellenar en el documento que va al jurado, y el paso 4 depende del tercero. |
| 1 | «Open the app in an incognito window. There is no Vercel login in front of it: the landing page loads with no account and no sign-in.» (13-14) | **PASA** (mitad local) | `curl` sin cookies y navegador nuevo: `GET /` → **HTTP 200**, portada completa (texto abajo), sin redirección y sin formulario de acceso. La parte «no Vercel login» va aparte, en la fila V. |
| 2a | «Look at the sample session. Five players, 180 euros in and out, and below it the settle-up table with the transfers that clear the balance.» (15-16) | **PASA** | Portada renderizada: métrica **5 players**, cinco filas (Ana, Bruno, Carla, Diego, Elena), **180,00 pot in / 180,00 pot out**, tabla *Settle up* debajo con **Bruno→Ana 22,00** y **Carla→Ana 10,50**. Comprobado aparte: `entra 18000 = sale 18000`, netos `+32,50 / −22,00 / −10,50 / 0 / 0` **suman 0**, y las dos transferencias suman **3250 = +32,50**. Ojo con O1: la portada se titula «Six players» (ver observaciones). |
| 2b | «The buttons on this page are decorative; the working app is under *Sessions*.» (16-17) | **FALLA (F1)** | Todos los controles de la portada son `<button>` **sin `href`**, incluido *Sessions*. Pulsado: la URL sigue en `/`. No hay ningún enlace a `/sessions` en la portada, así que el documento **no da ninguna forma de llegar a la app que funciona**. |
| 3 | «Flip the language switch to Spanish. Every label, every message and the dates change language; only the app's own title stays as it is.» (18-19) | **FALLA (F2)** | El cambio funciona (cookie `lang=es`, recarga, captura revisada) y traduce etiquetas, mensajes y fechas (`THURSDAY`→`JUEVES`, «The pot does not balance: 1.50 missing.»→«La caja no cuadra: faltan 1,50.»). Pero **no solo el título se queda igual**: el pie de la portada sigue en inglés en español («The Book · a session ledger for home games») y el subtítulo del logo también («/ session ledger»). |
| 4 | «Sign in at `/login` with the test user above.» (20) | **FALLA (F3)** | `/login` existe y es el formulario correcto (arranque con Supabase: `HTTP=200`, texto «SIGN IN / The ledger is private. / Email / Password / Sign in»). Pero «the test user above» es `[DATO: correo] / [DATO: contraseña]`: **no hay usuario con el que entrar**, así que el paso no se puede ejecutar. Además, en el modo que se arranca sin configuración, `/login` responde **307 → `/sessions`** (no hay acceso que hacer). Ver O4. |
| 5 | «Break the pot. Close a session with a cash-out that is one cent off. It has to refuse and tell you the exact amount missing.» (21-22) | **PASA** | En el navegador, sesión abierta Malasaña 2026-11-28 con `40.00 / 30.00 / 19.99`: aviso **«La caja no cuadra: faltan 0,01.»** (EN: «The pot does not balance: 0.01 missing.»), la sesión sigue **ABIERTA** y los tres jugadores con `SALE -`. Por la API: `POST /api/sessions/s1/close` → `400 {"error":{"code":"potShort","params":{"amountCents":1}}}`. El importe que falta es exacto, no genérico. |
| 6 | «The closed session the seed leaves … five players with 185.00 in and 185.00 out clear in three payments (Carla to Diego 15.00, Elena to Ana 15.00, Bruno to Ana 9.00).» (23-26) | **PASA** | Con `supabase/seed.sql` cargado en un Postgres 17 real: **5 jugadores, `entra=18500`, `sale=18500`**, netos `Ana +2400, Bruno −900, Carla −1500, Diego +1500, Elena −1500`. `settle()` real del repo con esos saldos devuelve **exactamente** `Carla→Diego 1500`, `Elena→Ana 1500`, `Bruno→Ana 900` (3 transferencias, el mínimo: 5 − 2 bloques de suma cero). Y la pantalla de detalle, con esos mismos datos, los pinta: columna **Neto** y «Transferencias mínimas» con esas tres líneas. Lo que no se puede probar aquí es que el proyecto Supabase del dueño tenga el seed cargado (fila V). |
| 7 | «Delete a session and check the totals return to where they were.» (27) | **PASA** | Snapshot de `/sessions`, alta de una sesión (2 jugadores, 30,00), borrado por el diálogo (texto: «Esto borra la sesión, sus jugadores, sus compras y sus cajas. El libro vuelve a donde estaba.») y snapshot otra vez: **byte a byte iguales**, `sha256 407213a3…e8e34` en los dos. `/sessions/s1` también idéntica (`sha256 c1e9a6bd…50ce` antes y después). |
| 8 | «`reports/` has every round Testing wrote, including the ones that said `NO APTO`, with the commit that fixed them.» (28-29) | **PASA** | `ls reports/` → `ronda-1-tarea-1.md` (veredicto **NO APTO**, con F1 y F2), `ronda-1-tarea-2.md`, `ronda-2-tarea-1.md` y `README.md`. El informe siguiente al NO APTO cita el commit que lo arregló: «**Commit revisado:** `11e0b23` — `fix(readme): F1 F2 sesion abierta y modo en runtime`». Nada borrado ni reescrito. |
| V | «There is no Vercel login in front of it» (13-14), y que el proyecto desplegado lleve el seed (23) | **NO VERIFICABLE AQUÍ** | No hay despliegue, ni URL de producción, ni acceso al panel de Vercel: `git grep` de `*.vercel.app` → sin resultados; `ENTREGA.md:6` sigue con `[DATO: URL de producción]`. **Depende de configuración al publicar** (ver «Qué depende de publicar»). |

## Fallos

### F1 · El paso 2 manda a la app «bajo *Sessions*» y ese botón no lleva a ninguna parte — BLOQUEANTE

`ENTREGA.md:16-17`:

> The buttons on this page are decorative; the working app is under *Sessions*.

En la portada, **todos** los controles son `<button>` sin `href`, incluido el «Sessions» de la barra. No existe
ningún `<a>` hacia `/sessions` en `/`. El único camino a la app que funciona es **teclear la URL**, y `ENTREGA.md`
no la dice en ningún momento (el `README` sí, en otro documento que el jurado puede no tener).

Quien siga el documento al pie de la letra se queda en la portada y no puede hacer los pasos 5, 6 ni 7.

**Cómo reproducir**

```console
$ curl -s http://localhost:3005/ | grep -c 'href="/sessions"'
0

$ curl -s http://localhost:3005/ | grep -o '<a [^>]*href="[^"]*"' | sort -u
(sin salida: la portada no tiene ni un solo enlace)

# en el navegador, con la portada cargada:
$ js("Array.from(document.querySelectorAll('button,a')).map(e => e.tagName+':'+e.innerText.trim()+(e.href?' -> '+e.href:''))")
['BUTTON:EN', 'BUTTON:ES', 'BUTTON:Sesiones', 'BUTTON:Abrir la sesión de hoy',
 'BUTTON:Añadir recompra', 'BUTTON:Cerrar sesión', 'BUTTON:Cancelar', 'BUTTON:Abrir la primera']

$ js("Array.from(document.querySelectorAll('button,a')).find(e => e.innerText.trim().toUpperCase()==='SESSIONS').click()")
$ js("location.pathname")
/
```

**Qué haría falta para que el paso sea cierto:** que el «Sessions» del header de la portada sea un enlace a
`/sessions` (o que el paso diga la URL: `Open /sessions`). No lo toco yo.

### F2 · «Solo el título de la app se queda como está» es falso: el pie y el subtítulo del logo siguen en inglés — FALLA (menor)

`ENTREGA.md:18-19`:

> Every label, every message and the dates change language; only the app's own title stays as it is.

Con la cookie `lang=es`, la portada sigue mostrando dos cadenas en inglés que **no son el título**:

```console
$ python3 text.py http://localhost:3005/ 'lang=es'
...
Todavía no hay sesiones.
La primera es la que se recuerda.
Abrir la primera
The Book · a session ledger for home games      <-- pie de página, en inglés
EN · ES
```

y en la barra, `The Book` **/ session ledger** (subtítulo del logo). Origen, sin cambios en este commit:
`app/page.tsx:48` y `app/page.tsx:212`, ambas cadenas literales fuera del diccionario.

No es una frase suelta: es la única frase del pie de la página que ve el jurado, y está en inglés dentro de la
versión española. La afirmación, tal como está, no se sostiene.

**Cómo reproducir**

```console
$ curl -s --cookie 'lang=es' http://localhost:3005/ | grep -o 'a session ledger for home games'
a session ledger for home games
a session ledger for home games
```

(las dos coincidencias son el mismo pie: una en el HTML y otra en el payload RSC)

### F3 · El bloque de datos está sin rellenar y el paso 4 depende de él — BLOQUEANTE

```console
$ grep -n "DATO" ENTREGA.md
6:App       [DATO: URL de producción]
7:Repo      [DATO: URL del repositorio]
8:Test user [DATO: correo] / [DATO: contraseña]
```

El paso 4 dice «Sign in at `/login` **with the test user above**», y arriba no hay usuario. Un documento para un
jurado externo con tres `[DATO]` en las tres primeras líneas y un paso que remite a uno de ellos no se puede
seguir: los pasos 5, 6 y 7 exigen haber entrado.

`/login` en sí está bien y en su sitio:

```console
# next start del mismo build, con dos variables de mentira (modo Supabase)
$ curl -s -o /dev/null -w 'HTTP=%{http_code}\n' http://localhost:3006/login
HTTP=200
$ python3 text.py http://localhost:3006/login
HTTP=200
The Book · session ledger
The Book
en
es
SIGN IN
The ledger is private.
One account and no sign-up. Every session is only visible to its owner.
Email
Password
Sign in
```

No es un fallo de la app: es que faltan los tres datos. Testing no los rellena.

## Observaciones (no cuentan como fallo del documento, pero se ven al revisarlo)

- **O1 · La portada dice «Six players» encima de una tabla de cinco.** `lib/i18n/dictionary.ts:166` («Six
  players. One pot. Nothing missing.») y `:317` («Seis jugadores. Un bote. Nada fuera.») contradicen la métrica
  «5 players», sus cinco filas y el propio paso 2 del documento. El paso 2 es verdad (cinco jugadores, 180,00), pero
  el jurado lee «Seis jugadores» en grande antes de contar. Es una cadena de copia, no del documento; **debería
  corregirse antes de publicar**.
- **O2 · La fecha de la portada lleva el día de la semana mal.** «THURSDAY 21 NOV 2026» / «JUEVES 21 NOV 2026»:
  `date -j -f "%Y-%m-%d" 2026-11-21 "+%A"` → **Saturday**. Está fijado a mano en el diccionario (líneas 165 y 316),
  así que el cambio de idioma traduce la palabra pero no recalcula la fecha. El documento solo dice que las fechas
  cambian de idioma, y eso es cierto; el error es de la página.
- **O3 · `.env.example` sigue documentando un cron que ya no existe.** `ENTREGA.md:67` dice «there is no cron and
  no ping» — y es cierto: no hay `vercel.json`, ni `.github/`, ni ruta de cron, ni `setInterval`, y `CRON_SECRET`
  no se lee en ninguna parte del código (`git grep CRON_SECRET` → solo `.env.example:10`). Pero `.env.example:8`
  dice «Secreto del cron diario que mantiene despierto el proyecto de Supabase» y «Sin él, la ruta responde 500».
  Un jurado que abra `.env.example` encuentra lo contrario de la nota. Stale de una versión anterior: dos líneas
  que sobran.
- **O4 · En el modo que corre sin configuración, `/login` no es un formulario.** `app/login/page.tsx:20`:
  `if (mode === "demo") redirect("/sessions")`. Comprobado: `GET /login` → **307, location: /sessions**. El paso 4
  presupone el despliegue con Supabase; si alguien reproduce la entrega en local siguiendo el `README` (demo), el
  paso 4 lo deja en `/sessions` sin acceso. No es falso en producción, pero conviene decirlo en el documento.
- **O5 · El paso 6 presume el seed cargado.** La frase «the closed session the seed leaves» solo es cierta si el
  dueño ha pegado `supabase/seed.sql` en su proyecto (paso 5 del `README`). Si el despliegue no se siembra, el
  jurado entra y ve el libro vacío. Nada en `ENTREGA.md` lo recuerda.
- **O6 · «in the fewest transfers instead of one payment per pair»** es cierto pero, en este ejemplo concreto,
  el mínimo coincide con el pago por pareja (3 deudores/acreedores con deuda → 3). La frase no engaña; el contraste
  con el glotón está en los tests de `settle` (D2), no aquí.

## Las cinco respuestas del formulario

| # | Pregunta | Presente | Idioma | Texto literal |
|---|---|---|---|---|
| 1 | Integraciones con otros programas | sí (263 caracteres) | español | **NO VERIFICABLE AQUÍ** |
| 2 | Apps publicadas en tiendas | sí (319) | español | **NO VERIFICABLE AQUÍ** |
| 3 | Sistemas de agentes | sí (641) | español | **NO VERIFICABLE AQUÍ** |
| 4 | Cómo se le dice a un cliente que algo no entra en lo contratado | sí (422) | español | **NO VERIFICABLE AQUÍ** |
| 5 | Algo más que quieras contarnos | sí (362) | español | **NO VERIFICABLE AQUÍ** |

Comprobado con un script sobre el fichero (extrae los cinco bloques `**n. …**` + `>`):

```console
respuestas encontradas: 5
-- 1. Integraciones con otros programas   caracteres: 263 | frases: 3 | palabras inglesas: [] | placeholders: []
-- 2. Apps publicadas en tiendas          caracteres: 319 | frases: 3 | palabras inglesas: [] | placeholders: []
-- 3. Sistemas de agentes                 caracteres: 641 | frases: 4 | palabras inglesas: [] | placeholders: []
-- 4. Cómo se le dice a un cliente …      caracteres: 422 | frases: 5 | palabras inglesas: [] | placeholders: []
-- 5. Algo más que quieras contarnos      caracteres: 362 | frases: 5 | palabras inglesas: [] | placeholders: []
```

Están las cinco, los cinco títulos están en español, las cinco respuestas están en español (ninguna palabra
funcional inglesa, ningún `[DATO]`, ninguna frase cortada) y ninguna es un resumen de una línea: son párrafos en
primera persona de 3 a 5 frases.

**Lo que no puedo firmar es la literalidad**, y es justo lo que pide el encargo. No tengo el texto que Manuel
acordó: busqué en el repo (`git grep` de los títulos y de palabras distintivas: solo aparecen en `ENTREGA.md`) y en
`la configuración local` (`Holded`, `Kapso`, `publicadas en tiendas`, `ejercicio suelto`, `manueltorres.pro`: ninguna copia del
formulario). Sin el original no se puede decir «no está resumido ni reescrito»; solo que tiene forma de respuesta
completa. Para que el padre pueda cotejarlo sin volver a abrir el fichero, dejo el `sha256` de cada párrafo (16
primeros dígitos) y su longitud:

```text
1 1e5aa0fbdd46a3f2 263
2 8a12572f4f43d209 319
3 644c966b87a62680 641
4 9855a0b23089d1ae 422
5 1846f36a9a8764b8 362
```

Sí he comprobado los **hechos comprobables** que las respuestas afirman, y todos se sostienen:

```console
$ hermes profile list | grep -c running
11                       # «once perfiles»: hermes (default) + ciso, creative-director, cto,
                         #  head-of-data/design/engineering/platform/quality/writing, sre

$ python3 … (lee configuración local de tareas)      # 4 jobs; los de auditoría:
- Auditoría de seguridad diaria — un repo por día | 30 5 * * 1-5 | enabled: True   # «un auditor que pasa cada mañana»
- Auditoría · remate del escaneo            | 0 7 * * 1-5   | enabled: True

$ curl -s -o /dev/null -w 'github HTTP=%{http_code}\n' https://github.com/manuelt15
github HTTP=200
$ curl -s -o /dev/null -w 'portfolio HTTP=%{http_code} (final: %{url_effective})\n' -L https://manueltorres.pro
portfolio HTTP=200 (final: https://www.manueltorres.pro/)
```

Lo que no es comprobable desde aquí (Kapso, Gmail, Holded/A3, si publicó en tiendas, el ERP nocturno) es afirmación
del autor sobre su experiencia: no la puedo ni confirmar ni desmentir, y no la convierto en fallo.

## El paso nuevo del README (`README.md:83-91`)

| Afirmación | Veredicto | Prueba |
|---|---|---|
| «paste `supabase/seed.sql` into the SQL editor and press Run, after step 4» | **PASA** | El fichero existe y está versionado (116 líneas); el orden es el correcto (usuario antes que seed, porque el seed busca el correo en `auth.users`). |
| «The first line of the block's declarations holds the email (`demo@example.com`), marked with ✏️» | **PASA** | `supabase/seed.sql:28` es el comentario con ✏️ y `:29` la primera declaración, `v_email constant text := 'demo@example.com';`. El correo está donde dice y el marcador está pegado; nadie se pierde. |
| «It leaves two invented sessions owned by that user, one open with rebuys and one closed whose buy-ins and cash-outs balance to the cent» | **PASA** | Ejecutado en Postgres 17 tras aplicar `0001_schema.sql` sin tocar: `sessions=2 players=9 buys=19 cashouts=5`; `entra=18500 sale=18500` en la cerrada; la abierta (Malasaña 2026-11-28) tiene 7 compras con recompras. |
| «so its settle-up table is there to read on arrival» | **PASA** | La pantalla de una sesión cerrada pinta «Liquidar / Transferencias mínimas» sin tocar nada (comprobado con los mismos datos en la app). |
| «Pasting the file twice changes nothing: every row has a fixed id and is inserted with `on conflict do nothing`» | **PASA** | Tres ejecuciones en esta ronda (la 1ª sobre base vacía, la 2ª después de borrar la sesión cerrada, la 3ª después de editar filas): **cada una terminó con `sessions=2 players=9 buys=19 cashouts=5`**, exit 0, sin error de clave duplicada. La tarea 2 ya lo había probado con tres pasadas seguidas. |
| «If the email is not in `auth.users`, it inserts nothing and says so with a `NOTICE` in the editor's messages tab, which is not an error» | **PASA** (el `NOTICE` y el «no inserta»); **NO VERIFICABLE AQUÍ** la pestaña del editor | `NOTICE: The Book seed: no hay ningún usuario con el correo «demo@example.com» … No se ha insertado nada.` con `sessions=0 players=0 buys=0 cashouts=0` y exit 0: reproducido en la ronda 1 de la tarea 2, sobre `auth.users` vacía. En esta ronda no lo he vuelto a ejecutar (el usuario ya existía); lo que sí se ve aquí es el `NOTICE` de éxito. La pestaña «messages» del SQL Editor de Supabase no existe en este entorno. |
| «The ids are fixed too, so re-running it with a different email does not move the sessions to the new owner» | **PASA** | Todos los `id` son literales; el segundo `insert` de `sessions` choca con el `id` existente y `on conflict do nothing` lo deja como estaba. Ya reproducido en la tarea 2 con dos usuarios: el segundo recibe «listo» y ve 0 filas con RLS. |

## Las dos notas de «Notes» (`ENTREGA.md:64-69`)

| Nota | Veredicto | Prueba |
|---|---|---|
| Ya no promete botón de reinicio | **PASA** | `git show 611d38f` borra «Reset it with the button in the app». `git grep -nIi "reset\|reinici" ENTREGA.md README.md` → la única coincidencia es `README.md:224`, y habla del reinicio del servidor en la demo, no de un botón. En `ENTREGA.md` no aparece. |
| Ya no promete cron ni ping | **PASA** (texto) | «Nothing keeps it awake: there is no cron and no ping.» Cierto del código: sin `vercel.json`, sin `.github/`, sin ruta de cron, sin `setInterval`, `CRON_SECRET` sin usar. Contradicción en `.env.example` → **O3**. |
| «The free Supabase project can pause after a week without activity; from the dashboard it can be restored» | **NO VERIFICABLE AQUÍ** | Es comportamiento del plan gratuito de Supabase; aquí no hay proyecto que pausar ni panel que mirar. No depende del repo. |
| «A deleted session comes back by running `supabase/seed.sql` again with the test user's email» | **PASA** | En el Postgres de prueba: `delete from sessions where id='1111…'` → `sessions=1 players=4 cashouts=0` (los hijos caen con ella); re-ejecutar el seed → `sessions=2 players=9 buys=19 cashouts=5` y «Lavapiés closed» otra vez. |
| «edits to rows that still exist are not undone» | **PASA** | Edité `place='Lavapiés EDITADO'` y una caja a `6901`; re-ejecuté el seed: siguen `Lavapiés EDITADO` y `6901`. Los `on conflict do nothing` no pisan filas existentes. |

## Que el commit no toca nada más

```console
$ git show --stat --format='%H%n%an <%ae>%n%s' 611d38f
611d38f379e837cd6d3d33c04a0b07766977e860
manuelt15 <195821676+manuelt15@users.noreply.github.com>
docs(entrega): seed en el README y respuestas reales del formulario

 ENTREGA.md | 56 ++++++++++++++++++++++++++++++++++++++------------------
 README.md  | 11 ++++++++++-
 2 files changed, 48 insertions(+), 19 deletions(-)

$ git show --numstat --format='' 611d38f
38	18	ENTREGA.md
10	1	README.md
```

Dos ficheros, los dos de documentación. Autor el de siempre para repo público. El árbol estaba limpio al empezar;
lo único que añado yo es este informe.

```console
$ git status --porcelain ; git rev-parse HEAD
(sin salida: árbol limpio, comprobado antes de escribir este informe)
611d38f379e837cd6d3d33c04a0b07766977e860

# al cerrar, lo único nuevo es este informe, sin commitear:
$ git status --porcelain
?? reports/ronda-1-tarea-3.md
```

### D7 · tipos, tests y build

Sobre el clon limpio de `611d38f` (mismo código, sin `.env.local`), exit code leído sin tubería:

```console
$ npx tsc --noEmit; echo "TSC_EXIT=$?"
TSC_EXIT=0

$ npm test > test.log 2>&1; echo "TEST_EXIT=$?"
TEST_EXIT=0
 RUN  v5.1.2 …/thebook-demo
 Test Files  15 passed (15)
      Tests  108 passed (108)
   Duration  307ms

$ npm run build > build.log 2>&1; echo "BUILD_EXIT=$?"
BUILD_EXIT=0
Route (app): / , /_not-found , /api/login , /api/sessions , /api/sessions/[id]/close ,
/api/sessions/[id]/delete , /api/sessions/[id]/rebuy , /auth/signout , /login , /sessions ,
/sessions/[id] , /sessions/new ; ƒ Proxy (Middleware)
```

## Evidencia de los pasos

### Paso 1 · Portada sin cuenta

```console
$ curl -s -o /dev/null -w 'HTTP=%{http_code}\n' http://localhost:3005/
HTTP=200

$ curl -s -o /dev/null -w 'sessions HTTP=%{http_code} redirect=%{redirect_url}\n' http://localhost:3005/sessions
HTTP=200 redirect=
```

Texto de la portada (extraído del HTML con el mismo script que usé para las demás páginas; salida real,
tal cual):

```text
HTTP=200
The Book · session ledger
The Book
/ session ledger
en
es
Sessions
THURSDAY 21 NOV 2026 · MALASAÑA
Six players. One pot. Nothing missing.
Buy-ins go in one side, cash-outs come out the other. The session only closes when both totals match to the cent.
Open tonight's session
Add a rebuy
5
players
180,00
pot in
180,00
pot out
2
transfers
Last session
Open
Player
Buy-ins
Rebuys
In
Out
Net
Ana
20,00
2
60,00
92,50
+32,50
Bruno
20,00
1
40,00
18,00
-22,00
Carla
20,00
1
40,00
29,50
-10,50
Diego
20,00
0
20,00
20,00
0,00
Elena
20,00
0
20,00
20,00
0,00
Settle up
Bruno
→
Ana
22,00
Carla
→
Ana
10,50
Two transfers, no more
32,50
Close the session
Ana's cash-out
The pot does not balance: 1.50 missing.
Close session
Cancel
No sessions yet.
The first one is the one you remember.
Open the first one
The Book · a session ledger for home games
EN · ES
```

`capture_screenshot()` revisado: barra con EN/ES/Sessions, titular «Six players. One pot. Nothing missing.»,
métricas 5 / 180,00 / 180,00 / 2 y tabla de cinco jugadores.

### Paso 3 · Cambio de idioma (el fallo, en vivo)

Tras pulsar el botón `ES` en el navegador, sin recargar a mano: `document.cookie` → **`lang=es`** y la página se
vuelve a pintar. Texto real de la portada en español (misma extracción que arriba):

```text
HTTP=200
The Book · session ledger
The Book
/ session ledger
en
es
Sesiones
JUEVES 21 NOV 2026 · MALASAÑA
Seis jugadores. Un bote. Nada fuera.
Los buy-ins entran por un lado y las cajas salen por el otro. La sesión solo se cierra cuando los dos totales cuadran al céntimo.
Abrir la sesión de hoy
Añadir recompra
5
jugadores
180,00
entra
180,00
sale
2
transferencias
Última sesión
Abierta
Jugador
Buy-ins
Recompras
Entra
Sale
Neto
Ana
20,00
2
60,00
92,50
+32,50
Bruno
20,00
1
40,00
18,00
-22,00
Carla
20,00
1
40,00
29,50
-10,50
Diego
20,00
0
20,00
20,00
0,00
Elena
20,00
0
20,00
20,00
0,00
Liquidar
Bruno
→
Ana
22,00
Carla
→
Ana
10,50
Dos transferencias y ninguna más
32,50
Cerrar la sesión
Caja de Ana
La caja no cuadra: faltan 1,50.
Cerrar sesión
Cancelar
Todavía no hay sesiones.
La primera es la que se recuerda.
Abrir la primera
The Book · a session ledger for home games
EN · ES
```

Todo está en español salvo tres cosas: `The Book / session ledger` (el título y su subtítulo), el **pie**
`The Book · a session ledger for home games` y el término de póker `buy-ins`, que se conserva a propósito en los dos
idiomas (observación O2 de la ronda 1). El pie y el subtítulo no son el título: de ahí F2.

En `/sessions` y `/sessions/s1` en español no queda ninguna frase en inglés (comprobado en las rondas 1 y 2 y
repetido hoy).

### Paso 5 · Céntimo de menos, en pantalla y en la API

```console
$ curl -s -w '\nHTTP=%{http_code}\n' -X POST http://localhost:3005/api/sessions/s1/close \
  -H 'content-type: application/json' \
  --data '{"cashouts":[{"playerId":"p1","amount":"40.00"},{"playerId":"p2","amount":"30.00"},{"playerId":"p3","amount":"19.99"}]}'
{"error":{"code":"potShort","params":{"amountCents":1}}}
HTTP=400
```

```text
# texto de la página tras pulsar "Cerrar sesión" (innerText, recortado a las líneas de la sesión)
The Book
EN
ES
Nueva sesión
DEMO
DATOS FICTICIOS EN MEMORIA. NO SE GUARDA NADA Y SE REINICIA AL REINICIAR EL SERVIDOR.
Todas las sesiones
2026-11-28
Malasaña
ABIERTA
Borrar
3
JUGADORES
90,00
ENTRA
...
FALTAN LAS CAJAS
JUGADOR	BUY-INS	RECOMPRAS	ENTRA	SALE	NETO
Ana	20,00	1	40,00	-	-
Bruno	20,00	1	30,00	-	-
Carla	20,00	0	20,00	-	-
AÑADIR UNA RECOMPRA
JUGADOR
Ana
IMPORTE
Añadir recompra
CERRAR LA SESIÓN
La caja de cada jugador. La sesión solo se cierra cuando el bote cuadra al céntimo.
Ana
Bruno
Carla
La caja no cuadra: faltan 0,01.
×
Cerrar sesión
```

### Paso 6 · La liquidación del seed, por tres caminos

```console
# (a) el seed cargado en PostgreSQL 17.12, consultado (no leído)
 jugadores | entra | sale
-----------+-------+-------
         5 | 18500 | 18500

 name  | compras | cajas | neto
-------+---------+-------+------
 Ana   |    4500 |  6900 |  2400
 Bruno |    3000 |  2100 |  -900
 Carla |    4000 |  2500 | -1500
 Diego |    4000 |  5500 |  1500
 Elena |    3000 |  1500 | -1500

# (b) settle() real del repo con esos netos
$ node --input-type=module -e "import { settle } from './lib/settlement/settle.ts'; …"
[{"from":"Carla","to":"Diego","cents":1500},{"from":"Elena","to":"Ana","cents":1500},{"from":"Bruno","to":"Ana","cents":900}]
transferencias: 3

# (c) la pantalla de detalle, con esos mismos datos, en español (texto real de la página)
Todas las sesiones
2026-11-21
Lavapiés (seed)
Cerrada
Sesión cerrada. Saldos liquidados.
Borrar
5
jugadores
185,00
entra
185,00
sale
Jugador
Buy-ins
Recompras
Entra
Sale
Neto
Ana
45,00
0
45,00
69,00
+24,00
Bruno
30,00
0
30,00
21,00
-9,00
Carla
40,00
0
40,00
25,00
-15,00
Diego
40,00
0
40,00
55,00
+15,00
Elena
30,00
0
30,00
15,00
-15,00
Liquidar
Transferencias mínimas
Carla a Diego
15,00
Elena a Ana
15,00
Bruno a Ana
9,00
```

(En (c) los buy-ins van en una sola línea de 45,00 etc.; el neto es el mismo que el del seed, que reparte esas
entradas en buy-in + recompras.)

### Paso 7 · Borrar deja el libro donde estaba

```console
$ python3 text.py http://localhost:3005/sessions 'lang=es' > A-lista.txt
$ curl -s -X POST http://localhost:3005/api/sessions -H 'content-type: application/json' \
    --data '{"playedOn":"2026-11-28","place":"Prueba QA 2","players":[{"name":"Zoe","buyIn":"10.00"},{"name":"Ivan","buyIn":"20.00"}]}'
{"value":{"id":"s5"}}
$ python3 text.py http://localhost:3005/sessions 'lang=es' > B-lista.txt      # 4 filas, la nueva con 30,00
$ curl -s -w '\nHTTP=%{http_code}\n' -X POST http://localhost:3005/api/sessions/s5/delete
{"value":{"deleted":true}}
HTTP=200
$ python3 text.py http://localhost:3005/sessions 'lang=es' > C-lista.txt
$ diff A-lista.txt C-lista.txt && echo LISTA_BYTE_A_BYTE_IGUAL
LISTA_BYTE_A_BYTE_IGUAL
$ diff s1-antes.txt s1-B.txt && echo S1_BYTE_A_BYTE_IGUAL
S1_BYTE_A_BYTE_IGUAL
$ shasum -a 256 A-lista.txt C-lista.txt
407213a389280b87abfd5c68067e42e94ee7742cd0f9ddb56b97c257708e8e34  A-lista.txt
407213a389280b87abfd5c68067e42e94ee7742cd0f9ddb56b97c257708e8e34  C-lista.txt
```

Y el mismo borrado hecho por el diálogo de la interfaz (no solo por la API): «¿Borrar la sesión? / Esto borra la
sesión, sus jugadores, sus compras y sus cajas. El libro vuelve a donde estaba.», y la lista vuelve a las tres
sesiones de siempre.

### Notes · borrar la sesión del seed y reponerla

```console
# psql -p 55433 -U postgres -d thebook  (clúster temporal; el prefijo se omite en las líneas siguientes)
$ psql ... -c "delete from public.sessions where id='11111111-1111-1111-1111-111111111111';"
DELETE 1
$ psql ... -tAc "select 'sessions='||count(*) from public.sessions;"   # y las otras tres tablas
sessions=1 players=4 cashouts=0            # los hijos caen con la sesión

$ psql ... -f supabase/seed.sql
NOTICE:  The Book seed: libro ficticio listo para «demo@example.com» (2 sesiones, 9 jugadores, 19 compras, 5 cajas).
sessions=2 players=9 buys=19 cashouts=5
Lavapiés closed
Malasaña open

# ediciones: dos UPDATE a mano y otra pasada del seed
$ psql ... -c "update public.sessions set place='Lavapiés EDITADO' where id='11111111-…1111';"
$ psql ... -c "update public.cashouts set amount_cents=6901 where id='11111111-…113001';"
$ psql ... -f supabase/seed.sql
NOTICE:  … libro ficticio listo para «demo@example.com» …
$ psql ... -tAc "select place from public.sessions where id='11111111-…1111';"
Lavapiés EDITADO
$ psql ... -tAc "select amount_cents from public.cashouts where id='11111111-…113001';"
6901
```

Los dos valores editados siguen ahí después de re-ejecutar el seed: no pisa filas existentes.

### Cierre: nada corriendo, nada tocado

```console
$ python3 scripts/procesos-abiertos.py
Puertos de preview (3000-3010):
  limpios

Procesos de trabajo:
       33 MB  pid     2202  mongod local       /opt/homebrew/opt/mongodb-community@6.0/bin/mongod --config /opt/homebrew/etc/mongod.conf

Memoria: 6222 MB disponibles de 16384 MB · swap 3072 MB

Veredicto: limpio
```

(El `mongod` de la lista es el que ya estaba antes de empezar; no es de esta prueba. Los servidores de la app y el
navegador de pruebas están cerrados.)

```console
$ git status --porcelain
?? reports/ronda-1-tarea-3.md
$ git log --oneline -1
611d38f docs(entrega): seed en el README y respuestas reales del formulario
```

## Qué depende de publicar (no es del repo)

Tres cosas del documento solo se cierran al desplegar, y conviene tenerlas escritas para no confundirlas con un
fallo de código:

1. **«There is no Vercel login in front of it».** En Vercel eso es *Deployment Protection*: hay que publicar con la
   protección **desactivada** para el dominio de producción (o con el dominio en público). Tal como está el repo no
   se puede saber: no hay `vercel.json` ni despliegue.
2. **El seed cargado en el proyecto.** El paso 6 y la nota del seed presuponen que el dueño pegó `supabase/seed.sql`
   en *SQL Editor* con su correo. Si no, el jurado entra en un libro vacío y los 185,00 no existen.
3. **El usuario de prueba.** Los tres `[DATO]` de la cabecera: URL de la app, URL del repo, correo y contraseña. El
   correo debe ser el mismo que tiene el seed (`v_email`), o el libro aparecerá vacío con RLS.

## Qué queda sin cubrir y por qué

- **La literalidad de las cinco respuestas.** No hay copia del formulario de Manuel en el repo ni en `la configuración local`
  (búsquedas arriba). Sin el original no se puede afirmar «literal»; dejo longitud y `sha256` de cada párrafo para
  que el padre lo coteje en un minuto.
- **Vercel y el proyecto Supabase alojado.** Sin URL, sin panel y sin credenciales: protección de despliegue, pestaña
  de mensajes del SQL Editor, pausa del plan gratuito y la pantalla real con el seed quedan sin probar.
- **El camino autenticado completo** (login real, cookies `@supabase/ssr`, RLS con dos usuarios) sigue siendo
  manual, como ya declaraban el `README` y las rondas anteriores.
- **Las cinco respuestas como afirmaciones sobre el mundo** (Kapso, Gmail, Holded, A3, tiendas, ERP): no son
  verificables desde este entorno y no las convierto en fallo.

## Veredicto final

**NO APTO.**

De los ocho pasos, cinco pasan enteros (1, 5, 6, 7 y 8): la portada abre sin cuenta, el cierre con un céntimo de
menos se rechaza con el importe exacto («faltan 0,01»), la liquidación del seed da 185,00 = 185,00 en tres pagos
exactamente como está escrita —comprobado en Postgres, con el `settle()` real y en pantalla—, borrar una sesión deja
el libro byte a byte como estaba, y `reports/` conserva el `NO APTO` con el commit que lo arregló. El paso 2 acierta
en los datos (cinco jugadores, 180,00 = 180,00 con una liquidación que suma cero) y falla en cómo llegar a la app. El
paso del seed del `README` y las dos notas de «Notes» también se sostienen: borrar una sesión y volver a pegar el
seed la repone, y las ediciones de filas existentes no se deshacen.

Falla en tres puntos; los tres se cierran en el documento o en una cadena de copia, no en la lógica de la app:

- **F1 (bloqueante):** el paso 2 manda a la app «bajo *Sessions*» y ese botón no navega: no hay ningún enlace a
  `/sessions` en la portada, y el documento no da la URL. Quien lo siga al pie de la letra no llega a la app.
- **F2 (menor):** «solo el título de la app se queda como está» es falso: el pie de la portada («The Book · a session
  ledger for home games») y el subtítulo del logo siguen en inglés en la versión española.
- **F3 (bloqueante):** los tres `[DATO]` de la cabecera siguen sin rellenar y el paso 4 remite a uno de ellos. Sin
  correo y contraseña no se puede entrar, y los pasos 5, 6 y 7 dependen de haber entrado.

Y dos cosas que el jurado verá aunque no sean del documento: la portada se titula «Six players» sobre una tabla de
cinco (O1) y su fecha dice «THURSDAY 21 NOV 2026» cuando ese día fue sábado (O2).

*Testing no ha modificado código, tests, `ENTREGA.md`, `README.md` ni `reports/README.md`; solo crea este informe. No
ha hecho commit ni push. Los servidores de :3005 y :3006 y el navegador de pruebas están cerrados, el clúster
Postgres de :55433 parado y borrado, los puertos 3000-3010 limpios y el `.env.local` del repo sin tocar (las pruebas
corrieron sobre un clon limpio de `611d38f`).*

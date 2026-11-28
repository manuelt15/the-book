# Ronda 2 · Tarea 3 — Informe de Testing

- **Ronda:** 2
- **Tarea:** 3 — cerrar F1 (enlaces de la portada), F2 (pie y subtítulo en español), O1 (titular con el número
  real de jugadores) y O2 (día de la semana de la fecha), dejando F3 y O3 en su sitio.
- **Rama:** `feat/modo-demo-publico`
- **Commit revisado:** `a7f75911e873a1f9524392795acccbde4cf614c9` — `fix(ui): F1 F2 O1 O2 enlaces, i18n y datos de la portada`
  (`git show --numstat`: `6 4 ENTREGA.md`, `22 7 app/page.tsx`, `9 0 lib/i18n/dictionary.test.ts`,
  `77 7 lib/i18n/dictionary.ts`, `48 0 lib/i18n/home.test.ts`, `41 0 lib/i18n/home.ts`; 203 inserciones / 18 borrados,
  seis ficheros y nada más).
- **Nota de historial:** mientras corría esta ronda, el historial de la rama se reescribió (limpieza de rutas
  personales en `reports/`). `a7f7591` ya no existe como objeto; el mismo commit, con el mismo autor, la misma fecha
  y el mismo `numstat`, es ahora **`1e83c9005d30111e185e5f72259f20abf3d06409`**, y la rama siguió con `637af58` y
  `1353187` (solo `reports/`). Los seis ficheros del arreglo son **byte a byte iguales** a los que verifiqué
  (`diff -q` → `IGUAL` en los seis). Nada de lo que sigue depende de la diferencia.
- **Alcance de la ronda:** F1, F2, O1 y O2 arreglados de verdad; F3 y O3 en su sitio; D7 con salida real.
- **Fecha:** 2026-11-28, 19:03–19:07 CET
- **Revisor:** Testing
- **Entorno:** macOS, Node v26.12.1, Next.js 16.4.6. Clon limpio de `a7f7591` en `…/cache/scratch/thebook-demo`
  (**sin `.env.local`**, que es `gitignored` y no viaja al clon), `npm run dev -- --port 3007` en modo demo, y un
  navegador real sobre esa misma portada. El `.env.local` del repo **no se ha movido ni tocado**. Mutaciones
  temporales **solo dentro del clon** (restauradas con `git checkout --` y verificadas con `git status`).
  Al terminar: dev parado, navegador cerrado, clon borrado, `procesos-abiertos.py` → «limpio». Sin commit ni push.

## Veredicto por punto

| Punto | Qué se afirma ahora | Veredicto | Prueba (hecho, no lectura) |
|---|---|---|---|
| **F1** | La portada tiene enlaces reales a la app y `ENTREGA.md` da la ruta | **PASA** | Dos `<a href="/sessions">` en el HTML servido (cabecera y CTA). En el navegador: pulsar *Sessions* → `location.pathname` = `/sessions`; pulsar *Open tonight's session* → `/sessions`. `ENTREGA.md:15-18` ya nombra el botón y la ruta. |
| **F2** | Pie y subtítulo del logo cambian al español; el documento acierta qué se queda igual | **PASA** (con una cadena de más: ver O7) | Con `lang=es` el pie pasa a «The Book · un libro de sesiones para partidas en casa» y el logo a «The Book / libro de sesiones», en el HTML servido **y** en vivo al pulsar ES. En el cuerpo de la página solo quedan en inglés *The Book*, *buy-ins* y el selector EN·ES: exactamente lo que dice `ENTREGA.md:19-21`. La pestaña del navegador, en cambio, sigue en inglés (O7). |
| **O1** | El titular dice el número real de jugadores y sale de los datos | **PASA** | Servido: «5 players. One pot. Nothing missing.» / «5 jugadores. Un bote. Nada fuera.» Añadí un sexto jugador al array en el clon → la portada pasa a «6 players» sin tocar la copia; restaurado, vuelve a «5». El test cae si el número se escribe a mano (mutación abajo). |
| **O2** | El día que muestra es sábado 21 nov 2026 y sale de la fecha | **PASA** | Servido: «Saturday 21 Nov 2026 · Malasaña» / «sábado 21 nov 2026 · Malasaña». Cambiando `playedOn` a `2026-11-28` en el clon sale «Saturday 28 Nov 2026». Tests en cuatro husos horarios, verdes; con la fecha calculada en hora local, **rojo** en UTC-11. |
| **F3** | Los tres `[DATO]` de la cabecera | **PENDIENTE DE PUBLICACIÓN** | `grep -n "DATO" ENTREGA.md` → tres líneas (6, 7, 8), igual que en la ronda 1. Es lo que rellena el orquestador al publicar; no es fallo de esta ronda. |
| **O3** | `.env.example` documenta un cron que no existe | **OBSERVACIÓN** (no bloqueante) | Sigue ahí: `.env.example:8-10` («Secreto del cron diario… Sin él, la ruta responde 500») y `git grep CRON_SECRET` solo lo encuentra en ese fichero. No se lee en ninguna parte del código. |
| **D7** | `tsc`, `npm test`, `npm run build` | **PASA** | `TSC_EXIT=0`, `TEST_EXIT=0` (16 ficheros / 112 tests), `BUILD_EXIT=0` con las 12 rutas. Un matiz de orden: en un clon recién hecho `tsc` falla hasta que existe `.next/types` (O8). |
| **O4** | `/login` en modo demo redirige a `/sessions` (ronda 1) | **OBSERVACIÓN** (sin cambios, no se pedía) | Sigue igual; no lo he vuelto a tocar porque no estaba en el encargo de esta ronda. |

## F1 · Enlaces reales, y el documento ya no manda pulsar un botón muerto

### El HTML servido

```console
$ curl -s http://localhost:3007/ > home-en.html
$ grep -o '<a [^>]*href="[^"]*"[^>]*>' home-en.html | sed 's/class="[^"]*"/class="…"/g'
<a data-slot="button" data-variant="outline" data-size="sm" class="…" href="/sessions">
<a data-slot="button" data-variant="default" data-size="default" class="…" href="/sessions">

$ grep -o 'href="/sessions"' home-en.html | wc -l | tr -d ' '
2
```

La portada tiene **dos** anclas y las dos van a `/sessions`: la de la cabecera (`data-size="sm"`, *Sessions*) y la del
CTA principal (`data-size="default"`, *Open tonight's session*). En la ronda 1 este `grep` devolvía `0` y no había
ni una sola ancla. Los botones que quedan sin `href` son los decorativos que el documento declara como tales
(*Add a rebuy*, *Close session*, *Cancel*, *Open the first one*).

### Navegación de verdad, en el navegador

```console
$ js("Array.from(document.querySelectorAll('a')).map(a => a.tagName+':'+a.innerText.trim()+' -> '+a.getAttribute('href'))")
['A:Sessions -> /sessions', "A:Open tonight's session -> /sessions"]

# pulsar el botón de la cabecera
antes: /
despues: /sessions | title: The Book · session ledger
en /sessions h1: Every session, settled.

# volver a la portada y pulsar el CTA principal
portada otra vez: /
tras el CTA: /sessions
```

Captura revisada: la portada con *Sessions* arriba a la derecha y *Open tonight's session* como botón claro.
`/sessions` sirve la app que funciona (banner `DEMO`, «Fictional data kept in memory»), sin cuenta:

```console
$ curl -s -o /dev/null -w '/ HTTP=%{http_code}\n' http://localhost:3007/
/ HTTP=200
$ curl -s -o /dev/null -w '/sessions HTTP=%{http_code} redirect=%{redirect_url}\n' http://localhost:3007/sessions
/sessions HTTP=200 redirect=
```

### El documento

`ENTREGA.md:15-18`, tal como está ahora:

> 2. **Look at the sample session.** Five players, 180 euros in and out, and below it the settle-up
>    table with the transfers that clear the balance. The rest of the buttons on this page are
>    decorative; to reach the working app, press the **Sessions** button in the header, or open
>    `/sessions` directly.

Las dos salidas que ofrece son ciertas, comprobadas arriba: el botón existe y navega, y `/sessions` responde 200 sin
cuenta. Ya no manda pulsar nada que no exista ni deja al lector sin camino a la app.

## F2 · Pie y subtítulo en español; qué se queda igual

### Cambio en vivo (navegador, sin recargar a mano)

```console
EN pie:   The Book · a session ledger for home games
EN logo:  The Book / session ledger
ES pie:   The Book · un libro de sesiones para partidas en casa
ES logo:  The Book / libro de sesiones
ES h1:    5 jugadores. Un bote. Nada fuera.
ES eyebrow: SÁBADO 21 NOV 2026 · MALASAÑA
```

(Las mayúsculas del eyebrow son CSS; el texto es «sábado 21 nov 2026 · Malasaña».)

### El HTML servido, con la cookie del idioma

```console
$ grep -o 'The Book · un libro de sesiones para partidas en casa' home-es.html | wc -l | tr -d ' '
2                      # una en el HTML y otra en el payload RSC: el pie

$ grep -c 'a session ledger for home games' home-es.html
0                      # el pie inglés ya no aparece en la versión española
```

En la ronda 1 ese último `grep` devolvía `2`. El origen del fallo (`app/page.tsx:48` y `:212` con la cadena
literal) ahora lee del diccionario: `t.home.logoTagline` y `t.home.footer` (`dictionary.ts:205-206` y sus
equivalentes en `es`).

### Lo que sigue en inglés en el cuerpo de la página en español

Barrí el texto completo de la portada en español buscando términos ingleses
(`session|player|sign|close|open|cancel|transfer|ledger|buy-in`). Queda esto, y es lo que el documento declara:

```text
Los buy-ins entran por un lado y las cajas salen por el otro. …      <- término de póker, declarado
Buy-ins                                                             <- cabecera de tabla, mismo término
The Book · un libro de sesiones para partidas en casa               <- el nombre del producto
EN · ES                                                             <- el propio selector de idioma
```

`<html lang="es">` también se sirve bien. Es decir: **F2, tal como se registró (pie y subtítulo del logo), está
cerrado**, y la frase nueva de `ENTREGA.md:19-21` describe el cuerpo de la página con exactitud. La única cadena
que se escapa de esa frase no está en la página sino en la pestaña del navegador → **O7**.

## O1 · El titular sale de los datos

Portada servida: «5 players. One pot. Nothing missing.» (EN) y «5 jugadores. Un bote. Nada fuera.» (ES), encima de
una tabla y de una métrica que también dicen 5. Nada de «Six».

Que sale de los datos y no de la copia, comprobado moviendo los datos en el clon (nunca en el repo):

```console
# añadido un sexto jugador al array `demo.players` de app/page.tsx (clon)
$ python3 text.py http://localhost:3007/ | sed -n '8,9p'
Saturday 28 Nov 2026 · Malasaña
6 players. One pot. Nothing missing.

# restaurado el fichero
$ git checkout -- app/page.tsx && git status --porcelain   # (sin salida)
$ python3 text.py http://localhost:3007/ | sed -n '8,9p'
Saturday 21 Nov 2026 · Malasaña
5 players. One pot. Nothing missing.
```

Y que el test lo cubre de verdad: la plantilla del diccionario ya no puede llevar un número escrito a mano.

```console
# mutación: title vuelve a «Six players. One pot. Nothing missing.» (clon)
$ npx vitest run lib/i18n/dictionary.test.ts lib/i18n/home.test.ts; echo "EXIT=$?"
AssertionError: en: expected 'Six players. One pot. Nothing missing.' to contain '{count}'
AssertionError: expected 'Six players. One pot. Nothing missing.' to be '5 players. One pot. Nothing missing.'
      Tests  2 failed | 10 passed (12)
EXIT=1
```

Restaurado el diccionario, los mismos dos ficheros vuelven a verde (`2 passed`, `12 passed`). El test no es
decorativo: si alguien vuelve a escribir «Six», se pone rojo.

## O2 · El día sale de la fecha, y el huso no lo mueve

Portada servida: «Saturday 21 Nov 2026 · Malasaña». El 21 de noviembre de 2026 es sábado:

```console
$ date -j -f "%Y-%m-%d" 2026-11-21 "+%A"
Saturday
```

Que sigue a la fecha y no a una cadena, moviendo `playedOn` (clon): a `2026-11-28` la portada dice
«Saturday 28 Nov 2026». Restaurado, vuelve a «Saturday 21 Nov 2026».

### El test, ejecutado en cuatro husos

```console
$ for tz in Pacific/Midway Pacific/Kiritimati America/Los_Angeles Europe/Madrid; do
    TZ=$tz npx vitest run lib/i18n/home.test.ts lib/i18n/dictionary.test.ts > …; echo "TZ=$tz EXIT=$? | $(…)"
  done
TZ=Pacific/Midway      EXIT=0 | Tests  12 passed (12)      # UTC-11
TZ=Pacific/Kiritimati  EXIT=0 | Tests  12 passed (12)      # UTC+14
TZ=America/Los_Angeles EXIT=0 | Tests  12 passed (12)      # UTC-8
TZ=Europe/Madrid       EXIT=0 | Tests  12 passed (12)      # UTC+1
```

Y que el test habría cazado el fallo original (fecha leída en hora local): mutación en el clon de
`lib/i18n/home.ts` cambiando `utc.getUTCDay()` por `new Date(isoDate).getDay()`:

```console
$ TZ=Pacific/Midway npx vitest run lib/i18n/home.test.ts; echo "EXIT=$?"
AssertionError: expected 'Friday 21 Nov 2026 · Malasaña' to be 'Saturday 21 Nov 2026 · Malasaña' // Object.is equality
AssertionError: expected { year: 2026, monthIndex: 10, …(2) } to deeply equal { year: 2026, monthIndex: 10, …(2) }
AssertionError: expected 'Six players. One pot. Nothing missing.' to be '5 players. One pot. Nothing missing.'
      Tests  3 failed (3)
EXIT=1
```

`EXIT=1` y el día desplazado a viernes: el test detecta exactamente el fallo que había. Restaurado el fichero,
`git status --porcelain` sin salida y los 12 tests en verde otra vez.

El test cubre además el cambio de hora europeo (`2026-03-29` → domingo), el 1 de enero (jueves, sin cero delante)
y el 31 de diciembre (no salta de año).

## F3 · Los `[DATO]` de la cabecera — PENDIENTE DE PUBLICACIÓN

```console
$ grep -n "DATO" ENTREGA.md
6:App       [DATO: URL de producción]
7:Repo      [DATO: URL del repositorio]
8:Test user [DATO: correo] / [DATO: contraseña]
```

Sin cambios respecto a la ronda 1, y así debe quedar hasta que el orquestador publique: aquí no hay URL de
producción, ni URL pública del repo, ni usuario de prueba. **No lo cuento como falla**; es un pendiente de
publicación, y el paso 4 («Sign in at `/login` with the test user above») no se podrá ejecutar hasta entonces.

## O3 · `.env.example` y el cron que no existe — OBSERVACIÓN

```console
$ sed -n '8,10p' .env.example
# Secreto del cron diario que mantiene despierto el proyecto de Supabase.
# Sin él, la ruta responde 500 y no hace nada.
CRON_SECRET=

$ git grep -n "CRON_SECRET"
.env.example:10:CRON_SECRET=
reports/ronda-1-tarea-3.md:153 …        # solo el informe anterior que lo cita
reports/ronda-1-tarea-3.md:154 …
reports/ronda-1-tarea-3.md:246 …
```

Sigue documentando un cron que no existe (ninguna ruta lee la variable; `ENTREGA.md:69` dice, con razón, «there is
no cron and no ping»). Son dos líneas de `.env.example` que sobran. No bloquea la entrega y no lo he tocado: queda
como **observación** para quien lleve la limpieza del repo.

## D7 · Tipos, tests y build

Sobre el clon en `a7f7591` (mismo contenido que el árbol actual, seis ficheros idénticos), sin `.env.local`, exit
code leído sin tubería:

```console
$ npm run build > build.log 2>&1; echo "BUILD_EXIT=$?"
BUILD_EXIT=0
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

$ npx tsc --noEmit; echo "TSC_AFTER_BUILD_EXIT=$?"
TSC_AFTER_BUILD_EXIT=0

$ npm test > test.log 2>&1; echo "TEST_EXIT=$?"
TEST_EXIT=0
 RUN  v5.1.2 …/thebook-demo
 Test Files  16 passed (16)
      Tests  112 passed (112)
   Duration  305ms
```

Ronda 1: 15 ficheros / 108 tests. Ahora: 16 / 112, con los dos ficheros nuevos de este commit
(`home.test.ts`, tres casos, y el caso nuevo de `dictionary.test.ts`). En el repo, `npx tsc --noEmit` →
`TSC_REPO_EXIT=0`.

### O8 · `tsc` en un clon recién hecho falla hasta que se ha construido

```console
$ npx tsc --noEmit                              # clon recién hecho, sin .next
app/layout.tsx(26,56): error TS2304: Cannot find name 'LayoutProps'.
TSC_EXIT=2
```

`LayoutProps` es un tipo global que genera Next 16 en `.next/types/routes.d.ts`; sin build previo no existe. No es
un fallo de este commit (viene de antes y el repo, con `.next`, pasa), pero deja el script `npm run verify`
(`tsc --noEmit && vitest run && next build`) roto en un clon limpio, porque comprueba tipos **antes** de construir.
Se arregla poniendo `next build` primero o `next typegen` delante de `tsc`. Lo dejo como **observación**, no como
falla.

## Observaciones

- **O7 · La pestaña del navegador sigue en inglés cuando la página está en español.** `app/layout.tsx:19` fija
  `title: "The Book · session ledger"` fuera del diccionario:

  ```console
  $ grep -o '<title>[^<]*</title>' home-es.html
  <title>The Book · session ledger</title>
  $ grep -o 'session ledger' home-es.html | wc -l | tr -d ' '
  2                       # el <title> y su copia en el payload RSC
  ```

  Con la página en español, el jurado ve «The Book · session ledger» en la pestaña. `ENTREGA.md:19-21` dice que
  solo se quedan el nombre del producto y *buy-in*; el título de la pestaña es una tercera cosa que se queda. No es
  el F2 de la ronda 1 (pie y subtítulo, ya arreglados) y no impide seguir la entrega, pero mientras esté así la
  frase no es literalmente cierta. Se cierra con una línea (title por diccionario en `generateMetadata`) o con una
  cláusula en el documento; no lo toco yo.
- **O4 sigue abierta** (de la ronda 1): en modo demo `GET /login` responde `307 → /sessions`. No estaba en el
  encargo de esta ronda y no la he vuelto a medir.
- **O5/O6 de la ronda 1** no cambian: el paso 6 presupone el seed cargado y la frase del mínimo es cierta pero no
  se ve el contraste en este ejemplo.
- **Reescritura del historial a mitad de ronda.** `a7f7591` desapareció mientras verificaba; el commit es ahora
  `1e83c90` y los dos siguientes solo tocan `reports/`. Comprobado que los seis ficheros del arreglo son idénticos
  a los que probé (`diff -q` → `IGUAL` ×6) y que el `numstat` del commit nuevo es el mismo (203/18, seis ficheros).

## Que el commit no toca nada más

```console
$ git show --numstat --format='' a7f7591
6	4	ENTREGA.md
22	7	app/page.tsx
9	0	lib/i18n/dictionary.test.ts
77	7	lib/i18n/dictionary.ts
48	0	lib/i18n/home.test.ts
41	0	lib/i18n/home.ts

$ git show --numstat --format='' 1e83c90        # mismo commit tras la reescritura
(las mismas seis líneas)
```

Seis ficheros: la portada, los dos del diccionario con sus dos tests, el módulo nuevo `home.ts` con su test, y el
documento. Nada de `README.md`, `DIRECTRICES.md`, `package.json` ni `supabase/`.

## Qué queda sin cubrir y por qué

- **F3 y la publicación.** Sin URL, sin repo público y sin usuario de prueba no se puede cerrar el bloque de datos
  ni ejecutar el paso 4. Depende del orquestador al publicar.
- **El camino autenticado** (login real, RLS, dos usuarios) sigue siendo manual y fuera de esta ronda.
- **La copia inglesa del pie en la pestaña (O7)** no la he arreglado: no toco producto.
- **`npm run verify` en un clon limpio (O8)** queda como observación; no lo he cambiado porque implica tocar
  `package.json`, que no es mío.

## Cierre: nada corriendo, nada tocado

```console
$ python3 ~/.hermes/scripts/procesos-abiertos.py
Puertos de preview (3000-3010):
  limpios

Procesos de trabajo:
       31 MB  pid     2202  mongod local       /opt/homebrew/.../mongod --config …

Memoria: 6336 MB disponibles de 16384 MB · swap 3072 MB

Veredicto: limpio
```

(El `mongod` ya estaba antes de empezar. El dev de `:3007`, el navegador de pruebas y el clon
`…/scratch/thebook-demo` están cerrados y borrados.) En el repo, lo único nuevo es este informe:

```console
$ git status --porcelain
?? reports/ronda-2-tarea-3.md
```

## Veredicto final

**APTO.**

Los cuatro puntos del encargo están cerrados con hechos, no con lecturas:

- **F1:** la portada tiene dos anclas reales a `/sessions` (cabecera y CTA), y en el navegador las dos cambian de
  página; `ENTREGA.md` ya nombra el botón correcto y da la ruta. Se acabó tener que teclear la URL a ciegas.
- **F2:** el pie y el subtítulo del logo se sirven en español y cambian en vivo al pulsar ES; en el cuerpo de la
  página solo quedan en inglés el nombre del producto, *buy-ins* y el selector de idioma, justo lo que el documento
  declara. Queda el título de la pestaña (O7), que es una cadena de metadatos, no de la página.
- **O1:** el titular dice 5 porque los datos dicen 5, y lo demuestra que al añadir un jugador al array la portada
  diga 6; el test se pone rojo si alguien vuelve a escribir «Six».
- **O2:** la portada dice sábado 21 nov 2026, sale de la fecha (cambiar la fecha cambia el día) y el test se
  mantiene verde en cuatro husos y se pone rojo si el día se calcula en hora local.

**F3 queda como `PENDIENTE DE PUBLICACIÓN`** (los tres `[DATO]`, que rellena el orquestador) y **O3 como
`OBSERVACIÓN`** (`.env.example` sigue documentando el cron inexistente), igual que en la ronda 1. No son fallas de
este arreglo.

D7 en verde: `tsc` 0, `npm test` 112/112, `npm run build` 0. Las dos observaciones nuevas (O7 pestaña, O8 `tsc` en
clon limpio) no bloquean la entrega pero conviene tenerlas escritas antes de publicar.

*Testing no ha modificado código, tests, `ENTREGA.md`, `README.md` ni `reports/README.md`; solo crea este informe.
No ha hecho commit ni push. Las mutaciones se hicieron en un clon de `a7f7591` sin `.env.local`, restauradas con
`git checkout --` y comprobadas con `git status`; el clon se ha borrado al terminar, y el dev, el navegador y los
puertos están cerrados.*

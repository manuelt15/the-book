# Delivery · The Book

A session ledger for home poker games. Buy-ins in, cash-outs out, settled to the cent.

```
App       https://the-book-rouge-seven.vercel.app
Repo      https://github.com/manuelt15/the-book
Test user prueba@gmail.com / password sent in the submission form
```

The password is deliberately not written down here: this repository is public. It is the one you will
find in the delivery form.

## Ten minutes, starting without an account

1. **Open the app in an incognito window.** There is no Vercel login in front of it: the landing page
   loads with no account and no sign-in.
2. **Look at the sample session.** Five players, 180 euros in and out, and below it the settle-up
   table with the transfers that clear the balance. The rest of the buttons on this page are
   decorative; to reach the working app, press the **Sessions** button in the header, or open
   `/sessions` directly.
3. **Flip the language switch to Spanish.** Every label, every message, the footer and the dates
   change language; only the product's name, *The Book*, and the poker term *buy-in* stay as they
   are.
4. **Sign in** at `/login` with the test user above.
5. **Break the pot.** Close a session with a cash-out that is one cent off. It has to refuse and tell
   you the exact amount missing.
6. **Read the settlement.** The closed session the seed leaves shows each player's net and the table
   of who pays whom, in the fewest transfers instead of one payment per pair: five players with
   185.00 in and 185.00 out clear in three payments (Carla to Diego 15.00, Elena to Ana 15.00, Bruno
   to Ana 9.00).
7. **Delete a session** and check the totals return to where they were.
8. **Read the loop.** `reports/` has every round Testing wrote, including the ones that said `NO APTO`,
   with the commit that fixed them.

## How the three agents work

- The **orchestrator** decides and hands out one task per round. It never writes product code and never
  commits something Testing has not approved.
- **Develop** implements the task and pastes the real output of types, tests and build.
- **Testing** checks every guideline in `DIRECTRICES.md` with a fact and returns `APTO` or `NO APTO`.
  When it says no, Develop gets those failures and nothing else.

Four rounds per task, maximum. It is written in `CLAUDE.md` because a loop without a limit is a loop
that never ends.

## The five answers

**1. Integraciones con otros programas**

> Dos: Kapso, para mensajería de WhatsApp, y Gmail. En las dos el trabajo es el mismo, que la app lea y escriba sin que nadie tenga que copiar y pegar, con los permisos lo más cerrados posible. Con Holded y con A3 no he trabajado, y prefiero decirlo a inventármelo.

**2. Apps publicadas en tiendas**

> En tiendas no he publicado nada, ni en App Store ni en Google Play. Lo que tengo en producción son aplicaciones web y PWA: se abren desde el navegador, se instalan en el móvil y se actualizan solas, sin pasar por revisión de tienda. Para lo que hago hoy me ha bastado, y publicar en tiendas es algo que tengo pendiente.

**3. Sistemas de agentes**

> Tres. El más grande es Hermes, mi entorno personal: once perfiles con un papel cada uno (dirección, seguridad, diseño, datos, infraestructura), un auditor que pasa cada mañana por un repositorio y deja los hallazgos con su prueba, y tareas programadas que corren solas. El segundo es un agente nocturno sobre un ERP que mantengo: cada noche actualiza dependencias, abre una rama, pasa los tests y deja el pull request listo para que una persona lo apruebe, sin tocar producción. El tercero es esta prueba: un orquestador que reparte el trabajo, un agente que programa y otro que revisa y devuelve los fallos hasta que la directriz se cumple.

**4. Cómo se le dice a un cliente que algo no entra en lo contratado**

> Se lo digo en cuanto lo veo, no al final. Le explico tres cosas: qué pidió, qué hay que hacer de más y qué implica. Si entra en el contrato, lo hago; si no, le doy el precio y el tiempo aparte y que decida él. Lo que no hago es meterlo en silencio y cobrarlo luego, ni decir que sí a todo para quedar bien y entregar tarde. Si la petición cambia el alcance de verdad, se cambia el contrato, no se estira el trabajo gratis.

**5. Algo más que quieras contarnos**

> En mi GitHub (github.com/manuelt15) y en mi portafolio (manueltorres.pro) hay más trabajo del que cabe en una prueba: aplicaciones en producción, herramientas internas y algún experimento. Están abiertos a quien quiera mirarlos. Me interesa seguir con vosotros y aportar en lo que haga falta, y esta prueba es una muestra de cómo trabajo, no un ejercicio suelto.

## What was checked in production, and how

Run without cookies or session, the way a reviewer sees it (2026-11-28):

```
GET /            200
GET /sessions    307 -> /login
GET /login       200   "SIGN IN · The ledger is private"
Vercel authentication hints: none
```

`/sessions` answering `307` instead of the "no database settings" screen is what proves the
environment variables reached the deployment. The database side was checked from the outside with the
public key: the four tables answer `42501 permission denied`, which means they exist and the anonymous
key cannot read them.

Still not covered by an automated check: the second-user isolation test (only one account exists) and
the sign-in itself, which needs the password.

## Notes

- The free Supabase project can pause after a week without activity; from the dashboard it can be
  restored. Nothing keeps it awake: there is no cron and no ping.
- Everything in the demo is fictional. A deleted session comes back by running `supabase/seed.sql`
  again with the test user's email; edits to rows that still exist are not undone.

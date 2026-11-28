# The Book

**Live: https://the-book-rouge-seven.vercel.app** · sign in with the test account from the delivery
form, or run it locally in demo mode with no configuration (see below).

A session ledger for home poker games. Buy-ins and rebuys go into a session, cash-outs come out of
it, and the session only closes when both totals match to the cent. When it does close, the app tells
every player who pays whom, in as few transfers as possible.

The problem it solves is the end of the night. Five people remember five different pots, someone
always leaves a chip behind, and the maths is done twice on a napkin. The Book keeps one number per
player and refuses to close a session whose money does not add up, so the argument never starts.

## Two ways to run it

| | Demo | Real |
|---|---|---|
| Setup | none | a Supabase project and two environment variables |
| Data | three fictional sessions in memory | Postgres, one owner per row |
| Login | none | email and password, RLS per owner |
| Writes | lost when the server restarts | kept |

The demo exists so the app can be tried in a minute, with no account and no database. It is the same
interface, the same validation and the same settlement code as the real thing; only the store behind
them changes.

## Quick start (demo mode, two commands)

```bash
npm install
npm run dev
```

Open <http://localhost:3000/sessions>. There is no login, no `.env` file and nothing to configure: a
thin banner under the header says you are in demo mode, and the sessions you see are fictional.

If you land on a login page, Supabase credentials are set in the environment the server runs with: a
`.env.local` in the project, or `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY`
exported in the shell. Remove the file and unset the variables, or start from a clean clone.

Node.js 20.9 or newer is required (that is Next.js 16's minimum).

### How demo mode is decided

The app picks its mode from the environment, and the choice is deliberately not a switch a deployed
build can flip by accident:

| `NEXT_PUBLIC_SUPABASE_URL` + `NEXT_PUBLIC_SUPABASE_ANON_KEY` | `NODE_ENV` | Mode |
|---|---|---|
| both set | any | **Supabase**: real login, real database, RLS |
| missing | `development` | **Demo**: in-memory book, no login |
| missing | `production` | **Misconfigured**: a screen that says what is missing, no fake data |

There is no `DEMO=true` flag and no query parameter. Demo mode is the absence of configuration outside
production, and production without configuration fails loudly instead of showing invented sessions to
someone who might take them for real. A blank value counts as missing.

Two consequences worth knowing:

- The server decides the mode, and it reads the environment when it starts, not when it was built: the
  same build answers with the Supabase login when you start it with the two variables, and with the
  configuration screen (or the demo, outside production) when you start it without them. Restarting
  with a different environment is enough; no rebuild. What a build does fix is the copy of
  `NEXT_PUBLIC_*` that Next.js inlines into the browser bundle, which is the copy
  `lib/supabase/client.ts` reads: build with one environment and run with another, and the browser
  would hold the values of the build while the server used the ones it was started with. Build and run
  with the same environment for that reason. No mode decision happens in the browser today, so the
  mode always follows the environment the server starts with.
- In demo mode every write lands in the memory of a single process. That is why the demo book lives on
  `globalThis`: pages and API routes are different bundles, and a module-level variable would make a
  session created through the API invisible to the list.

## Running against your own Supabase

1. Create a project at <https://supabase.com>.
2. Apply the schema in `supabase/migrations/0001_schema.sql`. Either paste it into the project's SQL
   editor or run `supabase db push` with the project linked. It creates four tables, turns RLS on and
   grants the `authenticated` role what it needs.
3. Copy `.env.example` to `.env.local` and fill in `NEXT_PUBLIC_SUPABASE_URL` and
   `NEXT_PUBLIC_SUPABASE_ANON_KEY` from *Project settings → API*. The anon key is public by design: it
   travels to the browser and RLS is what protects the rows. The `service_role` key never goes in this
   app.
4. Create the user you will sign in with in *Authentication → Users → Add user*. There is no sign-up
   screen on purpose: the ledger is single-owner, and an open registration form would only add accounts
   that see an empty book.
5. Seed a fictional book, so there is something to look at without creating data by hand: paste
   `supabase/seed.sql` into the SQL editor and press Run, after step 4. The first line of the block's
   declarations holds the email (`demo@example.com`), marked with ✏️: change it for the one of the
   user you just created. It leaves two invented sessions owned by that user, one open with rebuys and
   one closed whose buy-ins and cash-outs balance to the cent, so its settle-up table is there to read
   on arrival. Pasting the file twice changes nothing: every row has a fixed id and is inserted with
   `on conflict do nothing`. If the email is not in `auth.users`, it inserts nothing and says so with
   a `NOTICE` in the editor's messages tab, which is not an error. The ids are fixed too, so
   re-running it with a different email does not move the sessions to the new owner.
6. `npm run dev` and sign in at <http://localhost:3000/login>.

## The flow to try

In demo mode, the seeded book has three sessions: one open (Malasaña, 2026-11-28, 90.00 in the pot,
with two rebuys) and two closed (Lavapiés, 2026-11-21, 90.00; Malasaña, 2026-11-14, 60.00). Names are
invented.

1. **Create a session.** *New session*: a date, a place, one row per player and a buy-in each. The
   server validates the date, the names and the amounts; the form only mirrors those messages.
2. **Add a rebuy.** On an open session, *Add a rebuy* for a player. The pot grows by that amount.
3. **Break the invariant.** Open the session that is still open, Malasaña 2026-11-28: 90.00 in the pot,
   with Ana at 40.00, Bruno at 30.00 and Carla at 20.00. Close it with Carla's cash-out one cent short,
   19.99 instead of 20.00, and the other two at 40.00 and 30.00. It refuses with the exact difference:
   *The pot does not balance: 0.01 missing.* Nothing is written and the session stays open. Put the
   cent back and it closes.
4. **Read the settlement.** Lavapiés, the 2026-11-21 session that came closed, shows each player's net
   and a *Settle up* table: Ana +17.50, Bruno -17.50, so one transfer, Bruno to Ana, 17.50. With more
   players it stays at the minimum number of transfers, not one transfer per pair.
5. **Delete a session.** The dialog deletes the session and its players, buys and cash-outs in one go;
   the list goes back to where it was.
6. **Switch the language.** EN / ES in the header changes every string, including the error messages
   and the date picker. The choice lives in a cookie.

## Design decisions, and why

**Money is always an integer number of cents.** The database column is `integer`, the API takes text
and parses it to cents, and nothing in the app adds floats. `0.1 + 0.2 !== 0.3` is not a theory when
the whole point of the app is a total that matches to the cent. Parsing is strict: at most two
decimals, no thousands separators, no negatives; anything ambiguous is rejected instead of rounded.

**The pot is checked on the server, not in the form.** `closeSession` recomputes buy-ins and cash-outs
from the store and only flips the status when `sum(in) === sum(out)`. A form that merely warns is a
form you can bypass with a `curl`.

**Settlement is exact, and minimal.** `lib/settlement/settle.ts` receives each player's net (which sums
to zero) and returns transfers. Finding the minimum number of transfers is the problem of splitting the
balances into as many zero-sum groups as possible: a set of `n` balances can be cleared in
`n - (max zero-sum groups)` transfers. It solves that with dynamic programming over subsets, which is
`2^n` — fine for a home game, and the reason the app caps a session at 16 players. A greedy
largest-debtor-first pass is simpler and wrong: it produces an extra transfer on cases this code gets
right, and the tests pin the exact transfer list, not just the totals.

**Closing is not one transaction, and does not pretend to be.** The order is: write the cash-outs, then
set the status to `closed`. If the second write fails, the cash-outs are deleted and the session stays
open, so the two bad states (closed with no cash-outs, cash-outs on an open session) are never left
behind. What that does not survive is the process dying between the two writes. The fix is a single
Postgres function that inserts the cash-outs and updates the status in one transaction, called through
`supabase.rpc()`; it is not written, and the section below says so.

**RLS is what protects the rows, not the client.** The anon key ships in the browser bundle, so the
only thing standing between user A and user B's sessions is the policy. Every table is filtered through
the owner of the session, using `auth.uid()`, for both `using` and `with check`.

**Errors are codes, and the dictionary owns the words.** The server returns `{ code, params }`
(`potShort`, `nameDuplicated`, `sessionClosed`...), and the screen renders it in the current language.
One place decides the wording, both languages are tested for the same keys, and the API never sends a
sentence that cannot be translated.

**The demo reuses the real store interface.** `BookStore` is the contract; `SupabaseStore` and
`FakeStore` implement it. The demo seeds `FakeStore` through the same service functions the screens
use (`createSession`, `addRebuy`, `closeSession`), so the demo data satisfies the same invariants as
the real data, and there is no second implementation to drift.

## Project structure

```
app/
  page.tsx                  landing page (static sample, no data)
  login/                    sign-in screen
  (book)/                   authenticated shell: header, language switch, demo banner
    sessions/               list, new session, session detail
  api/                      JSON endpoints: create, rebuy, close, delete, login
  auth/signout/             POST-only sign out
components/                 forms, dialog, notices, ui/ primitives (shadcn style)
lib/
  auth.ts                   current user, and the guard that redirects to /login
  demo/mode.ts              which mode the app runs in, from the environment
  i18n/                     dictionary with every string, in English and Spanish
  sessions/
    store.ts                BookStore: the contract the screens depend on
    supabase-store.ts       implementation against Postgres with RLS
    fake-store.ts           in-memory implementation, used by tests and by the demo
    demo-store.ts           the seeded demo book
    service.ts              create, rebuy, close, delete, with the rules
    detail.ts               session plus players, buys, cash-outs and settlement
    validation.ts           server-side validation of every input
    money.ts                parse and format cents
  settlement/
    pot.ts                  sums and the buy-ins vs cash-outs check
    settle.ts               minimum-transfer settlement
  supabase/                 server client and environment reading
supabase/migrations/        schema, RLS policies and grants
proxy.ts                    session refresh and login redirect for private routes
```

## Checks

On a fresh clone (`npm install`, no `.next` yet), one command runs everything:

```bash
npm run verify     # route types, types, tests, production build
```

It runs `next typegen && tsc --noEmit && vitest run && next build`, in that order, and stops at the
first failure. The order matters: `LayoutProps` and the other route types are generated by Next into
`.next/types`, so a bare `npx tsc --noEmit` on a clone that has never been built fails with
`Cannot find name 'LayoutProps'`. `next typegen` creates them in a second, without a full build.

The pieces, if you want them one by one (run `npm run build` or `npx next typegen` before `tsc`):

```bash
npm test           # vitest, no network and no database
npx tsc --noEmit   # types, strict
npm run build      # production build
```

What the suite covers:

- Settlement: exact transfer lists for three, four and seven players (the seven-player case is one
  where a greedy pass produces five transfers and the minimum is four), and the rejection of balances
  that do not sum to zero.
- Service rules: the pot invariant at one cent over and one cent short, no rebuys on a closed session,
  no second close, a failed status write leaving the session open, delete cascading to children, and
  create rolling back when a write fails halfway.
- Validation and money parsing, including what must be rejected.
- The dictionary: the same keys in both languages, no empty string, and the pot message formatted the
  way each language writes numbers.
- Demo mode: the mode matrix (with credentials it is always Supabase; production without them never
  serves demo data) and the seeded book (three sessions, one open with rebuys, one closed whose
  cash-outs match the pot and settle to a single transfer).

## What is not done, or not tested

- **The authenticated path has not been exercised end to end against a real project by the automated
  tests.** Everything below the store (`service`, `detail`, `settlement`, `validation`) is tested
  against the in-memory store, and `SupabaseStore` is a thin translation of the same calls. The wiring
  in between — cookies, `@supabase/ssr`, the redirect in `proxy.ts`, a real sign-in — was checked by
  hand, not by CI.
- **RLS with two users is not automated.** The policy is written and the grant is there, but proving
  that user A gets zero rows for user B's session requires a live project and a second account; that
  check is manual today.
- **No transactional RPC.** As described above: closing is two writes with a compensating delete. A
  crash in between can leave cash-outs without a status. A single SQL function would make it atomic.
- **Demo data is not persistent and not shared.** It resets when the server restarts, and two people
  running the demo do not see each other's sessions.
- **The landing page at `/` is a static sample.** It shows a fixed session and its buttons are
  decorative; the working app starts at `/sessions`.
- **No sign-up, no multi-tenant accounts, no invitations.** One owner per deployment, users created by
  hand in Supabase.
- **Out of scope by design:** side pots, tournaments, blinds, hands, real payments, currencies other
  than the euro, charts, notifications, PDF export, dark and light themes.
- **No CI configuration** is included; the three commands above are what a reviewer runs, and they are
  what the author runs before committing.

## Notes

- `.env.local` is ignored by git; `.env.example` lists the variables without values.
- Every name and amount in the demo, in the tests and on the landing page is invented. There are no
  real players, emails or personal data in this repository.
- The app is English by default; the header switch turns every string into Spanish and stores the
  choice in the `lang` cookie.

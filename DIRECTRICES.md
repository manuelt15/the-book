# DIRECTRICES.md · the contract

Numbered so they can be cited in commits and reports. Every one is checkable with a fact.

| ID | Guideline | How it is checked |
|---|---|---|
| D1 | Money is stored in integer cents | `amount_cents` is `integer` in the schema; no test uses decimals |
| D2 | `settle()` clears every debt with the minimum number of transfers | Test with 3, 4 and 7 players; the exact list is compared |
| D3 | Nobody sees a session that is not theirs | Two users, cross query, zero rows |
| D4 | A session only closes when buy-ins and cash-outs match to the cent | A one-cent gap makes the close fail |
| D5 | Deleting a session leaves the ledger as it was | Snapshot, create, delete, compare |
| D6 | Forms show the server message, not a generic one | Import 0 and an unbalanced close, reading the text on screen |
| D7 | `npm run build`, `npx tsc --noEmit` and `npx vitest run` pass | The three commands, output pasted; on a fresh clone `npm run verify` generates Next's route types first |
| D8 | No secret in the repository | `git grep` over the tree, and `.env.local` in `.gitignore` |
| D9 | The app answers in production without a Vercel login | Incognito window, production URL |
| D10 | Seed data is fictional and uses `example.com` | Read `supabase/seed.sql` |
| D11 | The interface is in English and the switch changes every string to Spanish | Flip it and check two screens |

D2, D4 and D5 are the ones that make this test worth something: they are what a lazy agent does not
check. D11 exists because the app has to be readable by someone in either language.

## How D2 is defined, so it is not ambiguous

`settle(balances)` receives a map of player to net cents (the sum is always zero) and returns a list of
transfers `{ from, to, cents }` that clears every debt. The number of transfers is the minimum
possible for that set. The order is deterministic: largest debt first, ties broken by player name.

## How D4 is defined

A session closes only when `sum(buy-ins) === sum(cash-outs)`. If it does not, the server answers with
the exact difference: `The pot does not balance: 1.50 missing.` or `10.00 over.` Never a generic error.

## How D3 is checked, and why it matters

The Supabase anon key is public: it ships in the browser bundle. Without RLS, anyone can read every
row with it. The policy restricts every table to the session owner, through `auth.uid()`. Testing
proves it by signing in as user A and asking for user B's data.

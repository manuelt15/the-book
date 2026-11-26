# PLAN.md · scope, closed

The Book is a ledger for home poker sessions: buy-ins and rebuys go in, cash-outs come out, and the
session settles to the cent.

## What is in

1. A public landing that explains what it is.
2. A **read-only demo** of a closed session, no login needed.
3. Sign in with a single demo user. Public sign-up is disabled.
4. Create a session: date, place, players and the buy-in for each.
5. Add rebuys to a player while the session is open.
6. Close a session with each player's cash-out, and refuse to close when the pot does not balance.
7. A settle-up table: who pays whom, with the minimum number of transfers.
8. Delete a session and leave the ledger as it was.
9. English by default, with a switch to Spanish for every string.

## What is out, written down on purpose

Side pots, tournaments, blinds, hands, real payments, currencies, charts, notifications, PDF export,
dark and light mode, multi-tenant accounts, invitations. If there is time left over, a guideline gets
added, not a feature.

## Data model

Four tables, all with RLS on and tied to the session owner:

- `sessions`: date, place, status (`open` or `closed`), owner.
- `session_players`: name and position within the session.
- `buys`: one row per movement of chips into the table (`buyin` or `rebuy`), in integer cents.
- `cashouts`: what each player leaves with, in integer cents, written when the session closes.

Money is integer cents everywhere. Never a float, never a decimal string in the database.

## The invariant that matters

A session closes only when the sum of its buy-ins equals the sum of its cash-outs, to the cent. That
is checked on the server, not suggested in the interface. It is guideline D4 and it is the first thing
Testing goes after.

## Roles

- **Orchestrator** (`CLAUDE.md`): decides, hands out one task per round, never codes.
- **Develop** (`.claude/agents/develop.md`): implements the task, runs types, tests and build, pastes
  the output.
- **Testing** (`.claude/agents/testing.md`): checks against `DIRECTRICES.md` and returns PASS or FAIL
  per line, with evidence. Never fixes.

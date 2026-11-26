# Delivery · The Book

A session ledger for home poker games. Buy-ins in, cash-outs out, settled to the cent.

```
App       [DATO: URL de producción]
Repo      [DATO: URL del repositorio]
Test user [DATO: correo] / [DATO: contraseña]
```

## Ten minutes, no account needed

1. **Open the app in an incognito window.** No Vercel login, no sign-in wall. If you see a login page,
   something is wrong.
2. **Look at the demo.** A closed session with its players, its buy-ins and its settle-up table, with
   no account.
3. **Flip the language switch to Spanish.** Every string changes. Nothing stays in English.
4. **Sign in** with the test user above.
5. **Break the pot.** Close a session with a cash-out that is one cent off. It has to refuse and tell
   you the exact amount missing.
6. **Check the split.** Three players and a 10 euro pot: 3.34, 3.33, 3.33. Seven players and 100 euros
   also add up to the cent.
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

## The four answers

1. **What did you build and why.** [DATO]
2. **How do the agents split the work.** [DATO]
3. **A real bug Testing caught.** [DATO]
4. **What would you change with another day.** [DATO]

## Notes

- Supabase free projects pause after a week of low activity. A daily cron keeps this one warm, and the
  project can be restored for up to a year if it ever sleeps.
- Everything in the demo is fictional. Reset it with the button in the app.

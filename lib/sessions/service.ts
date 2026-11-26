import { checkPot } from "@/lib/settlement/pot";
import type { SessionError } from "./errors";
import type { BookStore, BuyRow, CashOutInput, CashOutRow, NewSessionInput } from "./store";
import { validateCashOuts, validateNewSession } from "./validation";

export type ServiceResult<T> = { ok: true; value: T } | { ok: false; error: SessionError };

function fail(error: SessionError): ServiceResult<never> {
  return { ok: false, error };
}

/**
 * Crea la sesión abierta, un jugador por posición y un buy-in por jugador. Si una de las tres
 * escrituras falla, borra la sesión para no dejar una sesión vacía en el libro.
 */
export async function createSession(
  store: BookStore,
  input: NewSessionInput,
): Promise<ServiceResult<{ id: string }>> {
  const invalid = validateNewSession(input);
  if (invalid) return fail(invalid);

  let sessionId: string | null = null;
  try {
    const session = await store.insertSession({
      playedOn: input.playedOn,
      place: input.place.trim(),
    });
    sessionId = session.id;

    const players = await store.insertPlayers(
      sessionId,
      input.players.map((player, index) => ({ name: player.name.trim(), position: index + 1 })),
    );

    const byPosition = [...players].sort((a, b) => a.position - b.position);
    await store.insertBuys(
      sessionId,
      byPosition.map((player) => ({
        playerId: player.id,
        kind: "buyin" as const,
        amountCents: input.players[player.position - 1].buyInCents as number,
      })),
    );

    return { ok: true, value: { id: sessionId } };
  } catch {
    if (sessionId) await store.deleteSession(sessionId).catch(() => undefined);
    return fail({ code: "saveFailed" });
  }
}

/** Una recompra mientras la sesión está abierta. Cerrada no se toca (punto 5 del plan). */
export async function addRebuy(
  store: BookStore,
  sessionId: string,
  playerId: string,
  amountCents: number | null,
): Promise<ServiceResult<{ amountCents: number }>> {
  const session = await store.findSession(sessionId);
  if (!session) return fail({ code: "sessionNotFound" });
  if (session.status === "closed") return fail({ code: "sessionClosed" });

  if (amountCents === null || !Number.isSafeInteger(amountCents) || amountCents <= 0) {
    return fail({ code: "rebuyInvalid" });
  }

  const players = await store.listPlayers(sessionId);
  if (!players.some((player) => player.id === playerId)) return fail({ code: "playerNotFound" });

  try {
    await store.insertBuys(sessionId, [{ playerId, kind: "rebuy", amountCents }]);
  } catch {
    return fail({ code: "saveFailed" });
  }

  return { ok: true, value: { amountCents } };
}

/**
 * Cierra la sesión con la caja de cada jugador. D4: si la suma de buy-ins no es igual a la de
 * cajas al céntimo, no cierra y dice cuánto falta o sobra. Las cajas se escriben antes de
 * cambiar el estado: si el cambio de estado falla, se retiran y la sesión sigue abierta, nunca
 * cerrada y sin cajas.
 */
export async function closeSession(
  store: BookStore,
  sessionId: string,
  entries: readonly CashOutInput[],
): Promise<ServiceResult<{ closed: true }>> {
  const session = await store.findSession(sessionId);
  if (!session) return fail({ code: "sessionNotFound" });
  if (session.status === "closed") return fail({ code: "alreadyClosed" });

  const players = await store.listPlayers(sessionId);
  const buys: BuyRow[] = await store.listBuys(sessionId);

  const invalid = validateCashOuts(players, entries);
  if (invalid) return fail(invalid);

  const cashouts: CashOutRow[] = entries.map((entry) => ({
    playerId: entry.playerId,
    amountCents: entry.amountCents as number,
  }));

  const check = checkPot(buys, cashouts);
  if (!check.balanced) {
    return fail({
      code: check.differenceCents > 0 ? "potShort" : "potOver",
      params: { amountCents: Math.abs(check.differenceCents) },
    });
  }

  try {
    await store.insertCashouts(sessionId, cashouts);
  } catch {
    return fail({ code: "saveFailed" });
  }

  try {
    await store.setStatus(sessionId, "closed");
  } catch {
    await store.deleteCashouts(sessionId).catch(() => undefined);
    return fail({ code: "saveFailed" });
  }

  return { ok: true, value: { closed: true } };
}

/** Borra la sesión. Los hijos caen por las claves ajenas en cascada del esquema. */
export async function removeSession(
  store: BookStore,
  sessionId: string,
): Promise<ServiceResult<{ deleted: true }>> {
  const session = await store.findSession(sessionId);
  if (!session) return fail({ code: "sessionNotFound" });

  try {
    await store.deleteSession(sessionId);
  } catch {
    return fail({ code: "deleteFailed" });
  }

  return { ok: true, value: { deleted: true } };
}

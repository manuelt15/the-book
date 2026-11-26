import type { SessionError } from "./errors";
import type { CashOutInput, NewSessionInput } from "./store";

/** El cálculo exacto de `settle()` admite hasta 16 jugadores con saldo. */
export const MAX_PLAYERS = 16;

/** Una fecha de calendario real en formato YYYY-MM-DD. */
export function isIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  );
}

/**
 * Validación de una sesión nueva, en el servidor. El formulario también avisa, pero esto es lo
 * que cuenta: la acción de servidor no se fía de lo que llegue por la red.
 */
export function validateNewSession(input: NewSessionInput): SessionError | null {
  if (input.playedOn.trim() === "") return { code: "dateRequired" };
  if (!isIsoDate(input.playedOn)) return { code: "dateInvalid" };
  if (input.place.trim() === "") return { code: "placeRequired" };
  if (input.players.length === 0) return { code: "playersRequired" };
  if (input.players.length > MAX_PLAYERS) return { code: "tooManyPlayers" };

  const seen = new Set<string>();
  for (const player of input.players) {
    const name = player.name.trim();
    if (name === "") return { code: "nameRequired" };

    const key = name.toLowerCase();
    if (seen.has(key)) return { code: "nameDuplicated", params: { player: name } };
    seen.add(key);

    if (
      player.buyInCents === null ||
      !Number.isSafeInteger(player.buyInCents) ||
      player.buyInCents <= 0
    ) {
      return { code: "buyInInvalid", params: { player: name } };
    }
  }

  return null;
}

/**
 * Una caja por jugador de la sesión, en céntimos enteros y nunca negativa. Se valida antes de
 * mirar el bote: si falta la caja de alguien, el error útil es ese y no una diferencia.
 */
export function validateCashOuts(
  players: readonly { id: string; name: string }[],
  entries: readonly CashOutInput[],
): SessionError | null {
  const byId = new Map(players.map((player) => [player.id, player]));
  const seen = new Set<string>();

  for (const entry of entries) {
    const player = byId.get(entry.playerId);
    if (!player) return { code: "cashOutInvalid" };
    if (seen.has(entry.playerId)) return { code: "cashOutInvalid", params: { player: player.name } };
    seen.add(entry.playerId);

    if (
      entry.amountCents === null ||
      !Number.isSafeInteger(entry.amountCents) ||
      entry.amountCents < 0
    ) {
      return { code: "cashOutInvalid", params: { player: player.name } };
    }
  }

  for (const player of players) {
    if (!seen.has(player.id)) return { code: "cashOutMissing", params: { player: player.name } };
  }

  return null;
}

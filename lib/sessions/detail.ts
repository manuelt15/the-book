import { checkPot } from "@/lib/settlement/pot";
import { settle, type Transfer } from "@/lib/settlement/settle";
import type { BuyRow, CashOutRow, PlayerRow, SessionRow } from "./store";

export interface SessionPlayerDetail {
  id: string;
  name: string;
  position: number;
  buyInCents: number;
  rebuys: number;
  inCents: number;
  outCents: number | null;
  netCents: number | null;
}

export interface SessionDetail {
  session: SessionRow;
  players: SessionPlayerDetail[];
  potInCents: number;
  potOutCents: number | null;
  /** Vacío mientras la sesión está abierta o si la caja no cuadra. */
  transfers: Transfer[];
}

/**
 * Junta una sesión con sus jugadores, compras y cajas, y liquida los saldos netos con `settle()`.
 * No reimplementa el cálculo: solo le pasa a cada jugador lo que sale menos lo que entró.
 */
export function buildSessionDetail(
  session: SessionRow,
  players: readonly PlayerRow[],
  buys: readonly BuyRow[],
  cashouts: readonly CashOutRow[],
): SessionDetail {
  const outByPlayer = new Map(cashouts.map((cashout) => [cashout.playerId, cashout.amountCents]));

  const rows: SessionPlayerDetail[] = [...players]
    .sort((a, b) => a.position - b.position)
    .map((player) => {
      const own = buys.filter((buy) => buy.playerId === player.id);
      const buyInCents = own.find((buy) => buy.kind === "buyin")?.amountCents ?? 0;
      const inCents = own.reduce((total, buy) => total + buy.amountCents, 0);
      const outCents = outByPlayer.get(player.id) ?? null;

      return {
        id: player.id,
        name: player.name,
        position: player.position,
        buyInCents,
        rebuys: own.filter((buy) => buy.kind === "rebuy").length,
        inCents,
        outCents,
        netCents: outCents === null ? null : outCents - inCents,
      };
    });

  const potInCents = rows.reduce((total, row) => total + row.inCents, 0);
  const allCashOuts = rows.every((row) => row.outCents !== null);
  const potOutCents =
    session.status === "closed" && allCashOuts
      ? rows.reduce((total, row) => total + (row.outCents ?? 0), 0)
      : null;

  const potCheck = checkPot(
    rows.map((row) => ({ amountCents: row.inCents })),
    rows.map((row) => ({ amountCents: row.outCents ?? 0 })),
  );

  const transfers: Transfer[] =
    session.status === "closed" && potOutCents !== null && potCheck.balanced
      ? settle(
          rows.map((row) => ({ player: row.name, cents: (row.outCents ?? 0) - row.inCents })),
        )
      : [];

  return { session, players: rows, potInCents, potOutCents, transfers };
}

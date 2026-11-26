import { describe, expect, it } from "vitest";
import { buildSessionDetail } from "./detail";
import type { BuyRow, CashOutRow, PlayerRow, SessionRow } from "./store";

const session: SessionRow = {
  id: "s1",
  playedOn: "2026-11-26",
  place: "Malasaña",
  status: "closed",
};

const players: PlayerRow[] = [
  { id: "a", name: "Ana", position: 1 },
  { id: "b", name: "Bruno", position: 2 },
  { id: "c", name: "Carla", position: 3 },
];

// Bote de 10,00: Ana pone 3,34; Bruno y Carla 3,33 cada uno. Cajas 0 / 5,00 / 5,00.
const buys: BuyRow[] = [
  { id: "b1", playerId: "a", kind: "buyin", amountCents: 334 },
  { id: "b2", playerId: "b", kind: "buyin", amountCents: 333 },
  { id: "b3", playerId: "c", kind: "buyin", amountCents: 333 },
  { id: "b4", playerId: "c", kind: "rebuy", amountCents: 1000 },
];

const cashouts: CashOutRow[] = [
  { playerId: "a", amountCents: 0 },
  { playerId: "b", amountCents: 1000 },
  { playerId: "c", amountCents: 1000 },
];

describe("buildSessionDetail", () => {
  it("suma buy-ins y recompras por jugador", () => {
    const detail = buildSessionDetail(session, players, buys, cashouts);
    expect(detail.players.map((player) => player.inCents)).toEqual([334, 333, 1333]);
    expect(detail.players.map((player) => player.rebuys)).toEqual([0, 0, 1]);
    expect(detail.potInCents).toBe(2000);
    expect(detail.potOutCents).toBe(2000);
  });

  it("da el neto de cada jugador en céntimos enteros", () => {
    const detail = buildSessionDetail(session, players, buys, cashouts);
    expect(detail.players.map((player) => player.netCents)).toEqual([-334, 667, -333]);
    expect(detail.players.reduce((total, player) => total + (player.netCents ?? 0), 0)).toBe(0);
  });

  it("liquida con settle() y el mínimo de transferencias", () => {
    const detail = buildSessionDetail(session, players, buys, cashouts);
    expect(detail.transfers).toEqual([
      { from: "Ana", to: "Bruno", cents: 334 },
      { from: "Carla", to: "Bruno", cents: 333 },
    ]);
  });

  it("en una sesión abierta no hay cajas ni liquidación", () => {
    const detail = buildSessionDetail({ ...session, status: "open" }, players, buys, []);
    expect(detail.players.map((player) => player.outCents)).toEqual([null, null, null]);
    expect(detail.players.map((player) => player.netCents)).toEqual([null, null, null]);
    expect(detail.potOutCents).toBeNull();
    expect(detail.transfers).toEqual([]);
  });

  it("una sesión cerrada que no cuadra no inventa transferencias", () => {
    const detail = buildSessionDetail(session, players, buys, [
      { playerId: "a", amountCents: 0 },
      { playerId: "b", amountCents: 1000 },
      { playerId: "c", amountCents: 999 },
    ]);
    expect(detail.potOutCents).toBe(1999);
    expect(detail.transfers).toEqual([]);
  });
});

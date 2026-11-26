import { describe, expect, it } from "vitest";
import { FakeStore, fakeSessionInput } from "./fake-store";
import { addRebuy, closeSession, createSession, removeSession } from "./service";

const cashoutsFor = (a: number, b: number) => [
  { playerId: "p1", amountCents: a },
  { playerId: "p2", amountCents: b },
];

async function openSession(store: FakeStore): Promise<string> {
  const created = await createSession(store, fakeSessionInput());
  if (!created.ok) throw new Error(`No se pudo crear la sesión: ${created.error.code}`);
  return created.value.id;
}

describe("createSession", () => {
  it("no toca el almacén si la validación falla", async () => {
    const store = new FakeStore();
    const result = await createSession(store, fakeSessionInput({ place: " " }));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("placeRequired");
    expect(store.calls).toEqual([]);
  });

  it("crea la sesión, un jugador por posición y un buy-in por jugador", async () => {
    const store = new FakeStore();
    const id = await openSession(store);

    expect(store.sessions.get(id)?.status).toBe("open");
    expect(store.players.map((player) => [player.name, player.position])).toEqual([
      ["Ana", 1],
      ["Bruno", 2],
    ]);
    expect(store.buys.map((buy) => [buy.kind, buy.amountCents])).toEqual([
      ["buyin", 2000],
      ["buyin", 2000],
    ]);
    expect(store.buys.every((buy) => buy.sessionId === id)).toBe(true);
  });

  it("si falla la escritura de buy-ins no deja la sesión a medias", async () => {
    const store = new FakeStore();
    store.failing.add("insertBuys");
    const result = await createSession(store, fakeSessionInput());
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("saveFailed");
    expect(store.sessions.size).toBe(0);
    expect(store.players).toHaveLength(0);
  });
});

describe("addRebuy", () => {
  it("añade una recompra a un jugador de una sesión abierta", async () => {
    const store = new FakeStore();
    const id = await openSession(store);

    const result = await addRebuy(store, id, "p2", 500);
    expect(result.ok).toBe(true);
    const rebuys = store.buys.filter((buy) => buy.kind === "rebuy");
    expect(rebuys).toHaveLength(1);
    expect(rebuys[0]).toMatchObject({ playerId: "p2", amountCents: 500 });
  });

  it("no deja añadir recompras a una sesión cerrada", async () => {
    const store = new FakeStore();
    const id = await openSession(store);
    await closeSession(store, id, cashoutsFor(2000, 2000));
    store.calls = [];

    const result = await addRebuy(store, id, "p1", 500);
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("sessionClosed");
    expect(store.calls).toEqual(["findSession"]);
    expect(store.buys.filter((buy) => buy.kind === "rebuy")).toHaveLength(0);
  });

  it("rechaza importes no enteros, negativos o vacíos", async () => {
    const store = new FakeStore();
    const id = await openSession(store);

    for (const bad of [null, 0, -100, 12.5]) {
      const result = await addRebuy(store, id, "p1", bad);
      expect(result.ok, `recompra ${String(bad)}`).toBe(false);
      if (!result.ok) expect(result.error.code).toBe("rebuyInvalid");
    }
    expect(store.buys.filter((buy) => buy.kind === "rebuy")).toHaveLength(0);
  });

  it("rechaza un jugador que no está en la sesión y una sesión que no existe", async () => {
    const store = new FakeStore();
    const id = await openSession(store);

    const foreign = await addRebuy(store, id, "p99", 500);
    expect(foreign.ok).toBe(false);
    if (!foreign.ok) expect(foreign.error.code).toBe("playerNotFound");

    const missing = await addRebuy(store, "s404", "p1", 500);
    expect(missing.ok).toBe(false);
    if (!missing.ok) expect(missing.error.code).toBe("sessionNotFound");
  });
});

describe("closeSession", () => {
  it("rechaza el cierre cuando falta un céntimo y dice cuánto falta", async () => {
    const store = new FakeStore();
    const id = await openSession(store);

    const result = await closeSession(store, id, cashoutsFor(2000, 1999));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("potShort");
      expect(result.error.params?.amountCents).toBe(1);
    }
    expect(store.sessions.get(id)?.status).toBe("open");
    expect(store.cashouts).toHaveLength(0);
  });

  it("rechaza el cierre cuando sobra un céntimo y dice cuánto sobra", async () => {
    const store = new FakeStore();
    const id = await openSession(store);

    const result = await closeSession(store, id, cashoutsFor(2000, 2001));
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("potOver");
      expect(result.error.params?.amountCents).toBe(1);
    }
    expect(store.sessions.get(id)?.status).toBe("open");
  });

  it("cierra cuando la caja cuadra al céntimo y escribe las cajas antes del estado", async () => {
    const store = new FakeStore();
    const id = await openSession(store);
    store.calls = [];

    const result = await closeSession(store, id, cashoutsFor(2000, 2000));
    expect(result.ok).toBe(true);
    expect(store.sessions.get(id)?.status).toBe("closed");
    expect(store.cashouts.map((cashout) => cashout.amountCents)).toEqual([2000, 2000]);
    expect(store.calls).toEqual([
      "findSession",
      "listPlayers",
      "listBuys",
      "insertCashouts",
      "setStatus",
    ]);
  });

  it("no deja la sesión cerrada a medias si falla el cambio de estado", async () => {
    const store = new FakeStore();
    const id = await openSession(store);
    store.failing.add("setStatus");

    const result = await closeSession(store, id, cashoutsFor(2000, 2000));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("saveFailed");
    expect(store.sessions.get(id)?.status).toBe("open");
    expect(store.cashouts).toHaveLength(0);
  });

  it("exige una caja por jugador antes de mirar el bote", async () => {
    const store = new FakeStore();
    const id = await openSession(store);

    const result = await closeSession(store, id, [{ playerId: "p1", amountCents: 2000 }]);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.error.code).toBe("cashOutMissing");
      expect(result.error.params?.player).toBe("Bruno");
    }
  });

  it("no vuelve a cerrar una sesión ya cerrada", async () => {
    const store = new FakeStore();
    const id = await openSession(store);
    await closeSession(store, id, cashoutsFor(2000, 2000));

    const result = await closeSession(store, id, cashoutsFor(2000, 2000));
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("alreadyClosed");
  });
});

describe("removeSession", () => {
  it("pide el borrado de la sesión y deja que la cascada limpie el resto", async () => {
    const store = new FakeStore();
    const id = await openSession(store);
    await closeSession(store, id, cashoutsFor(2000, 2000));
    store.calls = [];

    const result = await removeSession(store, id);
    expect(result.ok).toBe(true);
    expect(store.calls).toEqual(["findSession", "deleteSession"]);
    expect(store.sessions.size).toBe(0);
    expect(store.players).toHaveLength(0);
    expect(store.buys).toHaveLength(0);
    expect(store.cashouts).toHaveLength(0);
  });

  it("no borra nada si la sesión no existe", async () => {
    const store = new FakeStore();
    const result = await removeSession(store, "s404");
    expect(result.ok).toBe(false);
    if (!result.ok) expect(result.error.code).toBe("sessionNotFound");
    expect(store.calls).toEqual(["findSession"]);
  });
});

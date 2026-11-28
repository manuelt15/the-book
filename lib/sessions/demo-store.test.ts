import { describe, expect, it } from "vitest";
import { checkPot } from "@/lib/settlement/pot";
import { buildSessionDetail } from "./detail";
import { demoStore, seedDemoBook } from "./demo-store";

/**
 * La demo tiene que enseñar el producto sin base de datos: tres sesiones ficticias, una abierta
 * con recompras y al menos una cerrada cuyas cajas cuadran al céntimo y se liquidan.
 */
describe("seedDemoBook", () => {
  it("siembra tres sesiones ficticias, la más reciente abierta y dos cerradas", async () => {
    const store = await seedDemoBook();
    const overview = await store.listOverview();

    expect(overview).toHaveLength(3);
    expect(overview.map((session) => session.status)).toEqual(["open", "closed", "closed"]);
    expect(overview.map((session) => session.playedOn)).toEqual([
      "2026-11-28",
      "2026-11-21",
      "2026-11-14",
    ]);

    const names = new Set<string>();
    for (const session of overview) {
      for (const player of await store.listPlayers(session.id)) names.add(player.name);
    }
    expect([...names].sort()).toEqual(["Ana", "Bruno", "Carla"]);
  });

  it("la sesión abierta tiene recompras y todavía no tiene cajas", async () => {
    const store = await seedDemoBook();
    const [open] = await store.listOverview();

    expect((await store.listBuys(open.id)).filter((buy) => buy.kind === "rebuy")).toHaveLength(2);
    expect(await store.listCashouts(open.id)).toHaveLength(0);
  });

  it("la sesión cerrada cuadra al céntimo y se puede liquidar", async () => {
    const store = await seedDemoBook();
    const [, closed] = await store.listOverview();

    const detail = buildSessionDetail(
      await store.findSession(closed.id).then((session) => session!),
      await store.listPlayers(closed.id),
      await store.listBuys(closed.id),
      await store.listCashouts(closed.id),
    );

    expect(detail.potInCents).toBe(9000);
    expect(detail.potOutCents).toBe(9000);
    expect(detail.transfers).toEqual([{ from: "Bruno", to: "Ana", cents: 1750 }]);

    const check = checkPot(
      detail.players.map((player) => ({ amountCents: player.inCents })),
      detail.players.map((player) => ({ amountCents: player.outCents ?? 0 })),
    );
    expect(check.balanced).toBe(true);
  });

  it("cada sesión sembrada devuelve un libro nuevo, no comparte estado entre llamadas", async () => {
    const first = await seedDemoBook();
    const second = await seedDemoBook();
    expect(first).not.toBe(second);
    expect(first.sessions.size).toBe(3);
    expect(second.sessions.size).toBe(3);
  });
});

describe("demoStore", () => {
  it("es un único libro durante la vida del proceso", () => {
    expect(demoStore()).toBe(demoStore());
  });
});

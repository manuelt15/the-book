import { describe, expect, it } from "vitest";
import { isIsoDate, validateCashOuts, validateNewSession } from "./validation";

const player = (name: string, buyInCents: number | null) => ({ name, buyInCents });

describe("isIsoDate", () => {
  it("acepta fechas reales en formato ISO corto", () => {
    expect(isIsoDate("2026-11-26")).toBe(true);
    expect(isIsoDate("2024-02-29")).toBe(true);
  });

  it("rechaza fechas imposibles y formatos sueltos", () => {
    expect(isIsoDate("2026-02-30")).toBe(false);
    expect(isIsoDate("2026-13-01")).toBe(false);
    expect(isIsoDate("26/11/2026")).toBe(false);
    expect(isIsoDate("")).toBe(false);
  });
});

describe("validateNewSession", () => {
  const valid = {
    playedOn: "2026-11-26",
    place: "Malasa\u00f1a",
    players: [player("Ana", 2000), player("Bruno", 2000)],
  };

  it("acepta una sesio\u0301n completa", () => {
    expect(validateNewSession(valid)).toBeNull();
  });

  it("exige fecha, lugar y al menos un jugador", () => {
    expect(validateNewSession({ ...valid, playedOn: "" })?.code).toBe("dateRequired");
    expect(validateNewSession({ ...valid, playedOn: "2026-02-30" })?.code).toBe("dateInvalid");
    expect(validateNewSession({ ...valid, place: "   " })?.code).toBe("placeRequired");
    expect(validateNewSession({ ...valid, players: [] })?.code).toBe("playersRequired");
  });

  it("exige nombre en cada jugador y no admite repetidos", () => {
    expect(validateNewSession({ ...valid, players: [player(" ", 2000)] })?.code).toBe("nameRequired");
    expect(
      validateNewSession({ ...valid, players: [player("Ana", 2000), player(" ana ", 2000)] })?.code,
    ).toBe("nameDuplicated");
  });

  it("rechaza buy-ins nulos, negativos o no enteros", () => {
    for (const bad of [null, -1, 0, 20.5, Number.NaN]) {
      const result = validateNewSession({ ...valid, players: [player("Ana", bad)] });
      expect(result?.code, `buy-in ${String(bad)}`).toBe("buyInInvalid");
      expect(result?.params?.player).toBe("Ana");
    }
  });

  it("no pasa de los 16 jugadores que admite el ca\u0301lculo exacto", () => {
    const players = Array.from({ length: 17 }, (_, index) => player(`P${index}`, 1000));
    expect(validateNewSession({ ...valid, players })?.code).toBe("tooManyPlayers");
  });
});

describe("validateCashOuts", () => {
  const players = [
    { id: "a", name: "Ana" },
    { id: "b", name: "Bruno" },
  ];

  it("acepta una caja por jugador, incluida la de cero", () => {
    expect(
      validateCashOuts(players, [
        { playerId: "a", amountCents: 0 },
        { playerId: "b", amountCents: 100 },
      ]),
    ).toBeNull();
  });

  it("se\u00f1ala al jugador que no tiene caja", () => {
    const error = validateCashOuts(players, [{ playerId: "a", amountCents: 100 }]);
    expect(error?.code).toBe("cashOutMissing");
    expect(error?.params?.player).toBe("Bruno");
  });

  it("rechaza importes nulos, negativos o no enteros", () => {
    for (const bad of [null, -1, 10.7, Number.NaN]) {
      const error = validateCashOuts(players, [
        { playerId: "a", amountCents: bad },
        { playerId: "b", amountCents: 100 },
      ]);
      expect(error?.code, `caja ${String(bad)}`).toBe("cashOutInvalid");
      expect(error?.params?.player).toBe("Ana");
    }
  });

  it("rechaza una caja de un jugador que no esta\u0301 en la sesio\u0301n", () => {
    const error = validateCashOuts(players, [
      { playerId: "a", amountCents: 0 },
      { playerId: "b", amountCents: 0 },
      { playerId: "z", amountCents: 500 },
    ]);
    expect(error?.code).toBe("cashOutInvalid");
  });

  it("rechaza dos cajas para el mismo jugador", () => {
    const error = validateCashOuts(players, [
      { playerId: "a", amountCents: 0 },
      { playerId: "a", amountCents: 0 },
      { playerId: "b", amountCents: 0 },
    ]);
    expect(error?.code).toBe("cashOutInvalid");
    expect(error?.params?.player).toBe("Ana");
  });
});

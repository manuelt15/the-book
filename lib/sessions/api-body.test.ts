import { describe, expect, it } from "vitest";
import { readCashouts, readPlayers, readText } from "./api-body";

describe("api-body", () => {
  it("lee un texto y convierte en vacío lo que no lo es", () => {
    expect(readText("Ana")).toBe("Ana");
    expect(readText(5)).toBe("");
    expect(readText(null)).toBe("");
  });

  it("lee jugadores y deja los importes mal escritos en null", () => {
    expect(readPlayers([{ name: "Ana", buyIn: "20" }, { name: "Bruno", buyIn: "x" }])).toEqual([
      { name: "Ana", buyInCents: 2000 },
      { name: "Bruno", buyInCents: null },
    ]);
  });

  it("no revienta con un cuerpo que no es una lista", () => {
    expect(readPlayers(null)).toEqual([]);
    expect(readPlayers("Ana")).toEqual([]);
    expect(readPlayers([null, 3, {}])).toEqual([
      { name: "", buyInCents: null },
      { name: "", buyInCents: null },
      { name: "", buyInCents: null },
    ]);
  });

  it("lee cajas y descarta las que no son importes", () => {
    expect(readCashouts([{ playerId: "p1", amount: "0" }, { playerId: "p2" }])).toEqual([
      { playerId: "p1", amountCents: 0 },
      { playerId: "p2", amountCents: null },
    ]);
    expect(readCashouts(undefined)).toEqual([]);
  });
});

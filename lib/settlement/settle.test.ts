import { describe, expect, it } from "vitest";
import { settle, type Transfer } from "./settle";

/** Ordena las transferencias para comparar sin depender del orden de salida. */
function orden(transfers: Transfer[]): Transfer[] {
  return [...transfers].sort((a, b) => {
    if (a.from !== b.from) return a.from < b.from ? -1 : 1;
    if (a.to !== b.to) return a.to < b.to ? -1 : 1;
    return a.cents - b.cents;
  });
}

describe("settle", () => {
  it("D2: tres jugadores se liquidan con dos transferencias", () => {
    const result = settle([
      { player: "Ana", cents: 1000 },
      { player: "Bruno", cents: -400 },
      { player: "Carla", cents: -600 },
    ]);

    expect(orden(result)).toEqual([
      { from: "Bruno", to: "Ana", cents: 400 },
      { from: "Carla", to: "Ana", cents: 600 },
    ]);
    expect(result).toHaveLength(2);
  });

  it("D2: cuatro jugadores se liquidan con dos transferencias", () => {
    const result = settle([
      { player: "Ana", cents: 700 },
      { player: "Bruno", cents: 300 },
      { player: "Carla", cents: -700 },
      { player: "Diego", cents: -300 },
    ]);

    expect(orden(result)).toEqual([
      { from: "Carla", to: "Ana", cents: 700 },
      { from: "Diego", to: "Bruno", cents: 300 },
    ]);
    expect(result).toHaveLength(2);
  });

  it("D2: siete jugadores se liquidan con cuatro transferencias", () => {
    // El glotón sobre el conjunto entero daría cinco. El mínimo es cuatro porque
    // Bruno y Elena forman un bloque de suma cero aparte.
    const result = settle([
      { player: "Ana", cents: -1000 },
      { player: "Bruno", cents: -800 },
      { player: "Carla", cents: -600 },
      { player: "Diego", cents: 900 },
      { player: "Elena", cents: 800 },
      { player: "Fermín", cents: 700 },
      { player: "Gala", cents: 0 },
    ]);

    expect(orden(result)).toEqual([
      { from: "Ana", to: "Diego", cents: 900 },
      { from: "Ana", to: "Fermín", cents: 100 },
      { from: "Bruno", to: "Elena", cents: 800 },
      { from: "Carla", to: "Fermín", cents: 600 },
    ]);
    expect(result).toHaveLength(4);
  });

  it("todos a cero no genera ninguna transferencia", () => {
    expect(
      settle([
        { player: "Ana", cents: 0 },
        { player: "Bruno", cents: 0 },
      ]),
    ).toEqual([]);
  });

  it("un solo deudor y un solo acreedor se liquidan con una transferencia", () => {
    expect(
      settle([
        { player: "Ana", cents: 1000 },
        { player: "Bruno", cents: -1000 },
      ]),
    ).toEqual([{ from: "Bruno", to: "Ana", cents: 1000 }]);
  });

  it("rechaza saldos que no suman cero y dice cuánto falta", () => {
    expect(() =>
      settle([
        { player: "Ana", cents: 999 },
        { player: "Bruno", cents: -1000 },
      ]),
    ).toThrow("Los saldos no suman cero: falta 1 céntimo.");
  });

  it("rechaza importes que no son céntimos enteros", () => {
    expect(() =>
      settle([
        { player: "Ana", cents: 1000.5 },
        { player: "Bruno", cents: -1000.5 },
      ]),
    ).toThrow("El saldo de Ana no está en céntimos enteros: 1000.5.");
  });

  it("rechaza jugadores repetidos", () => {
    expect(() =>
      settle([
        { player: "Ana", cents: 1000 },
        { player: "Ana", cents: -1000 },
      ]),
    ).toThrow("Jugador repetido: Ana.");
  });
});

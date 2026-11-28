import { describe, expect, it } from "vitest";
import { dict } from "./dictionary";
import { dateParts, eyebrow, playersTitle } from "./home";

describe("eyebrow de la portada", () => {
  it("el día de la semana sale de la fecha: 2026-11-21 fue sábado", () => {
    expect(eyebrow(dict("en"), "2026-11-21", "Malasaña")).toBe(
      "Saturday 21 Nov 2026 · Malasaña",
    );
    expect(eyebrow(dict("es"), "2026-11-21", "Malasaña")).toBe(
      "sábado 21 nov 2026 · Malasaña",
    );
  });

  it("no se desplaza un día con la zona horaria ni con el cambio de hora", () => {
    // Si se construyera con hora local, en UTC-11 el 2026-11-21 seguiría siendo viernes.
    expect(dateParts("2026-11-21")).toEqual({
      year: 2026,
      monthIndex: 10,
      day: 21,
      weekdayIndex: 5,
    });
    // Domingo de cambio de hora en Europa: sigue siendo el 29 y domingo.
    expect(eyebrow(dict("es"), "2026-03-29", "Malasaña")).toBe(
      "domingo 29 mar 2026 · Malasaña",
    );
    // 1 de enero de 2026, jueves, y sin cero delante en el día.
    expect(eyebrow(dict("en"), "2026-01-01", "Malasaña")).toBe(
      "Thursday 1 Jan 2026 · Malasaña",
    );
    // 31 de diciembre, último día del año: no se pasa al año siguiente.
    expect(dateParts("2026-12-31")).toEqual({
      year: 2026,
      monthIndex: 11,
      day: 31,
      weekdayIndex: 3,
    });
  });
});

describe("titular de la portada", () => {
  it("el número de jugadores sale de los datos, no de la copia", () => {
    expect(playersTitle(dict("en"), 5)).toBe("5 players. One pot. Nothing missing.");
    expect(playersTitle(dict("es"), 5)).toBe("5 jugadores. Un bote. Nada fuera.");
    expect(playersTitle(dict("en"), 7)).toBe("7 players. One pot. Nothing missing.");
    expect(playersTitle(dict("es"), 7)).toBe("7 jugadores. Un bote. Nada fuera.");
  });
});

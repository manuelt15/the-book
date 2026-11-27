import { describe, expect, it } from "vitest";
import {
  addDays,
  calendarKeyAction,
  formatIsoForDisplay,
  monthGrid,
  parseIso,
  shiftMonth,
  toIso,
  todayIso,
  weekdayIndex,
} from "./calendar";

describe("fechas", () => {
  it("lee y escribe YYYY-MM-DD", () => {
    expect(toIso({ year: 2026, month: 11, day: 21 })).toBe("2026-11-21");
    expect(parseIso("2026-11-21")).toEqual({ year: 2026, month: 11, day: 21 });
  });

  it("rechaza las fechas que no existen", () => {
    expect(parseIso("2026-02-30")).toBeNull();
    expect(parseIso("2026-13-01")).toBeNull();
    expect(parseIso("21/11/2026")).toBeNull();
  });

  it("acepta el 29 de febrero de un año bisiesto y lo rechaza en los demás", () => {
    expect(parseIso("2024-02-29")).not.toBeNull();
    expect(parseIso("2026-02-29")).toBeNull();
  });

  it("la semana empieza en lunes", () => {
    expect(weekdayIndex("2026-11-16")).toBe(0);
    expect(weekdayIndex("2026-11-22")).toBe(6);
  });

  it("suma días cruzando meses y años", () => {
    expect(addDays("2026-11-30", 1)).toBe("2026-12-01");
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
  });

  it("cambia de mes conservando el día cuando el mes lo tiene", () => {
    expect(shiftMonth("2026-01-31", 1)).toBe("2026-02-28");
    expect(shiftMonth("2026-03-15", -1)).toBe("2026-02-15");
    expect(shiftMonth("2026-12-10", 1)).toBe("2027-01-10");
  });

  it("el hoy es la fecha local de quien mira", () => {
    expect(todayIso(new Date(2026, 10, 21, 12, 0, 0))).toBe("2026-11-21");
  });
});

describe("monthGrid", () => {
  it("devuelve seis semanas de lunes a domingo", () => {
    const weeks = monthGrid({ year: 2026, month: 11 });
    expect(weeks).toHaveLength(6);
    expect(weeks[0]).toHaveLength(7);
    expect(weeks[0][0]).toBeNull();
    expect(weeks.flat()).toContain("2026-11-01");
    expect(weeks.flat()).toContain("2026-11-30");
  });

  it("el primer día del mes cae en su columna", () => {
    const weeks = monthGrid({ year: 2026, month: 11 });
    const first = weeks.flat().indexOf("2026-11-01");
    // 1 de noviembre de 2026 es domingo: la última columna.
    expect(first % 7).toBe(6);
  });
});

describe("calendarKeyAction", () => {
  it("las flechas mueven el día", () => {
    expect(calendarKeyAction("ArrowLeft", "2026-11-21")).toBe("2026-11-20");
    expect(calendarKeyAction("ArrowRight", "2026-11-21")).toBe("2026-11-22");
    expect(calendarKeyAction("ArrowUp", "2026-11-21")).toBe("2026-11-14");
    expect(calendarKeyAction("ArrowDown", "2026-11-21")).toBe("2026-11-28");
  });

  it("Inicio y Fin llevan a los extremos de la semana", () => {
    expect(calendarKeyAction("Home", "2026-11-21")).toBe("2026-11-16");
    expect(calendarKeyAction("End", "2026-11-21")).toBe("2026-11-22");
  });

  it("Re Pág y Av Pág cambian de mes", () => {
    expect(calendarKeyAction("PageUp", "2026-11-21")).toBe("2026-10-21");
    expect(calendarKeyAction("PageDown", "2026-11-21")).toBe("2026-12-21");
  });

  it("ignora las demás teclas", () => {
    expect(calendarKeyAction("a", "2026-11-21")).toBeNull();
  });
});

describe("formatIsoForDisplay", () => {
  it("escribe la fecha en el idioma de la pantalla", () => {
    expect(formatIsoForDisplay("2026-11-21", "es")).toBe("21 de noviembre de 2026");
    expect(formatIsoForDisplay("2026-11-21", "en")).toBe("21 November 2026");
  });
});

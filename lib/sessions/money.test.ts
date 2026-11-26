import { describe, expect, it } from "vitest";
import { formatCents, parseAmountToCents } from "./money";

describe("parseAmountToCents", () => {
  it("lee un importe sin decimales en e\u0301ntimos enteros", () => {
    expect(parseAmountToCents("20")).toBe(2000);
    expect(parseAmountToCents("0")).toBe(0);
  });

  it("acepta coma y punto como separador decimal", () => {
    expect(parseAmountToCents("20,5")).toBe(2050);
    expect(parseAmountToCents("20.55")).toBe(2055);
    expect(parseAmountToCents(" 12,34 ")).toBe(1234);
  });

  it("rechaza ma\u0301s de dos decimales, que no son ce\u0301ntimos enteros", () => {
    expect(parseAmountToCents("12,345")).toBeNull();
    expect(parseAmountToCents("0.005")).toBeNull();
  });

  it("rechaza negativos, vaci\u0301os, ceros a la izquierda y separadores de miles", () => {
    expect(parseAmountToCents("-12")).toBeNull();
    expect(parseAmountToCents("")).toBeNull();
    expect(parseAmountToCents("   ")).toBeNull();
    expect(parseAmountToCents("abc")).toBeNull();
    expect(parseAmountToCents("1.234,56")).toBeNull();
    expect(parseAmountToCents("12,")).toBeNull();
    expect(parseAmountToCents(",5")).toBeNull();
    expect(parseAmountToCents("1e3")).toBeNull();
  });
});

describe("formatCents", () => {
  it("escribe el importe con dos decimales en cada idioma", () => {
    expect(formatCents(1234, "en")).toBe("12.34");
    expect(formatCents(1234, "es")).toBe("12,34");
    expect(formatCents(0, "en")).toBe("0.00");
    // El español no separa los miles de cuatro cifras: 1000,00 y no 1.000,00.
    expect(formatCents(100000, "es")).toBe("1000,00");
    expect(formatCents(1000000, "es")).toBe("10.000,00");
  });
});

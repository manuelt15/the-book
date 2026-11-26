import { describe, expect, it } from "vitest";
import { dictionaries, isLocale, DEFAULT_LOCALE, LOCALES } from "./dictionary";

/** Aplana un diccionario a rutas: nav.signOut, home.metrics.players, ... */
function keys(value: unknown, prefix = ""): string[] {
  if (typeof value !== "object" || value === null) return [prefix];
  return Object.entries(value as Record<string, unknown>).flatMap(([k, v]) =>
    keys(v, prefix ? `${prefix}.${k}` : k),
  );
}

describe("dictionary", () => {
  it("inglés y español tienen exactamente las mismas claves", () => {
    const en = keys(dictionaries.en).sort();
    const es = keys(dictionaries.es).sort();
    expect(es).toEqual(en);
  });

  it("ninguna cadena está vacía en ningún idioma", () => {
    for (const locale of LOCALES) {
      for (const path of keys(dictionaries[locale])) {
        const value = path
          .split(".")
          .reduce<unknown>((acc, part) => (acc as Record<string, unknown>)[part], dictionaries[locale]);
        expect(String(value).trim(), `${locale} · ${path}`).not.toBe("");
      }
    }
  });

  it("el idioma por defecto es inglés y solo valen en y es", () => {
    expect(DEFAULT_LOCALE).toBe("en");
    expect(isLocale("es")).toBe(true);
    expect(isLocale("en")).toBe(true);
    expect(isLocale("fr")).toBe(false);
    expect(isLocale(undefined)).toBe(false);
  });

  it("los importes del mensaje de error llevan coma decimal en español", () => {
    expect(dictionaries.es.errors.potUnbalanced).toContain("1,50");
    expect(dictionaries.en.errors.potUnbalanced).toContain("1.50");
  });
});

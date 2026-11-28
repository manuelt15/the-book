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

  it("el texto del importe lo entiende un jugador, sin jerga de céntimos", () => {
    for (const locale of LOCALES) {
      for (const key of ["buyInInvalid", "rebuyInvalid", "cashOutInvalid"] as const) {
        const text = dictionaries[locale].errors[key];
        expect(text, `${locale} · ${key}`).not.toMatch(/cents/i);
        expect(text, `${locale} · ${key}`).not.toMatch(/céntimos/i);
        expect(text, `${locale} · ${key}`).toMatch(/two decimals|dos decimales/i);
      }
    }
  });

  it("el calendario tiene doce meses y siete días en los dos idiomas", () => {
    for (const locale of LOCALES) {
      expect(dictionaries[locale].calendar.months, locale).toHaveLength(12);
      expect(dictionaries[locale].calendar.weekdays, locale).toHaveLength(7);
      expect(dictionaries[locale].calendar.prevMonth.trim(), locale).not.toBe("");
      expect(dictionaries[locale].calendar.nextMonth.trim(), locale).not.toBe("");
    }
  });

  it("hay un aviso de éxito para cada acción", () => {
    for (const locale of LOCALES) {
      expect(dictionaries[locale].notice.sessionCreated.trim(), locale).not.toBe("");
      expect(dictionaries[locale].notice.rebuyAdded.trim(), locale).not.toBe("");
      expect(dictionaries[locale].notice.sessionClosed.trim(), locale).not.toBe("");
      expect(dictionaries[locale].notice.sessionDeleted.trim(), locale).not.toBe("");
    }
  });

  it("el titular y el eyebrow no llevan escritos a mano el número ni el día", () => {
    for (const locale of LOCALES) {
      expect(dictionaries[locale].home.title, locale).toContain("{count}");
      expect(dictionaries[locale].home.title, locale).not.toMatch(/\d/);
      expect(dictionaries[locale].home.eyebrow, locale).toContain("{weekday}");
      expect(dictionaries[locale].home.eyebrow, locale).not.toMatch(/\d/);
    }
  });

  it("el título de la pestaña cambia de idioma y deja en inglés solo el nombre", () => {
    expect(dictionaries.en.meta.title).toBe("The Book · session ledger");
    expect(dictionaries.es.meta.title).toBe("The Book · libro de sesiones");
    expect(dictionaries.es.meta.title).not.toContain("session ledger");
  });

  it("no aparece la palabra «cargando» en ningún texto de la app", () => {
    for (const locale of LOCALES) {
      for (const [path, value] of Object.entries(dictionaries[locale])) {
        expect(String(JSON.stringify(value)), `${locale} · ${path}`).not.toMatch(
          /cargando|loading/i,
        );
      }
    }
  });
});

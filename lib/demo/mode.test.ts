import { afterEach, describe, expect, it, vi } from "vitest";
import { appMode, resolveAppMode } from "./mode";

/**
 * La matriz de modos es lo que impide que la demo sustituya a la app real sin querer: con las dos
 * variables puestas siempre se va a Supabase, y en producción sin configuración nunca se finge.
 */
describe("resolveAppMode", () => {
  const url = "https://project.supabase.co";
  const anonKey = "anon-key";

  it("sin configuración y fuera de producción arranca en demo", () => {
    expect(resolveAppMode({ url: undefined, anonKey: undefined, production: false })).toBe("demo");
  });

  it("con las dos variables siempre es Supabase, también en producción", () => {
    expect(resolveAppMode({ url, anonKey, production: false })).toBe("supabase");
    expect(resolveAppMode({ url, anonKey, production: true })).toBe("supabase");
  });

  it("en producción sin configuración avisa en vez de fingir una demo", () => {
    expect(resolveAppMode({ url: undefined, anonKey: undefined, production: true })).toBe(
      "misconfigured",
    );
  });

  it("media configuración no es configuración: falta la clave o la URL", () => {
    expect(resolveAppMode({ url, anonKey: undefined, production: false })).toBe("demo");
    expect(resolveAppMode({ url: undefined, anonKey, production: false })).toBe("demo");
    expect(resolveAppMode({ url, anonKey: undefined, production: true })).toBe("misconfigured");
  });

  it("una variable en blanco cuenta como ausente", () => {
    expect(resolveAppMode({ url: "  ", anonKey, production: false })).toBe("demo");
    expect(resolveAppMode({ url, anonKey: " ", production: true })).toBe("misconfigured");
  });
});

describe("appMode", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("lee las variables del entorno, no una constante", () => {
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    vi.stubEnv("NODE_ENV", "development");
    expect(appMode()).toBe("demo");

    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "https://project.supabase.co");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "anon-key");
    expect(appMode()).toBe("supabase");

    vi.stubEnv("NEXT_PUBLIC_SUPABASE_URL", "");
    vi.stubEnv("NEXT_PUBLIC_SUPABASE_ANON_KEY", "");
    vi.stubEnv("NODE_ENV", "production");
    expect(appMode()).toBe("misconfigured");
  });
});

import { cookies } from "next/headers";
import { DEFAULT_LOCALE, LOCALE_COOKIE, dict, isLocale, type Locale } from "./dictionary";

/** Idioma de la sesión: cookie `lang`, inglés si no hay nada o el valor no vale. */
export async function getLocale(): Promise<Locale> {
  const store = await cookies();
  const value = store.get(LOCALE_COOKIE)?.value;
  return isLocale(value) ? value : DEFAULT_LOCALE;
}

export { dict };
export type { Locale };

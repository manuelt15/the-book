import type { PotCheck } from "@/lib/settlement/pot";
import { dict, type Locale } from "@/lib/i18n/dictionary";
import type { SessionError } from "./errors";
import { formatCents } from "./money";

/** Rellena una plantilla del diccionario: "{player} appears twice." */
export function fill(template: string, values: Record<string, string>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => values[key] ?? match);
}

/** El texto del error en el idioma de la pantalla. Los importes se formatean aquí. */
export function errorText(error: SessionError, locale: Locale): string {
  const values: Record<string, string> = {};
  if (error.params?.player !== undefined) values.player = error.params.player;
  if (error.params?.amountCents !== undefined) {
    values.amount = formatCents(error.params.amountCents, locale);
  }
  return fill(dict(locale).errors[error.code], values);
}

/** D4: el mensaje exacto de una caja descuadrada, o null si cuadra al céntimo. */
export function potMessage(check: PotCheck, locale: Locale): string | null {
  if (check.balanced) return null;
  return errorText(
    {
      code: check.differenceCents > 0 ? "potShort" : "potOver",
      params: { amountCents: Math.abs(check.differenceCents) },
    },
    locale,
  );
}

import type { Locale } from "@/lib/i18n/dictionary";

/** Un importe escrito a mano: céntimos enteros, sin separadores de miles. */
const AMOUNT = /^(\d{1,9})(?:[.,](\d{1,2}))?$/;

/**
 * Lee un importe en euros y devuelve céntimos enteros (D1). Acepta coma o punto decimal.
 * Devuelve null si no es un importe exacto en céntimos: negativos, más de dos decimales,
 * separadores de miles o texto suelto. El cero se lee, pero cada formulario decide si vale.
 */
export function parseAmountToCents(raw: string): number | null {
  const match = AMOUNT.exec(raw.trim());
  if (!match) return null;

  const euros = Number(match[1]);
  const fraction = (match[2] ?? "").padEnd(2, "0");
  const cents = euros * 100 + Number(fraction);
  return Number.isSafeInteger(cents) ? cents : null;
}

/** El mismo importe a texto, con dos decimales y el separador del idioma de la pantalla. */
export function formatCents(cents: number, locale: Locale): string {
  return (cents / 100).toLocaleString(locale === "es" ? "es-ES" : "en-GB", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
}

import type { ErrorKey } from "@/lib/i18n/dictionary";

/**
 * Un fallo de una pantalla de sesiones. Viaja del servidor como código y parámetros, nunca
 * como texto: el texto lo pone el diccionario en el idioma que tenga la cookie (D6, D11).
 */
export interface SessionError {
  code: ErrorKey;
  params?: {
    player?: string;
    /** Importe de la diferencia del bote. Se formatea en el idioma de la pantalla. */
    amountCents?: number;
  };
}

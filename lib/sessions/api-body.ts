import type { CashOutInput, PlayerInput } from "./store";
import { parseAmountToCents } from "./money";

/**
 * Lectura defensiva del cuerpo JSON de la API. Nada de lo que llega se da por bueno: un campo
 * que no es texto se convierte en vacío y la validación del servicio lo rechaza con su mensaje.
 */

export function readText(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function readRecord(value: unknown): Record<string, unknown> {
  return value !== null && typeof value === "object" ? (value as Record<string, unknown>) : {};
}

export function readPlayers(value: unknown): PlayerInput[] {
  if (!Array.isArray(value)) return [];

  return value.map((item) => {
    const record = readRecord(item);
    return {
      name: readText(record.name),
      buyInCents: parseAmountToCents(readText(record.buyIn)),
    };
  });
}

export function readCashouts(value: unknown): CashOutInput[] {
  if (!Array.isArray(value)) return [];

  return value.map((item) => {
    const record = readRecord(item);
    return {
      playerId: readText(record.playerId),
      amountCents: parseAmountToCents(readText(record.amount)),
    };
  });
}

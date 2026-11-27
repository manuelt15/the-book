/**
 * Calendario propio: fechas en `YYYY-MM-DD`, sin el selector de fecha del navegador ni el
 * calendario del sistema. Aquí vive todo el cálculo, sin React, para poder probarlo sin
 * navegador.
 */

export type IsoParts = { year: number; month: number; day: number };

/** Descompone un `YYYY-MM-DD`. Devuelve null si no es una fecha real. */
export function parseIso(iso: string): IsoParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12) return null;
  if (day < 1 || day > daysInMonth(year, month)) return null;
  return { year, month, day };
}

/** Las partes de una fecha en `YYYY-MM-DD`. */
export function toIso({ year, month, day }: IsoParts): string {
  return `${String(year).padStart(4, "0")}-${String(month).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
}

/** Días del mes, con los años bisiestos en su sitio. */
export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** El día de la semana de una fecha, con la semana empezando en lunes: 0 es lunes. */
export function weekdayIndex(iso: string): number {
  const parts = parseIso(iso);
  if (!parts) return 0;
  const day = new Date(Date.UTC(parts.year, parts.month - 1, parts.day)).getUTCDay();
  return (day + 6) % 7;
}

/** Un mes y año, con el mes en 1..12. */
export type YearMonth = { year: number; month: number };

/** Suma meses a un mes, cruzando los años. */
export function addMonths({ year, month }: YearMonth, delta: number): YearMonth {
  const zeroBased = year * 12 + (month - 1) + delta;
  return { year: Math.floor(zeroBased / 12), month: (((zeroBased % 12) + 12) % 12) + 1 };
}

/**
 * Las seis semanas del mes en una rejilla de lunes a domingo. Los huecos de otros meses
 * vienen como null, para que el ancho no baile de un mes a otro.
 */
export function monthGrid({ year, month }: YearMonth): (string | null)[][] {
  const first = toIso({ year, month, day: 1 });
  const leading = weekdayIndex(first);
  const total = daysInMonth(year, month);
  const cells: (string | null)[] = [];

  for (let i = 0; i < leading; i += 1) cells.push(null);
  for (let day = 1; day <= total; day += 1) cells.push(toIso({ year, month, day }));
  while (cells.length % 7 !== 0) cells.push(null);
  while (cells.length < 42) cells.push(null);

  const weeks: (string | null)[][] = [];
  for (let i = 0; i < cells.length; i += 7) weeks.push(cells.slice(i, i + 7));
  return weeks;
}

/** La fecha de hoy en el huso local de quien mira. */
export function todayIso(now: Date = new Date()): string {
  return toIso({
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  });
}

/** Suma días a una fecha. */
export function addDays(iso: string, days: number): string {
  const parts = parseIso(iso);
  if (!parts) return iso;
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + days));
  return toIso({
    year: date.getUTCFullYear(),
    month: date.getUTCMonth() + 1,
    day: date.getUTCDate(),
  });
}

/**
 * Qué fecha se elige con cada tecla del calendario. Las flechas mueven el día, Inicio y Fin
 * llevan a los extremos de la semana, y Re Pág y Av Pág cambian de mes.
 */
export function calendarKeyAction(key: string, focusedIso: string): string | null {
  switch (key) {
    case "ArrowLeft":
      return addDays(focusedIso, -1);
    case "ArrowRight":
      return addDays(focusedIso, 1);
    case "ArrowUp":
      return addDays(focusedIso, -7);
    case "ArrowDown":
      return addDays(focusedIso, 7);
    case "Home":
      return addDays(focusedIso, -weekdayIndex(focusedIso));
    case "End":
      return addDays(focusedIso, 6 - weekdayIndex(focusedIso));
    case "PageUp":
      return shiftMonth(focusedIso, -1);
    case "PageDown":
      return shiftMonth(focusedIso, 1);
    default:
      return null;
  }
}

/** Cambia de mes una fecha, conservando el día cuando el mes lo tiene. */
export function shiftMonth(iso: string, delta: number): string {
  const parts = parseIso(iso);
  if (!parts) return iso;
  const target = addMonths({ year: parts.year, month: parts.month }, delta);
  const day = Math.min(parts.day, daysInMonth(target.year, target.month));
  return toIso({ year: target.year, month: target.month, day });
}

/** La fecha escrita como la ve el jugador: "21 de noviembre de 2026" / "21 November 2026". */
export function formatIsoForDisplay(iso: string, locale: "en" | "es"): string {
  const parts = parseIso(iso);
  if (!parts) return iso;
  const date = new Date(Date.UTC(parts.year, parts.month - 1, parts.day));
  return new Intl.DateTimeFormat(locale === "es" ? "es-ES" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

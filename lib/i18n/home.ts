import type { Dict } from "./dictionary";
import { fill } from "@/lib/sessions/messages";

/** Una fecha ISO (`YYYY-MM-DD`) sin hora, leída en UTC: el huso no la desplaza un día. */
export interface DateParts {
  year: number;
  /** 0 = enero. */
  monthIndex: number;
  day: number;
  /** 0 = lunes, el mismo orden que `calendar.weekdays`. */
  weekdayIndex: number;
}

export function dateParts(isoDate: string): DateParts {
  const [year, month, day] = isoDate.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return {
    year,
    monthIndex: month - 1,
    day,
    // getUTCDay() da 0 = domingo; el diccionario empieza en lunes.
    weekdayIndex: (utc.getUTCDay() + 6) % 7,
  };
}

/** El eyebrow de la portada. El día de la semana sale de la fecha, no de una cadena escrita. */
export function eyebrow(t: Dict, isoDate: string, place: string): string {
  const { year, monthIndex, day, weekdayIndex } = dateParts(isoDate);
  return fill(t.home.eyebrow, {
    weekday: t.home.weekdays[weekdayIndex],
    day: String(day),
    month: t.home.monthsShort[monthIndex],
    year: String(year),
    place,
  });
}

/** El titular de la portada: el número de jugadores sale de los datos de la muestra. */
export function playersTitle(t: Dict, players: number): string {
  return fill(t.home.title, { count: String(players) });
}

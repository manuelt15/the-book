export type Locale = "en" | "es";

export const LOCALES: Locale[] = ["en", "es"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "lang";

/** Inglés por defecto; español con el interruptor de la cabecera. */
export function isLocale(value: string | undefined | null): value is Locale {
  return value === "en" || value === "es";
}

type Dict = {
  nav: { sessions: string; signOut: string; language: string };
  home: {
    eyebrow: string;
    title: string;
    lead: string;
    primary: string;
    secondary: string;
    metrics: { players: string; potIn: string; potOut: string; transfers: string };
    lastSession: string;
    statusOpen: string;
    statusClosed: string;
    settle: string;
    settleNote: string;
    close: string;
    cashOut: string;
    closeCta: string;
    cancel: string;
    empty: { title: string; line: string; cta: string };
  };
  table: { player: string; buyIns: string; rebuys: string; in: string; out: string; net: string };
  errors: { potUnbalanced: string };
};

export const dictionaries: Record<Locale, Dict> = {
  en: {
    nav: { sessions: "Sessions", signOut: "Sign out", language: "Language" },
    home: {
      eyebrow: "THURSDAY 21 NOV 2026 · MALASAÑA",
      title: "Six players. One pot. Nothing missing.",
      lead: "Buy-ins go in one side, cash-outs come out the other. The session only closes when both totals match to the cent.",
      primary: "Open tonight's session",
      secondary: "Add a rebuy",
      metrics: { players: "players", potIn: "pot in", potOut: "pot out", transfers: "transfers" },
      lastSession: "Last session",
      statusOpen: "Open",
      statusClosed: "Closed",
      settle: "Settle up",
      settleNote: "Two transfers, no more",
      close: "Close the session",
      cashOut: "Ana's cash-out",
      closeCta: "Close session",
      cancel: "Cancel",
      empty: {
        title: "No sessions yet.",
        line: "The first one is the one you remember.",
        cta: "Open the first one",
      },
    },
    table: { player: "Player", buyIns: "Buy-ins", rebuys: "Rebuys", in: "In", out: "Out", net: "Net" },
    errors: { potUnbalanced: "The pot does not balance: 1.50 missing." },
  },
  es: {
    nav: { sessions: "Sesiones", signOut: "Salir", language: "Idioma" },
    home: {
      eyebrow: "JUEVES 21 NOV 2026 · MALASAÑA",
      title: "Seis jugadores. Un bote. Nada fuera.",
      lead: "Los buy-ins entran por un lado y las cajas salen por el otro. La sesión solo se cierra cuando los dos totales cuadran al céntimo.",
      primary: "Abrir la sesión de hoy",
      secondary: "Añadir recompra",
      metrics: { players: "jugadores", potIn: "entra", potOut: "sale", transfers: "transferencias" },
      lastSession: "Última sesión",
      statusOpen: "Abierta",
      statusClosed: "Cerrada",
      settle: "Liquidar",
      settleNote: "Dos transferencias y ninguna más",
      close: "Cerrar la sesión",
      cashOut: "Caja de Ana",
      closeCta: "Cerrar sesión",
      cancel: "Cancelar",
      empty: {
        title: "Todavía no hay sesiones.",
        line: "La primera es la que se recuerda.",
        cta: "Abrir la primera",
      },
    },
    table: { player: "Jugador", buyIns: "Buy-ins", rebuys: "Recompras", in: "Entra", out: "Sale", net: "Neto" },
    errors: { potUnbalanced: "La caja no cuadra: faltan 1,50." },
  },
};

export function dict(locale: Locale): Dict {
  return dictionaries[locale];
}

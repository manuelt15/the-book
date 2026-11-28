export type Locale = "en" | "es";

export const LOCALES: Locale[] = ["en", "es"];
export const DEFAULT_LOCALE: Locale = "en";
export const LOCALE_COOKIE = "lang";

/** Inglés por defecto; español con el interruptor de la cabecera. */
export function isLocale(value: string | undefined | null): value is Locale {
  return value === "en" || value === "es";
}

type Dict = {
  nav: { sessions: string; newSession: string; signIn: string; signOut: string; language: string };
  /** Título de la pestaña del navegador: el nombre del producto y el libro, en cada idioma. */
  meta: { title: string };
  auth: {
    eyebrow: string;
    title: string;
    lead: string;
    email: string;
    password: string;
    submit: string;
  };
  home: {
    /** Plantilla del eyebrow: `{weekday}`, `{day}`, `{month}`, `{year}`, `{place}`. */
    eyebrow: string;
    /** Días completos, de lunes a domingo, como `calendar.weekdays`. */
    weekdays: string[];
    /** Meses abreviados, de enero a diciembre: el eyebrow no lleva el nombre entero. */
    monthsShort: string[];
    /** Plantilla del titular: `{count}` sale de los jugadores de la muestra. */
    title: string;
    lead: string;
    logoTagline: string;
    footer: string;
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
  sessions: {
    eyebrow: string;
    title: string;
    lead: string;
    newSession: string;
    emptyTitle: string;
    emptyLine: string;
    players: string;
    potIn: string;
    statusOpen: string;
    statusClosed: string;
    open: string;
  };
  /** Aviso de la demo: datos ficticios en memoria y sin login. */
  demo: {
    badge: string;
    line: string;
  };
  /** Pantalla de un despliegue de producción sin configuración de Supabase. */
  config: {
    eyebrow: string;
    title: string;
    line: string;
  };
  form: {
    title: string;
    date: string;
    place: string;
    placePlaceholder: string;
    player: string;
    playerPlaceholder: string;
    buyIn: string;
    addPlayer: string;
    removePlayer: string;
    submit: string;
    cancel: string;
  };
  session: {
    back: string;
    statusOpen: string;
    statusClosed: string;
    players: string;
    potIn: string;
    potOut: string;
    potPending: string;
    addRebuy: string;
    rebuyFor: string;
    rebuyAmount: string;
    rebuyCta: string;
    rebuyClosed: string;
    closeTitle: string;
    closeLead: string;
    cashOut: string;
    closeCta: string;
    closedNote: string;
    settleTitle: string;
    settleNote: string;
    settleEmpty: string;
    transfer: string;
    deleteTitle: string;
    deleteLead: string;
    deleteCta: string;
    deleteConfirm: string;
    cancel: string;
    notFoundTitle: string;
    notFoundLine: string;
  };
  table: { player: string; buyIns: string; rebuys: string; in: string; out: string; net: string };
  /** Avisos de éxito: una acción que sale bien también dice algo. */
  notice: {
    sessionCreated: string;
    rebuyAdded: string;
    sessionClosed: string;
    sessionDeleted: string;
  };
  /** Textos del calendario propio, en el idioma de la pantalla. */
  calendar: {
    months: string[];
    weekdays: string[];
    prevMonth: string;
    nextMonth: string;
    choose: string;
    chosen: string;
  };
  errors: {
    potUnbalanced: string;
    potShort: string;
    potOver: string;
    signIn: string;
    dateRequired: string;
    dateInvalid: string;
    placeRequired: string;
    playersRequired: string;
    tooManyPlayers: string;
    nameRequired: string;
    nameDuplicated: string;
    buyInInvalid: string;
    rebuyInvalid: string;
    cashOutMissing: string;
    cashOutInvalid: string;
    sessionNotFound: string;
    sessionClosed: string;
    alreadyClosed: string;
    playerNotFound: string;
    saveFailed: string;
    deleteFailed: string;
  };
};

/** Códigos de error del diccionario: cada uno tiene texto en los dos idiomas. */
export type ErrorKey = keyof Dict["errors"];
export type { Dict };

export const dictionaries: Record<Locale, Dict> = {
  en: {
    nav: {
      sessions: "Sessions",
      newSession: "New session",
      signIn: "Sign in",
      signOut: "Sign out",
      language: "Language",
    },
    meta: { title: "The Book · session ledger" },
    auth: {
      eyebrow: "SIGN IN",
      title: "The ledger is private.",
      lead: "One account and no sign-up. Every session is only visible to its owner.",
      email: "Email",
      password: "Password",
      submit: "Sign in",
    },
    home: {
      eyebrow: "{weekday} {day} {month} {year} · {place}",
      weekdays: [
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
        "Sunday",
      ],
      monthsShort: [
        "Jan",
        "Feb",
        "Mar",
        "Apr",
        "May",
        "Jun",
        "Jul",
        "Aug",
        "Sep",
        "Oct",
        "Nov",
        "Dec",
      ],
      title: "{count} players. One pot. Nothing missing.",
      lead: "Buy-ins go in one side, cash-outs come out the other. The session only closes when both totals match to the cent.",
      logoTagline: "/ session ledger",
      footer: "The Book · a session ledger for home games",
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
    sessions: {
      eyebrow: "SESSIONS",
      title: "Every session, settled.",
      lead: "Open ones take buy-ins and rebuys. Closed ones show who pays whom.",
      newSession: "New session",
      emptyTitle: "No sessions yet.",
      emptyLine: "The first one is the one you remember.",
      players: "players",
      potIn: "pot in",
      statusOpen: "Open",
      statusClosed: "Closed",
      open: "Open the session",
    },
    demo: {
      badge: "DEMO",
      line: "Fictional data kept in memory. Nothing is saved, and it resets when the server restarts.",
    },
    config: {
      eyebrow: "CONFIGURATION",
      title: "This deployment has no database settings.",
      line: "Set NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY in the environment and restart. Demo mode is off in production on purpose: there, a demo would pass for the real app.",
    },
    form: {
      title: "Open a session",
      date: "Date",
      place: "Place",
      placePlaceholder: "Malasaña",
      player: "Player",
      playerPlaceholder: "Name",
      buyIn: "Buy-in",
      addPlayer: "Add player",
      removePlayer: "Remove player",
      submit: "Open the session",
      cancel: "Cancel",
    },
    session: {
      back: "All sessions",
      statusOpen: "Open",
      statusClosed: "Closed",
      players: "players",
      potIn: "pot in",
      potOut: "pot out",
      potPending: "waiting for cash-outs",
      addRebuy: "Add a rebuy",
      rebuyFor: "Player",
      rebuyAmount: "Amount",
      rebuyCta: "Add rebuy",
      rebuyClosed: "The session is closed. Rebuys are no longer possible.",
      closeTitle: "Close the session",
      closeLead: "Every player's cash-out. The session only closes when the pot balances to the cent.",
      cashOut: "Cash-out",
      closeCta: "Close session",
      closedNote: "Session closed. Balances settled.",
      settleTitle: "Settle up",
      settleNote: "Minimum transfers",
      settleEmpty: "Nothing to settle.",
      transfer: "{from} to {to}",
      deleteTitle: "Delete the session?",
      deleteLead: "This deletes the session, its players, its buys and its cash-outs. The ledger goes back to where it was.",
      deleteCta: "Delete",
      deleteConfirm: "Delete session",
      cancel: "Cancel",
      notFoundTitle: "That session is not here.",
      notFoundLine: "It may have been deleted, or it belongs to another account.",
    },
    table: { player: "Player", buyIns: "Buy-ins", rebuys: "Rebuys", in: "In", out: "Out", net: "Net" },
    notice: {
      sessionCreated: "The session is open.",
      rebuyAdded: "The rebuy is in the book.",
      sessionClosed: "The session is closed. The balances are settled.",
      sessionDeleted: "The session is gone.",
    },
    calendar: {
      months: [
        "January",
        "February",
        "March",
        "April",
        "May",
        "June",
        "July",
        "August",
        "September",
        "October",
        "November",
        "December",
      ],
      weekdays: ["Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"],
      prevMonth: "Previous month",
      nextMonth: "Next month",
      choose: "Choose a date",
      chosen: "Date chosen",
    },
    errors: {
      potUnbalanced: "The pot does not balance: 1.50 missing.",
      potShort: "The pot does not balance: {amount} missing.",
      potOver: "The pot does not balance: {amount} over.",
      signIn: "That email and password do not match an account.",
      dateRequired: "A session needs a date.",
      dateInvalid: "That date does not exist.",
      placeRequired: "A session needs a place.",
      playersRequired: "A session needs at least one player.",
      tooManyPlayers: "Sixteen players is the limit for the exact settle.",
      nameRequired: "Every player needs a name.",
      nameDuplicated: "{player} appears twice.",
      buyInInvalid:
        "The buy-in for {player} is not valid. Write an amount above zero, with at most two decimals.",
      rebuyInvalid: "The rebuy is not valid. Write an amount above zero, with at most two decimals.",
      cashOutMissing: "{player} has no cash-out yet.",
      cashOutInvalid:
        "The cash-out for {player} is not valid. Write an amount above zero, with at most two decimals.",
      sessionNotFound: "That session does not exist.",
      sessionClosed: "The session is closed. No more rebuys.",
      alreadyClosed: "That session is already closed.",
      playerNotFound: "That player is not in this session.",
      saveFailed: "The change could not be saved. Nothing was left half done.",
      deleteFailed: "The session could not be deleted.",
    },
  },
  es: {
    nav: {
      sessions: "Sesiones",
      newSession: "Nueva sesión",
      signIn: "Entrar",
      signOut: "Salir",
      language: "Idioma",
    },
    meta: { title: "The Book · libro de sesiones" },
    auth: {
      eyebrow: "ENTRAR",
      title: "El libro es privado.",
      lead: "Una sola cuenta y sin registro. Cada sesión solo la ve su dueño.",
      email: "Correo",
      password: "Contraseña",
      submit: "Entrar",
    },
    home: {
      eyebrow: "{weekday} {day} {month} {year} · {place}",
      weekdays: [
        "lunes",
        "martes",
        "miércoles",
        "jueves",
        "viernes",
        "sábado",
        "domingo",
      ],
      monthsShort: [
        "ene",
        "feb",
        "mar",
        "abr",
        "may",
        "jun",
        "jul",
        "ago",
        "sep",
        "oct",
        "nov",
        "dic",
      ],
      title: "{count} jugadores. Un bote. Nada fuera.",
      lead: "Los buy-ins entran por un lado y las cajas salen por el otro. La sesión solo se cierra cuando los dos totales cuadran al céntimo.",
      logoTagline: "/ libro de sesiones",
      footer: "The Book · un libro de sesiones para partidas en casa",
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
    sessions: {
      eyebrow: "SESIONES",
      title: "Todas las sesiones, cuadradas.",
      lead: "Las abiertas admiten buy-ins y recompras. Las cerradas muestran quién paga a quién.",
      newSession: "Nueva sesión",
      emptyTitle: "Todavía no hay sesiones.",
      emptyLine: "La primera es la que se recuerda.",
      players: "jugadores",
      potIn: "entra",
      statusOpen: "Abierta",
      statusClosed: "Cerrada",
      open: "Abrir la sesión",
    },
    demo: {
      badge: "DEMO",
      line: "Datos ficticios en memoria. No se guarda nada y se reinicia al reiniciar el servidor.",
    },
    config: {
      eyebrow: "CONFIGURACIÓN",
      title: "Este despliegue no tiene la base de datos configurada.",
      line: "Define NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_ANON_KEY en el entorno y reinicia. El modo demo está apagado en producción a propósito: ahí una demo se confundiría con la app real.",
    },
    form: {
      title: "Abrir una sesión",
      date: "Fecha",
      place: "Lugar",
      placePlaceholder: "Malasaña",
      player: "Jugador",
      playerPlaceholder: "Nombre",
      buyIn: "Buy-in",
      addPlayer: "Añadir jugador",
      removePlayer: "Quitar jugador",
      submit: "Abrir la sesión",
      cancel: "Cancelar",
    },
    session: {
      back: "Todas las sesiones",
      statusOpen: "Abierta",
      statusClosed: "Cerrada",
      players: "jugadores",
      potIn: "entra",
      potOut: "sale",
      potPending: "faltan las cajas",
      addRebuy: "Añadir una recompra",
      rebuyFor: "Jugador",
      rebuyAmount: "Importe",
      rebuyCta: "Añadir recompra",
      rebuyClosed: "La sesión está cerrada. Ya no se admiten recompras.",
      closeTitle: "Cerrar la sesión",
      closeLead: "La caja de cada jugador. La sesión solo se cierra cuando el bote cuadra al céntimo.",
      cashOut: "Caja",
      closeCta: "Cerrar sesión",
      closedNote: "Sesión cerrada. Saldos liquidados.",
      settleTitle: "Liquidar",
      settleNote: "Transferencias mínimas",
      settleEmpty: "No hay nada que liquidar.",
      transfer: "{from} a {to}",
      deleteTitle: "¿Borrar la sesión?",
      deleteLead: "Esto borra la sesión, sus jugadores, sus compras y sus cajas. El libro vuelve a donde estaba.",
      deleteCta: "Borrar",
      deleteConfirm: "Borrar sesión",
      cancel: "Cancelar",
      notFoundTitle: "Esa sesión no está.",
      notFoundLine: "Puede que se haya borrado o que sea de otra cuenta.",
    },
    table: { player: "Jugador", buyIns: "Buy-ins", rebuys: "Recompras", in: "Entra", out: "Sale", net: "Neto" },
    notice: {
      sessionCreated: "La sesión está abierta.",
      rebuyAdded: "La recompra ya está en el libro.",
      sessionClosed: "La sesión está cerrada. Los saldos están liquidados.",
      sessionDeleted: "La sesión ya no está.",
    },
    calendar: {
      months: [
        "enero",
        "febrero",
        "marzo",
        "abril",
        "mayo",
        "junio",
        "julio",
        "agosto",
        "septiembre",
        "octubre",
        "noviembre",
        "diciembre",
      ],
      weekdays: ["Lu", "Ma", "Mi", "Ju", "Vi", "Sá", "Do"],
      prevMonth: "Mes anterior",
      nextMonth: "Mes siguiente",
      choose: "Elegir fecha",
      chosen: "Fecha elegida",
    },
    errors: {
      potUnbalanced: "La caja no cuadra: faltan 1,50.",
      potShort: "La caja no cuadra: faltan {amount}.",
      potOver: "La caja no cuadra: sobran {amount}.",
      signIn: "Ese correo y esa contraseña no coinciden con ninguna cuenta.",
      dateRequired: "Una sesión necesita fecha.",
      dateInvalid: "Esa fecha no existe.",
      placeRequired: "Una sesión necesita lugar.",
      playersRequired: "Una sesión necesita al menos un jugador.",
      tooManyPlayers: "El cálculo exacto admite hasta dieciséis jugadores.",
      nameRequired: "Cada jugador necesita un nombre.",
      nameDuplicated: "{player} aparece dos veces.",
      buyInInvalid:
        "El buy-in de {player} no es válido. Escribe un importe mayor que cero, con dos decimales como mucho.",
      rebuyInvalid:
        "La recompra no es válida. Escribe un importe mayor que cero, con dos decimales como mucho.",
      cashOutMissing: "A {player} le falta la caja.",
      cashOutInvalid:
        "La caja de {player} no es válida. Escribe un importe mayor que cero, con dos decimales como mucho.",
      sessionNotFound: "Esa sesión no existe.",
      sessionClosed: "La sesión está cerrada. No se admiten más recompras.",
      alreadyClosed: "Esa sesión ya está cerrada.",
      playerNotFound: "Ese jugador no está en esta sesión.",
      saveFailed: "El cambio no se pudo guardar. No quedó nada a medias.",
      deleteFailed: "La sesión no se pudo borrar.",
    },
  },
};

export function dict(locale: Locale): Dict {
  return dictionaries[locale];
}

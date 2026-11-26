/**
 * Lo que las pantallas de sesiones necesitan del almacén, sin saber que por debajo hay Supabase.
 * El doble de prueba de `fake-store.ts` cumple esta misma interfaz, así que la lógica se prueba
 * sin red y sin sesión real.
 */

export type SessionStatus = "open" | "closed";
export type BuyKind = "buyin" | "rebuy";

export interface SessionRow {
  id: string;
  playedOn: string;
  place: string;
  status: SessionStatus;
}

export interface PlayerRow {
  id: string;
  name: string;
  position: number;
}

export interface BuyRow {
  id: string;
  playerId: string;
  kind: BuyKind;
  amountCents: number;
}

export interface CashOutRow {
  playerId: string;
  amountCents: number;
}

export interface PlayerInput {
  name: string;
  /** null cuando el campo no se pudo leer como céntimos enteros. */
  buyInCents: number | null;
}

export interface NewSessionInput {
  playedOn: string;
  place: string;
  players: PlayerInput[];
}

export interface CashOutInput {
  playerId: string;
  /** null cuando el campo no se pudo leer como céntimos enteros. */
  amountCents: number | null;
}

/** Una fila del listado: la sesión con lo justo para decidir si abrirla. */
export interface SessionOverview extends SessionRow {
  playerCount: number;
  potInCents: number;
}

export interface BookStore {
  insertSession(input: { playedOn: string; place: string }): Promise<{ id: string }>;
  insertPlayers(
    sessionId: string,
    players: { name: string; position: number }[],
  ): Promise<PlayerRow[]>;
  insertBuys(
    sessionId: string,
    buys: { playerId: string; kind: BuyKind; amountCents: number }[],
  ): Promise<void>;
  findSession(sessionId: string): Promise<SessionRow | null>;
  listOverview(): Promise<SessionOverview[]>;
  listPlayers(sessionId: string): Promise<PlayerRow[]>;
  listBuys(sessionId: string): Promise<BuyRow[]>;
  listCashouts(sessionId: string): Promise<CashOutRow[]>;
  insertCashouts(sessionId: string, cashouts: CashOutRow[]): Promise<void>;
  deleteCashouts(sessionId: string): Promise<void>;
  setStatus(sessionId: string, status: SessionStatus): Promise<void>;
  /** Borra la sesión. Jugadores, compras y cajas caen por las claves ajenas en cascada. */
  deleteSession(sessionId: string): Promise<void>;
}

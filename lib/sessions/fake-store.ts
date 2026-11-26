import type {
  BookStore,
  BuyRow,
  CashOutRow,
  NewSessionInput,
  PlayerRow,
  SessionOverview,
  SessionRow,
  SessionStatus,
} from "./store";

/**
 * Doble de prueba del almacén: guarda todo en memoria y apunta cada operación pedida.
 * Imita lo que hace Postgres con las claves ajenas: borrar la sesión arrastra jugadores,
 * compras y cajas. No imita RLS, que se prueba contra Supabase de verdad.
 */
export class FakeStore implements BookStore {
  sessions = new Map<string, SessionRow & { ownerId: string }>();
  players: (PlayerRow & { sessionId: string })[] = [];
  buys: (BuyRow & { sessionId: string })[] = [];
  cashouts: (CashOutRow & { sessionId: string })[] = [];
  calls: string[] = [];
  private counters = new Map<string, number>();
  /** Para forzar el fallo de una escritura concreta en un test. */
  failing = new Set<string>();

  async insertSession(input: { playedOn: string; place: string }): Promise<{ id: string }> {
    this.calls.push("insertSession");
    this.maybeFail("insertSession");
    const id = this.nextId("s");
    this.sessions.set(id, {
      id,
      playedOn: input.playedOn,
      place: input.place,
      status: "open",
      ownerId: "owner",
    });
    return { id };
  }

  async insertPlayers(
    sessionId: string,
    players: { name: string; position: number }[],
  ): Promise<PlayerRow[]> {
    this.calls.push("insertPlayers");
    this.maybeFail("insertPlayers");
    return players.map((player) => {
      const row = { id: this.nextId("p"), sessionId, ...player };
      this.players.push(row);
      return { id: row.id, name: row.name, position: row.position };
    });
  }

  async insertBuys(
    sessionId: string,
    buys: { playerId: string; kind: "buyin" | "rebuy"; amountCents: number }[],
  ): Promise<void> {
    this.calls.push("insertBuys");
    this.maybeFail("insertBuys");
    for (const buy of buys) {
      this.buys.push({ id: this.nextId("b"), sessionId, ...buy });
    }
  }

  async findSession(sessionId: string): Promise<SessionRow | null> {
    this.calls.push("findSession");
    return this.sessions.get(sessionId) ?? null;
  }

  async listOverview(): Promise<SessionOverview[]> {
    this.calls.push("listOverview");
    return [...this.sessions.values()].map((session) => ({
      id: session.id,
      playedOn: session.playedOn,
      place: session.place,
      status: session.status,
      playerCount: this.players.filter((player) => player.sessionId === session.id).length,
      potInCents: this.buys
        .filter((buy) => buy.sessionId === session.id)
        .reduce((total, buy) => total + buy.amountCents, 0),
    }));
  }

  async listPlayers(sessionId: string): Promise<PlayerRow[]> {
    this.calls.push("listPlayers");
    return this.players
      .filter((player) => player.sessionId === sessionId)
      .map(({ id, name, position }) => ({ id, name, position }));
  }

  async listBuys(sessionId: string): Promise<BuyRow[]> {
    this.calls.push("listBuys");
    return this.buys
      .filter((buy) => buy.sessionId === sessionId)
      .map(({ id, playerId, kind, amountCents }) => ({ id, playerId, kind, amountCents }));
  }

  async listCashouts(sessionId: string): Promise<CashOutRow[]> {
    this.calls.push("listCashouts");
    return this.cashouts
      .filter((cashout) => cashout.sessionId === sessionId)
      .map(({ playerId, amountCents }) => ({ playerId, amountCents }));
  }

  async insertCashouts(sessionId: string, cashouts: CashOutRow[]): Promise<void> {
    this.calls.push("insertCashouts");
    this.maybeFail("insertCashouts");
    for (const cashout of cashouts) {
      this.cashouts.push({ sessionId, ...cashout });
    }
  }

  async deleteCashouts(sessionId: string): Promise<void> {
    this.calls.push("deleteCashouts");
    this.maybeFail("deleteCashouts");
    this.cashouts = this.cashouts.filter((cashout) => cashout.sessionId !== sessionId);
  }

  async setStatus(sessionId: string, status: SessionStatus): Promise<void> {
    this.calls.push("setStatus");
    this.maybeFail("setStatus");
    const session = this.sessions.get(sessionId);
    if (!session) throw new Error(`No existe la sesión ${sessionId}.`);
    session.status = status;
  }

  async deleteSession(sessionId: string): Promise<void> {
    this.calls.push("deleteSession");
    this.maybeFail("deleteSession");
    this.sessions.delete(sessionId);
    // Cascada, como en el esquema.
    this.players = this.players.filter((player) => player.sessionId !== sessionId);
    this.buys = this.buys.filter((buy) => buy.sessionId !== sessionId);
    this.cashouts = this.cashouts.filter((cashout) => cashout.sessionId !== sessionId);
  }

  private nextId(prefix: string): string {
    const next = (this.counters.get(prefix) ?? 0) + 1;
    this.counters.set(prefix, next);
    return `${prefix}${next}`;
  }

  private maybeFail(operation: string) {
    if (this.failing.has(operation)) throw new Error(`Falla simulada en ${operation}.`);
  }
}

export function fakeSessionInput(overrides: Partial<NewSessionInput> = {}): NewSessionInput {
  return {
    playedOn: "2026-11-26",
    place: "Malasaña",
    players: [
      { name: "Ana", buyInCents: 2000 },
      { name: "Bruno", buyInCents: 2000 },
    ],
    ...overrides,
  };
}

import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  BookStore,
  BuyKind,
  BuyRow,
  CashOutRow,
  PlayerRow,
  SessionOverview,
  SessionRow,
  SessionStatus,
} from "./store";

interface SessionRecord {
  id: string;
  played_on: string;
  place: string;
  status: SessionStatus;
}

interface PlayerRecord {
  id: string;
  name: string;
  position: number;
}

interface BuyRecord {
  id: string;
  player_id: string;
  kind: BuyKind;
  amount_cents: number;
}

interface CashOutRecord {
  player_id: string;
  amount_cents: number;
}

const SESSION_COLUMNS = "id, played_on, place, status";

function check(error: { message: string } | null): void {
  if (error) throw new Error(error.message);
}

function toSession(record: SessionRecord): SessionRow {
  return {
    id: record.id,
    playedOn: record.played_on,
    place: record.place,
    status: record.status,
  };
}

/**
 * El almacén contra Supabase con la clave anónima y la sesión del usuario. El RLS del esquema
 * limita cada fila a su dueño, así que aquí solo se filtra por las claves que se piden.
 */
export class SupabaseStore implements BookStore {
  constructor(
    private readonly client: SupabaseClient,
    private readonly ownerId: string,
  ) {}

  async insertSession(input: { playedOn: string; place: string }): Promise<{ id: string }> {
    const { data, error } = await this.client
      .from("sessions")
      .insert({
        owner_id: this.ownerId,
        played_on: input.playedOn,
        place: input.place,
        status: "open" satisfies SessionStatus,
      })
      .select("id")
      .single();
    check(error);
    return { id: (data as { id: string }).id };
  }

  async insertPlayers(
    sessionId: string,
    players: { name: string; position: number }[],
  ): Promise<PlayerRow[]> {
    const { data, error } = await this.client
      .from("session_players")
      .insert(players.map((player) => ({ session_id: sessionId, ...player })))
      .select("id, name, position");
    check(error);
    return (data as PlayerRecord[]).map((record) => ({
      id: record.id,
      name: record.name,
      position: record.position,
    }));
  }

  async insertBuys(
    sessionId: string,
    buys: { playerId: string; kind: BuyKind; amountCents: number }[],
  ): Promise<void> {
    const { error } = await this.client.from("buys").insert(
      buys.map((buy) => ({
        session_id: sessionId,
        player_id: buy.playerId,
        kind: buy.kind,
        amount_cents: buy.amountCents,
      })),
    );
    check(error);
  }

  async findSession(sessionId: string): Promise<SessionRow | null> {
    const { data, error } = await this.client
      .from("sessions")
      .select(SESSION_COLUMNS)
      .eq("id", sessionId)
      .maybeSingle();
    check(error);
    return data ? toSession(data as SessionRecord) : null;
  }

  async listOverview(): Promise<SessionOverview[]> {
    const { data: sessionData, error: sessionError } = await this.client
      .from("sessions")
      .select(`${SESSION_COLUMNS}, created_at`)
      .order("played_on", { ascending: false })
      .order("created_at", { ascending: false });
    check(sessionError);

    const sessions = (sessionData as SessionRecord[]) ?? [];
    if (sessions.length === 0) return [];
    const ids = sessions.map((session) => session.id);

    const { data: playerData, error: playerError } = await this.client
      .from("session_players")
      .select("session_id")
      .in("session_id", ids);
    check(playerError);

    const { data: buyData, error: buyError } = await this.client
      .from("buys")
      .select("session_id, amount_cents")
      .in("session_id", ids);
    check(buyError);

    const players = (playerData as { session_id: string }[]) ?? [];
    const buys = (buyData as { session_id: string; amount_cents: number }[]) ?? [];

    return sessions.map((session) => ({
      ...toSession(session),
      playerCount: players.filter((player) => player.session_id === session.id).length,
      potInCents: buys
        .filter((buy) => buy.session_id === session.id)
        .reduce((total, buy) => total + buy.amount_cents, 0),
    }));
  }

  async listPlayers(sessionId: string): Promise<PlayerRow[]> {
    const { data, error } = await this.client
      .from("session_players")
      .select("id, name, position")
      .eq("session_id", sessionId)
      .order("position");
    check(error);
    return ((data as PlayerRecord[]) ?? []).map((record) => ({
      id: record.id,
      name: record.name,
      position: record.position,
    }));
  }

  async listBuys(sessionId: string): Promise<BuyRow[]> {
    const { data, error } = await this.client
      .from("buys")
      .select("id, player_id, kind, amount_cents")
      .eq("session_id", sessionId);
    check(error);
    return ((data as BuyRecord[]) ?? []).map((record) => ({
      id: record.id,
      playerId: record.player_id,
      kind: record.kind,
      amountCents: record.amount_cents,
    }));
  }

  async listCashouts(sessionId: string): Promise<CashOutRow[]> {
    const { data, error } = await this.client
      .from("cashouts")
      .select("player_id, amount_cents")
      .eq("session_id", sessionId);
    check(error);
    return ((data as CashOutRecord[]) ?? []).map((record) => ({
      playerId: record.player_id,
      amountCents: record.amount_cents,
    }));
  }

  async insertCashouts(sessionId: string, cashouts: CashOutRow[]): Promise<void> {
    const { error } = await this.client.from("cashouts").insert(
      cashouts.map((cashout) => ({
        session_id: sessionId,
        player_id: cashout.playerId,
        amount_cents: cashout.amountCents,
      })),
    );
    check(error);
  }

  async deleteCashouts(sessionId: string): Promise<void> {
    const { error } = await this.client.from("cashouts").delete().eq("session_id", sessionId);
    check(error);
  }

  async setStatus(sessionId: string, status: SessionStatus): Promise<void> {
    const { error } = await this.client.from("sessions").update({ status }).eq("id", sessionId);
    check(error);
  }

  async deleteSession(sessionId: string): Promise<void> {
    // Los hijos caen por las claves ajenas en cascada: una sola orden, no cuatro.
    const { error } = await this.client.from("sessions").delete().eq("id", sessionId);
    check(error);
  }
}

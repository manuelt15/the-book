import { getCurrentUser, requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { buildSessionDetail, type SessionDetail } from "./detail";
import type { BookStore, SessionOverview } from "./store";
import { SupabaseStore } from "./supabase-store";

/**
 * El almacén de esta petición. Exige sesión: sin usuario no hay libro, y el redirect al login
 * lo lanza `requireUser`.
 */
export async function bookStore(): Promise<BookStore> {
  const user = await requireUser();
  const client = await createClient();
  return new SupabaseStore(client, user.id);
}

/**
 * Igual, para una ruta de la API: si no hay sesión devuelve null y la ruta responde 401. Un
 * redirect aquí rompería el fetch del navegador.
 */
export async function storeForRequest(): Promise<BookStore | null> {
  const user = await getCurrentUser();
  if (!user) return null;
  const client = await createClient();
  return new SupabaseStore(client, user.id);
}

export async function loadOverview(): Promise<SessionOverview[]> {
  const store = await bookStore();
  return store.listOverview();
}

export async function loadSessionDetail(sessionId: string): Promise<SessionDetail | null> {
  const store = await bookStore();
  const session = await store.findSession(sessionId);
  if (!session) return null;

  const players = await store.listPlayers(sessionId);
  const buys = await store.listBuys(sessionId);
  const cashouts = await store.listCashouts(sessionId);

  return buildSessionDetail(session, players, buys, cashouts);
}

import { NextResponse } from "next/server";
import { readPlayers, readText } from "@/lib/sessions/api-body";
import { storeForRequest } from "@/lib/sessions/data";
import { createSession } from "@/lib/sessions/service";

/** Punto 4: crear la sesión con sus jugadores y su buy-in, validado aquí y no en el formulario. */
export async function POST(request: Request) {
  const store = await storeForRequest();
  if (!store) return NextResponse.json({ error: { code: "sessionNotFound" } }, { status: 401 });

  const body = ((await request.json().catch(() => ({}))) ?? {}) as Record<string, unknown>;

  const result = await createSession(store, {
    playedOn: readText(body.playedOn).trim(),
    place: readText(body.place).trim(),
    players: readPlayers(body.players),
  });

  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ value: result.value }, { status: 201 });
}

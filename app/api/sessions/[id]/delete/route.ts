import { NextResponse } from "next/server";
import { storeForRequest } from "@/lib/sessions/data";
import { removeSession } from "@/lib/sessions/service";

/** Punto 8: borrar la sesión. Jugadores, compras y cajas caen por la cascada del esquema. */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const store = await storeForRequest();
  if (!store) return NextResponse.json({ error: { code: "sessionNotFound" } }, { status: 401 });

  const { id } = await params;
  const result = await removeSession(store, id);

  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ value: result.value });
}

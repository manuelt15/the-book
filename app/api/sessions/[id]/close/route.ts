import { NextResponse } from "next/server";
import { readCashouts } from "@/lib/sessions/api-body";
import { storeForRequest } from "@/lib/sessions/data";
import { closeSession } from "@/lib/sessions/service";

/** Punto 6: cerrar con las cajas. Si el bote no cuadra al céntimo, 400 con cuánto falta o sobra. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const store = await storeForRequest();
  if (!store) return NextResponse.json({ error: { code: "sessionNotFound" } }, { status: 401 });

  const { id } = await params;
  const body = ((await request.json().catch(() => ({}))) ?? {}) as Record<string, unknown>;

  const result = await closeSession(store, id, readCashouts(body.cashouts));

  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ value: result.value });
}

import { NextResponse } from "next/server";
import { readText } from "@/lib/sessions/api-body";
import { storeForRequest } from "@/lib/sessions/data";
import { parseAmountToCents } from "@/lib/sessions/money";
import { addRebuy } from "@/lib/sessions/service";

/** Punto 5: una recompra mientras la sesión está abierta. Cerrada, el servicio dice que no. */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const store = await storeForRequest();
  if (!store) return NextResponse.json({ error: { code: "sessionNotFound" } }, { status: 401 });

  const { id } = await params;
  const body = ((await request.json().catch(() => ({}))) ?? {}) as Record<string, unknown>;

  const result = await addRebuy(
    store,
    id,
    readText(body.playerId),
    parseAmountToCents(readText(body.amount)),
  );

  if (!result.ok) return NextResponse.json({ error: result.error }, { status: 400 });
  return NextResponse.json({ value: result.value });
}

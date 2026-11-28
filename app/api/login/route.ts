import { NextResponse } from "next/server";
import { appMode } from "@/lib/demo/mode";
import { readText } from "@/lib/sessions/api-body";
import { createClient } from "@/lib/supabase/server";

/**
 * Entrada con el usuario que ya existe. Unas credenciales que no valen devuelven 400 y no 401:
 * el 401 está reservado a "no hay sesión", que en el navegador significa irse al login.
 */
export async function POST(request: Request) {
  // Sin Supabase configurado no hay cuentas: la demo no pide login y un despliegue sin
  // configurar ya lo dice en pantalla, así que aquí no hay nada que validar.
  if (appMode() !== "supabase") {
    return NextResponse.json({ error: { code: "signIn" } }, { status: 400 });
  }

  const body = ((await request.json().catch(() => ({}))) ?? {}) as Record<string, unknown>;
  const email = readText(body.email).trim();
  const password = readText(body.password);

  if (email === "" || password === "") {
    return NextResponse.json({ error: { code: "signIn" } }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) return NextResponse.json({ error: { code: "signIn" } }, { status: 400 });

  return NextResponse.json({ value: { signedIn: true } });
}

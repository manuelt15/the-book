import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { appMode } from "@/lib/demo/mode";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/env";

/**
 * Refresca la sesión de Supabase en cada petición a las rutas privadas y manda al login si no
 * hay usuario. La portada y la demo quedan fuera del matcher: se ven sin cuenta.
 */
export async function proxy(request: NextRequest) {
  // Sin Supabase configurado no hay sesión que refrescar ni login que exigir: la demo entra
  // sola y un despliegue sin configurar lo dice en su propia pantalla.
  if (appMode() !== "supabase") return NextResponse.next({ request });

  let response = NextResponse.next({ request });

  const supabase = createServerClient(getSupabaseUrl(), getSupabaseAnonKey(), {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        for (const { name, value } of cookiesToSet) request.cookies.set(name, value);
        response = NextResponse.next({ request });
        for (const { name, value, options } of cookiesToSet) {
          response.cookies.set(name, value, options);
        }
        for (const [key, value] of Object.entries(headers ?? {})) {
          response.headers.set(key, value);
        }
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const onLogin = request.nextUrl.pathname === "/login";
  if (!user && !onLogin) {
    return NextResponse.redirect(new URL("/login", request.url));
  }
  if (user && onLogin) {
    return NextResponse.redirect(new URL("/sessions", request.url));
  }

  return response;
}

export const config = {
  matcher: ["/sessions/:path*", "/login"],
};

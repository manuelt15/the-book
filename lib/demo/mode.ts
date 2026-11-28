/**
 * En qué modo arranca la app, según lo que haya en el entorno.
 *
 * - `supabase`: hay URL y clave anónima. Login real, RLS y datos en Postgres, como en producción.
 * - `demo`: no hay configuración y no es un despliegue de producción. Almacén en memoria, sin login.
 * - `misconfigured`: producción sin configuración. La app lo dice en pantalla en vez de fingir que
 *   funciona, porque una demo en producción se confundiría con el producto.
 *
 * Las variables se leen con acceso literal para que Next las incruste en el paquete: el modo se
 * decide igual en el servidor, en el proxy y en el navegador.
 */

export type AppMode = "supabase" | "demo" | "misconfigured";

export interface EnvShape {
  url: string | undefined;
  anonKey: string | undefined;
  production: boolean;
}

export function resolveAppMode(env: EnvShape): AppMode {
  if (env.url?.trim() && env.anonKey?.trim()) return "supabase";
  return env.production ? "misconfigured" : "demo";
}

export function appMode(): AppMode {
  return resolveAppMode({
    url: process.env.NEXT_PUBLIC_SUPABASE_URL,
    anonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    production: process.env.NODE_ENV === "production",
  });
}

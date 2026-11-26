import { createBrowserClient } from "@supabase/ssr";
import { getSupabaseAnonKey, getSupabaseUrl } from "./env";

/**
 * Cliente de Supabase para componentes de navegador. Hoy la app escribe todo desde el servidor y
 * no lo necesita; está aquí porque la anon key es pública y así cualquier lectura en vivo futura
 * usa el mismo par de variables sin montar otro mecanismo.
 */
export function createClient() {
  return createBrowserClient(getSupabaseUrl(), getSupabaseAnonKey());
}

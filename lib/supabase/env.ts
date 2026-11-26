/**
 * Variables de entorno de Supabase. Se leen con acceso literal para que Next las incruste en el
 * paquete del navegador: `process.env[nombre]` no se sustituye y llegaría vacío al cliente.
 */

export function getSupabaseUrl(): string {
  const value = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!value) throw new Error("Falta NEXT_PUBLIC_SUPABASE_URL en .env.local.");
  return value;
}

export function getSupabaseAnonKey(): string {
  const value = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!value) throw new Error("Falta NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local.");
  return value;
}

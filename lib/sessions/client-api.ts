import type { SessionError } from "./errors";

/** Lo que devuelve una ruta de la API al navegador. */
export type ApiResult<T> = { ok: true; value: T } | { ok: false; error: SessionError; unauthorized?: boolean };

/**
 * POST con cuerpo JSON contra la API de sesiones. Los errores vuelven como código, y el texto lo
 * pone el diccionario en la pantalla que lo llama.
 */
export async function postJson<T>(url: string, body: unknown): Promise<ApiResult<T>> {
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
    });

    if (response.status === 401) {
      return { ok: false, error: { code: "sessionNotFound" }, unauthorized: true };
    }

    const data = (await response.json().catch(() => null)) as {
      value?: T;
      error?: SessionError;
    } | null;

    if (!response.ok || !data || data.error) {
      return { ok: false, error: data?.error ?? { code: "saveFailed" } };
    }

    return { ok: true, value: data.value as T };
  } catch {
    return { ok: false, error: { code: "saveFailed" } };
  }
}

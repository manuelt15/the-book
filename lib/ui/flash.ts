"use client";

export const FLASH_EVENT = "the-book:flash";

export type FlashNotice = {
  tone: "success" | "error";
  text: string;
};

/**
 * Avisa de que una acción ha salidos bien. El aviso viaja como evento y lo escucha el
 * `FlashNoticeHost`, que vive en el layout de las sesiones: así un `router.push` no se
 * lleva el mensaje con él.
 */
export function flashNotice(notice: FlashNotice): void {
  window.dispatchEvent(new CustomEvent(FLASH_EVENT, { detail: notice }));
}

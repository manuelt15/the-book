"use client";

import * as React from "react";
import { Notice } from "@/components/ui/notice";
import { FLASH_EVENT, type FlashNotice } from "@/lib/ui/flash";

/**
 * Muestra el aviso que dejó una acción. Vive en el layout de las sesiones para que un
 * `router.push` no se lleve el mensaje con él.
 */
export function FlashNoticeHost() {
  const [notice, setNotice] = React.useState<FlashNotice | null>(null);

  React.useEffect(() => {
    function onFlash(event: Event) {
      const detail = (event as CustomEvent<FlashNotice>).detail;
      if (detail) setNotice(detail);
    }
    window.addEventListener(FLASH_EVENT, onFlash);
    return () => window.removeEventListener(FLASH_EVENT, onFlash);
  }, []);

  if (!notice) return null;

  return (
    <div className="px-8 pt-6">
      <div className="mx-auto max-w-[1200px]">
        <Notice tone={notice.tone} onDismiss={() => setNotice(null)}>
          {notice.text}
        </Notice>
      </div>
    </div>
  );
}

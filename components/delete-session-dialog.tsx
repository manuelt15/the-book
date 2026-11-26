"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import type { Dict, Locale } from "@/lib/i18n/dictionary";
import { postJson } from "@/lib/sessions/client-api";
import type { SessionError } from "@/lib/sessions/errors";
import { errorText } from "@/lib/sessions/messages";

/** Borrar pide confirmación: un diálogo con la consecuencia escrita, sin sombra y sin adorno. */
export function DeleteSessionDialog({
  sessionId,
  t,
  locale,
}: {
  sessionId: string;
  t: Dict;
  locale: Locale;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<SessionError | null>(null);
  const [pending, startTransition] = useTransition();
  const message = error ? errorText(error, locale) : null;

  function onDelete() {
    setError(null);
    startTransition(async () => {
      const result = await postJson<{ deleted: true }>(`/api/sessions/${sessionId}/delete`, {});

      if (!result.ok) {
        setError(result.error);
        if (result.unauthorized) router.push("/login");
        return;
      }

      setOpen(false);
      router.push("/sessions");
      router.refresh();
    });
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next);
        if (!next) setError(null);
      }}
    >
      <DialogTrigger asChild>
        <Button type="button" variant="destructive" size="sm">
          {t.session.deleteCta}
        </Button>
      </DialogTrigger>
      <DialogContent showCloseButton={false} className="border-hairline bg-canvas-card">
        <DialogHeader>
          <DialogTitle className="display-xs">{t.session.deleteTitle}</DialogTitle>
          <DialogDescription className="body-sm text-mute">
            {t.session.deleteLead}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-wrap items-center gap-3">
          <Button type="button" variant="destructive" disabled={pending} onClick={onDelete}>
            {t.session.deleteConfirm}
          </Button>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              {t.session.cancel}
            </Button>
          </DialogClose>
          {message ? (
            <p role="alert" className="body-sm w-full text-sunset">
              {message}
            </p>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

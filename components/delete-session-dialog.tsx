"use client";

import { useRouter } from "next/navigation";
import { useReducer, useState, useTransition } from "react";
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
import { Notice } from "@/components/ui/notice";
import type { Dict, Locale } from "@/lib/i18n/dictionary";
import { postJson } from "@/lib/sessions/client-api";
import { errorText } from "@/lib/sessions/messages";
import { noticeReducer } from "@/lib/ui/form-notice";
import { flashNotice } from "@/lib/ui/flash";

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
  const [notice, dispatch] = useReducer(noticeReducer, null);
  const [pending, startTransition] = useTransition();

  function onDelete() {
    dispatch({ type: "reset" });
    startTransition(async () => {
      const result = await postJson<{ deleted: true }>(`/api/sessions/${sessionId}/delete`, {});

      if (!result.ok) {
        dispatch({ type: "error", text: errorText(result.error, locale) });
        if (result.unauthorized) router.push("/login");
        return;
      }

      flashNotice({ tone: "success", text: t.notice.sessionDeleted });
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
        if (!next) dispatch({ type: "reset" });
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
          <Button type="button" variant="destructive" pending={pending} onClick={onDelete}>
            {t.session.deleteConfirm}
          </Button>
          <DialogClose asChild>
            <Button type="button" variant="outline">
              {t.session.cancel}
            </Button>
          </DialogClose>
          {notice ? (
            <Notice
              tone={notice.tone}
              onDismiss={() => dispatch({ type: "reset" })}
              className="w-full"
            >
              {notice.text}
            </Notice>
          ) : null}
        </div>
      </DialogContent>
    </Dialog>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useReducer, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Notice } from "@/components/ui/notice";
import type { Dict, Locale } from "@/lib/i18n/dictionary";
import { postJson } from "@/lib/sessions/client-api";
import { errorText } from "@/lib/sessions/messages";
import { formatCents } from "@/lib/sessions/money";
import { noticeReducer } from "@/lib/ui/form-notice";
import { flashNotice } from "@/lib/ui/flash";

export function CloseSessionForm({
  sessionId,
  players,
  t,
  locale,
}: {
  sessionId: string;
  players: { id: string; name: string; outCents: number | null }[];
  t: Dict;
  locale: Locale;
}) {
  const router = useRouter();
  const [notice, dispatch] = useReducer(noticeReducer, null);
  const [pending, startTransition] = useTransition();

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const cashouts = players.map((player) => ({
      playerId: player.id,
      amount: String(formData.get(`cashOut_${player.id}`) ?? ""),
    }));

    dispatch({ type: "reset" });
    startTransition(async () => {
      const result = await postJson<{ closed: true }>(`/api/sessions/${sessionId}/close`, {
        cashouts,
      });

      if (!result.ok) {
        dispatch({ type: "error", text: errorText(result.error, locale) });
        if (result.unauthorized) router.push("/login");
        return;
      }

      flashNotice({ tone: "success", text: t.notice.sessionClosed });
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      onChange={() => dispatch({ type: "edit" })}
      className="flex flex-col gap-4"
    >
      {players.map((player) => (
        <div key={player.id} className="grid grid-cols-[1fr_8rem] items-center gap-3">
          <Label htmlFor={`cashout-${player.id}`} className="body-sm">
            {player.name}
          </Label>
          <Input
            id={`cashout-${player.id}`}
            name={`cashOut_${player.id}`}
            inputMode="decimal"
            placeholder={formatCents(0, locale)}
            defaultValue={player.outCents === null ? "" : formatCents(player.outCents, locale)}
            aria-invalid={notice?.tone === "error"}
            className="num h-10 rounded-lg border-hairline bg-canvas-soft px-4 text-[14px]"
          />
        </div>
      ))}

      {notice ? (
        <Notice tone={notice.tone} onDismiss={() => dispatch({ type: "reset" })}>
          {notice.text}
        </Notice>
      ) : null}

      <Button type="submit" pending={pending} className="mt-1 self-start">
        {t.session.closeCta}
      </Button>
    </form>
  );
}

"use client";

import { useRouter } from "next/navigation";
import { useReducer, useRef, useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Notice } from "@/components/ui/notice";
import { Select } from "@/components/ui/select";
import type { Dict, Locale } from "@/lib/i18n/dictionary";
import { postJson } from "@/lib/sessions/client-api";
import { errorText } from "@/lib/sessions/messages";
import { formatCents } from "@/lib/sessions/money";
import { noticeReducer } from "@/lib/ui/form-notice";
import { flashNotice } from "@/lib/ui/flash";

export function RebuyForm({
  sessionId,
  players,
  t,
  locale,
}: {
  sessionId: string;
  players: { id: string; name: string }[];
  t: Dict;
  locale: Locale;
}) {
  const router = useRouter();
  const [notice, dispatch] = useReducer(noticeReducer, null);
  const [playerId, setPlayerId] = useState(players[0]?.id ?? "");
  const [pending, startTransition] = useTransition();
  const amountRef = useRef<HTMLInputElement>(null);

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    dispatch({ type: "reset" });
    startTransition(async () => {
      const result = await postJson<{ amountCents: number }>(`/api/sessions/${sessionId}/rebuy`, {
        playerId: String(formData.get("playerId") ?? ""),
        amount: String(formData.get("amount") ?? ""),
      });

      if (!result.ok) {
        dispatch({ type: "error", text: errorText(result.error, locale) });
        if (result.unauthorized) router.push("/login");
        return;
      }

      // Solo se vacía el importe: el jugador se queda, que es lo que se acaba de usar.
      if (amountRef.current) amountRef.current.value = "";
      flashNotice({ tone: "success", text: t.notice.rebuyAdded });
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      onChange={() => dispatch({ type: "edit" })}
      className="flex flex-col gap-4"
    >
      <div className="grid gap-3 sm:grid-cols-[1fr_8rem_auto] sm:items-end">
        <div className="flex flex-col gap-2">
          <Label id="rebuy-player-label" htmlFor="rebuy-player" className="caption-mono-sm">
            {t.session.rebuyFor}
          </Label>
          <Select
            id="rebuy-player"
            name="playerId"
            labelId="rebuy-player-label"
            value={playerId}
            onChange={(next) => {
              setPlayerId(next);
              dispatch({ type: "edit" });
            }}
            options={players.map((player) => ({ value: player.id, label: player.name }))}
            invalid={notice?.tone === "error"}
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="rebuy-amount" className="caption-mono-sm">
            {t.session.rebuyAmount}
          </Label>
          <Input
            id="rebuy-amount"
            ref={amountRef}
            name="amount"
            inputMode="decimal"
            placeholder={formatCents(2000, locale)}
            aria-invalid={notice?.tone === "error"}
            className="num h-10 rounded-lg border-hairline bg-canvas-soft px-4 text-[14px]"
          />
        </div>
        <Button type="submit" variant="outline" pending={pending}>
          {t.session.rebuyCta}
        </Button>
      </div>

      {notice ? (
        <Notice tone={notice.tone} onDismiss={() => dispatch({ type: "reset" })}>
          {notice.text}
        </Notice>
      ) : null}
    </form>
  );
}

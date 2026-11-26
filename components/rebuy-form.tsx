"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Dict, Locale } from "@/lib/i18n/dictionary";
import { postJson } from "@/lib/sessions/client-api";
import type { SessionError } from "@/lib/sessions/errors";
import { errorText } from "@/lib/sessions/messages";
import { formatCents } from "@/lib/sessions/money";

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
  const [error, setError] = useState<SessionError | null>(null);
  const [pending, startTransition] = useTransition();
  const message = error ? errorText(error, locale) : null;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);

    setError(null);
    startTransition(async () => {
      const result = await postJson<{ amountCents: number }>(`/api/sessions/${sessionId}/rebuy`, {
        playerId: String(formData.get("playerId") ?? ""),
        amount: String(formData.get("amount") ?? ""),
      });

      if (!result.ok) {
        setError(result.error);
        if (result.unauthorized) router.push("/login");
        return;
      }

      form.reset();
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <div className="grid gap-3 sm:grid-cols-[1fr_8rem_auto] sm:items-end">
        <div className="flex flex-col gap-2">
          <Label htmlFor="rebuy-player" className="caption-mono-sm">
            {t.session.rebuyFor}
          </Label>
          <select
            id="rebuy-player"
            name="playerId"
            className="h-10 w-full rounded-lg border border-hairline bg-canvas-soft px-3 text-[14px] text-ink outline-none focus-visible:border-white/40"
          >
            {players.map((player) => (
              <option key={player.id} value={player.id} className="bg-canvas-soft">
                {player.name}
              </option>
            ))}
          </select>
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="rebuy-amount" className="caption-mono-sm">
            {t.session.rebuyAmount}
          </Label>
          <Input
            id="rebuy-amount"
            name="amount"
            inputMode="decimal"
            placeholder={formatCents(2000, locale)}
            aria-invalid={Boolean(message)}
            className="num h-10 rounded-lg border-hairline bg-canvas-soft px-4 text-[14px]"
          />
        </div>
        <Button type="submit" variant="outline" disabled={pending}>
          {t.session.rebuyCta}
        </Button>
      </div>

      {message ? (
        <p role="alert" className="body-sm text-sunset">
          {message}
        </p>
      ) : null}
    </form>
  );
}

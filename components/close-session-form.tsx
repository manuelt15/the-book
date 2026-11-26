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
  const [error, setError] = useState<SessionError | null>(null);
  const [pending, startTransition] = useTransition();
  const message = error ? errorText(error, locale) : null;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const cashouts = players.map((player) => ({
      playerId: player.id,
      amount: String(formData.get(`cashOut_${player.id}`) ?? ""),
    }));

    setError(null);
    startTransition(async () => {
      const result = await postJson<{ closed: true }>(`/api/sessions/${sessionId}/close`, {
        cashouts,
      });

      if (!result.ok) {
        setError(result.error);
        if (result.unauthorized) router.push("/login");
        return;
      }

      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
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
            aria-invalid={Boolean(message)}
            className="num h-10 rounded-lg border-hairline bg-canvas-soft px-4 text-[14px]"
          />
        </div>
      ))}

      {message ? (
        <p role="alert" className="body-sm text-sunset">
          {message}
        </p>
      ) : null}

      <Button type="submit" disabled={pending} className="mt-1 self-start">
        {t.session.closeCta}
      </Button>
    </form>
  );
}

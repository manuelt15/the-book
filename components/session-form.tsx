"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useReducer, useState, useTransition } from "react";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { DatePicker } from "@/components/ui/date-picker";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Notice } from "@/components/ui/notice";
import type { Dict, Locale } from "@/lib/i18n/dictionary";
import { postJson } from "@/lib/sessions/client-api";
import { errorText } from "@/lib/sessions/messages";
import { formatCents } from "@/lib/sessions/money";
import { noticeReducer } from "@/lib/ui/form-notice";
import { flashNotice } from "@/lib/ui/flash";
import { todayIso } from "@/lib/ui/calendar";

export function SessionForm({
  t,
  locale,
  cancelHref,
}: {
  t: Dict;
  locale: Locale;
  cancelHref: string;
}) {
  const router = useRouter();
  const [keys, setKeys] = useState([0, 1]);
  const nextKey = useRef(2);
  const [notice, dispatch] = useReducer(noticeReducer, null);
  const [playedOn, setPlayedOn] = useState(todayIso());
  const [pending, startTransition] = useTransition();

  function addPlayer() {
    setKeys((current) => [...current, nextKey.current++]);
  }

  function removePlayer(key: number) {
    setKeys((current) => (current.length === 1 ? current : current.filter((item) => item !== key)));
  }

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const names = formData.getAll("playerName").map((value) => String(value));
    const amounts = formData.getAll("buyIn").map((value) => String(value));

    dispatch({ type: "reset" });
    startTransition(async () => {
      const result = await postJson<{ id: string }>("/api/sessions", {
        playedOn: String(formData.get("playedOn") ?? ""),
        place: String(formData.get("place") ?? ""),
        players: names.map((name, index) => ({ name, buyIn: amounts[index] ?? "" })),
      });

      if (!result.ok) {
        dispatch({ type: "error", text: errorText(result.error, locale) });
        if (result.unauthorized) router.push("/login");
        return;
      }

      flashNotice({ tone: "success", text: t.notice.sessionCreated });
      router.push(`/sessions/${result.value.id}`);
      router.refresh();
    });
  }

  return (
    <form
      onSubmit={onSubmit}
      onChange={() => dispatch({ type: "edit" })}
      className="flex flex-col gap-8"
    >
      <Card className="grid gap-5 overflow-visible p-6 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="playedOn" className="caption-mono-sm">
            {t.form.date}
          </Label>
          <DatePicker
            id="playedOn"
            name="playedOn"
            value={playedOn}
            onChange={(next) => {
              setPlayedOn(next);
              dispatch({ type: "edit" });
            }}
            locale={locale}
            labels={t.calendar}
            required
          />
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="place" className="caption-mono-sm">
            {t.form.place}
          </Label>
          <Input
            id="place"
            name="place"
            required
            placeholder={t.form.placePlaceholder}
            className="h-10 rounded-lg border-hairline bg-canvas-soft px-4 text-[14px]"
          />
        </div>
      </Card>

      <div className="flex flex-col gap-3">
        {keys.map((key) => (
          <div key={key} className="grid grid-cols-[1fr_7rem_2.5rem] items-end gap-3">
            <div className="flex flex-col gap-2">
              <Label htmlFor={`player-${key}`} className="caption-mono-sm">
                {t.form.player}
              </Label>
              <Input
                id={`player-${key}`}
                name="playerName"
                autoComplete="off"
                placeholder={t.form.playerPlaceholder}
                className="h-10 rounded-lg border-hairline bg-canvas-soft px-4 text-[14px]"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor={`buyin-${key}`} className="caption-mono-sm">
                {t.form.buyIn}
              </Label>
              <Input
                id={`buyin-${key}`}
                name="buyIn"
                inputMode="decimal"
                placeholder={formatCents(2000, locale)}
                aria-invalid={notice?.tone === "error"}
                className="num h-10 rounded-lg border-hairline bg-canvas-soft px-4 text-[14px]"
              />
            </div>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t.form.removePlayer}
              disabled={keys.length === 1}
              onClick={() => removePlayer(key)}
            >
              <XIcon />
            </Button>
          </div>
        ))}
        <Button type="button" variant="outline" size="sm" className="self-start" onClick={addPlayer}>
          {t.form.addPlayer}
        </Button>
      </div>

      {notice ? (
        <Notice tone={notice.tone} onDismiss={() => dispatch({ type: "reset" })}>
          {notice.text}
        </Notice>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" pending={pending}>
          {t.form.submit}
        </Button>
        <Button asChild variant="outline">
          <Link href={cancelHref}>{t.form.cancel}</Link>
        </Button>
      </div>
    </form>
  );
}

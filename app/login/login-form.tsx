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

export function LoginForm({ t, locale }: { t: Dict; locale: Locale }) {
  const router = useRouter();
  const [error, setError] = useState<SessionError | null>(null);
  const [pending, startTransition] = useTransition();
  const message = error ? errorText(error, locale) : null;

  function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const email = String(formData.get("email") ?? "");
    const password = String(formData.get("password") ?? "");
    setError(null);

    startTransition(async () => {
      const result = await postJson<{ signedIn: true }>("/api/login", { email, password });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push("/sessions");
      router.refresh();
    });
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <Label htmlFor="email" className="caption-mono-sm">
          {t.auth.email}
        </Label>
        <Input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          aria-invalid={Boolean(message)}
          className="h-10 rounded-lg border-hairline bg-canvas-soft px-4 text-[14px]"
        />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="password" className="caption-mono-sm">
          {t.auth.password}
        </Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="current-password"
          required
          aria-invalid={Boolean(message)}
          className="h-10 rounded-lg border-hairline bg-canvas-soft px-4 text-[14px]"
        />
      </div>

      {message ? (
        <p role="alert" className="body-sm text-sunset">
          {message}
        </p>
      ) : null}

      <Button type="submit" disabled={pending} className="mt-1 self-start">
        {t.auth.submit}
      </Button>
    </form>
  );
}

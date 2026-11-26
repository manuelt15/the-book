"use client";

import { useRouter } from "next/navigation";
import { LOCALE_COOKIE, LOCALES, type Locale } from "@/lib/i18n/dictionary";

export function LanguageSwitch({ locale, label }: { locale: Locale; label: string }) {
  const router = useRouter();

  function choose(next: Locale) {
    if (next === locale) return;
    document.cookie = `${LOCALE_COOKIE}=${next}; path=/; max-age=31536000; samesite=lax`;
    router.refresh();
  }

  return (
    <div className="flex gap-1.5" role="group" aria-label={label}>
      {LOCALES.map((code) => {
        const active = code === locale;
        return (
          <button
            key={code}
            type="button"
            aria-pressed={active}
            onClick={() => choose(code)}
            className={`h-7 rounded-full border px-3 font-mono text-[11px] uppercase tracking-[1.2px] transition-colors duration-150 ${
              active
                ? "border-ink bg-ink text-canvas"
                : "border-[var(--border-button)] text-ink hover:border-white/40 hover:bg-white/5"
            }`}
          >
            {code}
          </button>
        );
      })}
    </div>
  );
}

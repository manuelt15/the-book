import Link from "next/link";
import { dict, getLocale } from "@/lib/i18n";
import { SessionForm } from "@/components/session-form";

export const instant = false;

export default async function NewSessionPage() {
  const locale = await getLocale();
  const t = dict(locale);

  return (
    <main className="px-8 py-16">
      <div className="mx-auto max-w-[720px]">
        <Link href="/sessions" className="body-sm text-mute hover:text-ink">
          {t.session.back}
        </Link>
        <p className="caption-mono mt-8">{t.sessions.eyebrow}</p>
        <h1 className="display-sm mt-3 mb-8">{t.form.title}</h1>
        <SessionForm t={t} locale={locale} cancelHref="/sessions" />
      </div>
    </main>
  );
}

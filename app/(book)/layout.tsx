import Link from "next/link";
import { FlashNoticeHost } from "@/components/flash-notice-host";
import { LanguageSwitch } from "@/components/language-switch";
import { ConfigProblem, DemoBanner } from "@/components/mode-notice";
import { Button } from "@/components/ui/button";
import { requireUser } from "@/lib/auth";
import { appMode } from "@/lib/demo/mode";
import { dict, getLocale } from "@/lib/i18n";

// La cabecera lee la sesión y la cookie del idioma: el segmento puede bloquear en servidor.
export const instant = false;

export default async function BookLayout({ children }: { children: React.ReactNode }) {
  const mode = appMode();
  const locale = await getLocale();
  const t = dict(locale);

  if (mode === "misconfigured") return <ConfigProblem t={t} />;

  // En demo no hay cuenta que exigir: el libro vive en memoria y no es de nadie.
  if (mode === "supabase") await requireUser();

  return (
    <>
      <nav className="sticky top-0 z-10 border-b border-hairline bg-canvas">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-3 px-8">
          <Link href="/sessions" className="display-xs">
            The Book
          </Link>
          <div className="flex-1" />
          <LanguageSwitch locale={locale} label={t.nav.language} />
          <Button asChild variant="outline" size="sm">
            <Link href="/sessions/new">{t.nav.newSession}</Link>
          </Button>
          {mode === "supabase" ? (
            <form action="/auth/signout" method="post">
              <Button type="submit" variant="ghost" size="sm">
                {t.nav.signOut}
              </Button>
            </form>
          ) : null}
        </div>
      </nav>
      {mode === "demo" ? <DemoBanner t={t} /> : null}
      <FlashNoticeHost />
      {children}
    </>
  );
}

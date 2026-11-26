import { redirect } from "next/navigation";
import { LanguageSwitch } from "@/components/language-switch";
import { Card } from "@/components/ui/card";
import { getCurrentUser } from "@/lib/auth";
import { dict, getLocale } from "@/lib/i18n";
import { LoginForm } from "./login-form";

// Lee la cookie del idioma y la sesión: el segmento puede bloquear en servidor.
export const instant = false;

export default async function LoginPage() {
  const user = await getCurrentUser();
  if (user) redirect("/sessions");

  const locale = await getLocale();
  const t = dict(locale);

  return (
    <main className="flex min-h-dvh flex-col">
      <nav className="border-b border-hairline">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center px-8">
          <span className="display-xs">The Book</span>
          <div className="flex-1" />
          <LanguageSwitch locale={locale} label={t.nav.language} />
        </div>
      </nav>

      <div className="flex flex-1 items-center justify-center px-8 py-16">
        <div className="w-full max-w-[420px]">
          <p className="caption-mono">{t.auth.eyebrow}</p>
          <h1 className="display-sm mt-3 mb-3">{t.auth.title}</h1>
          <p className="body-sm mb-8 text-mute">{t.auth.lead}</p>
          <Card className="p-6">
            <LoginForm t={t} locale={locale} />
          </Card>
        </div>
      </div>
    </main>
  );
}

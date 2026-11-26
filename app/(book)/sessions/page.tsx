import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { dict, getLocale } from "@/lib/i18n";
import { loadOverview } from "@/lib/sessions/data";
import { formatCents } from "@/lib/sessions/money";

export const instant = false;

export default async function SessionsPage() {
  const locale = await getLocale();
  const t = dict(locale);
  const sessions = await loadOverview();

  return (
    <main className="px-8 py-16">
      <div className="mx-auto max-w-[1200px]">
        <p className="caption-mono">{t.sessions.eyebrow}</p>
        <div className="mt-4 mb-5 flex flex-wrap items-end justify-between gap-4">
          <h1 className="display-md max-w-[18ch]">{t.sessions.title}</h1>
          <Button asChild>
            <Link href="/sessions/new">{t.sessions.newSession}</Link>
          </Button>
        </div>
        <p className="body-lg max-w-[52ch] text-body">{t.sessions.lead}</p>

        <div className="mt-12">
          {sessions.length === 0 ? (
            <Card className="px-6 py-12 text-center">
              <p className="display-xs mb-2">{t.sessions.emptyTitle}</p>
              <p className="body-sm mb-6 text-mute">{t.sessions.emptyLine}</p>
              <Button asChild variant="outline">
                <Link href="/sessions/new">{t.sessions.open}</Link>
              </Button>
            </Card>
          ) : (
            <Card className="px-6 pb-2 pt-6">
              <Table>
                <TableHeader>
                  <TableRow className="border-hairline hover:bg-transparent">
                    <TableHead className="caption-mono-sm h-auto pb-3">{t.form.date}</TableHead>
                    <TableHead className="caption-mono-sm h-auto pb-3">{t.form.place}</TableHead>
                    <TableHead className="caption-mono-sm h-auto pb-3 text-right">
                      {t.session.players}
                    </TableHead>
                    <TableHead className="caption-mono-sm h-auto pb-3 text-right">
                      {t.sessions.potIn}
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessions.map((session) => {
                    const open = session.status === "open";
                    return (
                      <TableRow key={session.id} className="border-hairline hover:bg-white/[0.03]">
                        <TableCell className="num py-3 text-[14px]">{session.playedOn}</TableCell>
                        <TableCell className="body-sm py-3">
                          <Link href={`/sessions/${session.id}`} className="hover:underline">
                            {session.place}
                          </Link>
                          <span className="ml-3 rounded-full border border-[var(--border-button)] px-3 py-1 font-mono text-[11px] uppercase tracking-[1.2px]">
                            {open ? t.sessions.statusOpen : t.sessions.statusClosed}
                          </span>
                        </TableCell>
                        <TableCell className="num py-3 text-right text-[14px]">
                          {session.playerCount}
                        </TableCell>
                        <TableCell className="num py-3 text-right text-[14px]">
                          {formatCents(session.potInCents, locale)}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Card>
          )}
        </div>
      </div>
    </main>
  );
}

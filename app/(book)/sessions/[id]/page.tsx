import Link from "next/link";
import { CloseSessionForm } from "@/components/close-session-form";
import { DeleteSessionDialog } from "@/components/delete-session-dialog";
import { RebuyForm } from "@/components/rebuy-form";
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
import { loadSessionDetail } from "@/lib/sessions/data";
import { fill } from "@/lib/sessions/messages";
import { formatCents } from "@/lib/sessions/money";

export const instant = false;

export default async function SessionPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const locale = await getLocale();
  const t = dict(locale);
  const detail = await loadSessionDetail(id);

  if (!detail) {
    return (
      <main className="px-8 py-16">
        <div className="mx-auto max-w-[720px]">
          <Link href="/sessions" className="body-sm text-mute hover:text-ink">
            {t.session.back}
          </Link>
          <Card className="mt-8 px-6 py-12 text-center">
            <p className="display-xs mb-2">{t.session.notFoundTitle}</p>
            <p className="body-sm text-mute">{t.session.notFoundLine}</p>
          </Card>
        </div>
      </main>
    );
  }

  const { session, players, potInCents, potOutCents, transfers } = detail;
  const open = session.status === "open";
  const signed = (cents: number) =>
    `${cents > 0 ? "+" : cents < 0 ? "-" : ""}${formatCents(Math.abs(cents), locale)}`;

  return (
    <main className="px-8 py-16">
      <div className="mx-auto max-w-[1200px]">
        <Link href="/sessions" className="body-sm text-mute hover:text-ink">
          {t.session.back}
        </Link>

        <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="caption-mono">{session.playedOn}</p>
            <div className="mt-4 flex flex-wrap items-center gap-4">
              <h1 className="display-md">{session.place}</h1>
              <span className="rounded-full border border-[var(--border-button)] px-3 py-1 font-mono text-[11px] uppercase tracking-[1.2px]">
                {open ? t.session.statusOpen : t.session.statusClosed}
              </span>
            </div>
            {!open ? <p className="body-sm mt-3 text-mute">{t.session.closedNote}</p> : null}
          </div>
          <DeleteSessionDialog sessionId={session.id} t={t} locale={locale} />
        </div>

        <div className="mt-12 flex flex-wrap gap-x-12 gap-y-6">
          <div>
            <span className="num block text-[32px] leading-9 tracking-[-0.6px]">
              {players.length}
            </span>
            <span className="caption-mono-sm mt-1 block">{t.session.players}</span>
          </div>
          <div>
            <span className="num block text-[32px] leading-9 tracking-[-0.6px]">
              {formatCents(potInCents, locale)}
            </span>
            <span className="caption-mono-sm mt-1 block">{t.session.potIn}</span>
          </div>
          <div>
            <span className="num block text-[32px] leading-9 tracking-[-0.6px]">
              {potOutCents === null ? "..." : formatCents(potOutCents, locale)}
            </span>
            <span className="caption-mono-sm mt-1 block">
              {potOutCents === null ? t.session.potPending : t.session.potOut}
            </span>
          </div>
        </div>

        <Card className="mt-8 px-6 pb-2 pt-6">
          <Table>
            <TableHeader>
              <TableRow className="border-hairline hover:bg-transparent">
                <TableHead className="caption-mono-sm h-auto pb-3">{t.table.player}</TableHead>
                <TableHead className="caption-mono-sm h-auto pb-3 text-right">
                  {t.table.buyIns}
                </TableHead>
                <TableHead className="caption-mono-sm h-auto pb-3 text-right">
                  {t.table.rebuys}
                </TableHead>
                <TableHead className="caption-mono-sm h-auto pb-3 text-right">
                  {t.table.in}
                </TableHead>
                <TableHead className="caption-mono-sm h-auto pb-3 text-right">
                  {t.table.out}
                </TableHead>
                <TableHead className="caption-mono-sm h-auto pb-3 text-right">
                  {t.table.net}
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {players.map((player) => (
                <TableRow key={player.id} className="border-hairline hover:bg-white/[0.03]">
                  <TableCell className="body-sm py-3">{player.name}</TableCell>
                  <TableCell className="num py-3 text-right text-[14px]">
                    {formatCents(player.buyInCents, locale)}
                  </TableCell>
                  <TableCell className="num py-3 text-right text-[14px]">{player.rebuys}</TableCell>
                  <TableCell className="num py-3 text-right text-[14px]">
                    {formatCents(player.inCents, locale)}
                  </TableCell>
                  <TableCell className="num py-3 text-right text-[14px]">
                    {player.outCents === null ? "-" : formatCents(player.outCents, locale)}
                  </TableCell>
                  <TableCell
                    className={`num py-3 text-right text-[14px] ${
                      player.netCents !== null && player.netCents < 0 ? "text-sunset" : "text-ink"
                    }`}
                  >
                    {player.netCents === null ? "-" : signed(player.netCents)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>

        {open ? (
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card className="overflow-visible p-6">
              <p className="caption-mono mb-4">{t.session.addRebuy}</p>
              <RebuyForm
                sessionId={session.id}
                players={players.map((player) => ({ id: player.id, name: player.name }))}
                t={t}
                locale={locale}
              />
            </Card>

            <Card className="p-6">
              <p className="caption-mono mb-2">{t.session.closeTitle}</p>
              <p className="body-sm mb-4 text-mute">{t.session.closeLead}</p>
              <CloseSessionForm
                sessionId={session.id}
                players={players.map((player) => ({
                  id: player.id,
                  name: player.name,
                  outCents: player.outCents,
                }))}
                t={t}
                locale={locale}
              />
            </Card>
          </div>
        ) : (
          <Card className="mt-4 p-6">
            <p className="caption-mono mb-1">{t.session.settleTitle}</p>
            <p className="caption-mono-sm mb-4">{t.session.settleNote}</p>
            {transfers.length === 0 ? (
              <p className="body-sm text-mute">{t.session.settleEmpty}</p>
            ) : (
              <Table>
                <TableBody>
                  {transfers.map((transfer) => (
                    <TableRow
                      key={`${transfer.from}-${transfer.to}-${transfer.cents}`}
                      className="border-hairline hover:bg-white/[0.03]"
                    >
                      <TableCell className="body-sm py-3">
                        {fill(t.session.transfer, { from: transfer.from, to: transfer.to })}
                      </TableCell>
                      <TableCell className="num py-3 text-right text-[14px]">
                        {formatCents(transfer.cents, locale)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </Card>
        )}
      </div>
    </main>
  );
}

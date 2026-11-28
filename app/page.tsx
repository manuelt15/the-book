import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { LanguageSwitch } from "@/components/language-switch";
import { appMode } from "@/lib/demo/mode";
import { getLocale, dict } from "@/lib/i18n";
import { eyebrow, playersTitle } from "@/lib/i18n/home";

// Datos de la demo, ficticios. Los importes van en céntimos, como en la base de datos.
const demo = {
  playedOn: "2026-11-21",
  place: "Malasaña",
  potInCents: 18000,
  potOutCents: 18000,
  players: [
    { name: "Ana", buyInCents: 2000, rebuys: 2, inCents: 6000, outCents: 9250 },
    { name: "Bruno", buyInCents: 2000, rebuys: 1, inCents: 4000, outCents: 1800 },
    { name: "Carla", buyInCents: 2000, rebuys: 1, inCents: 4000, outCents: 2950 },
    { name: "Diego", buyInCents: 2000, rebuys: 0, inCents: 2000, outCents: 2000 },
    { name: "Elena", buyInCents: 2000, rebuys: 0, inCents: 2000, outCents: 2000 },
  ],
  transfers: [
    { from: "Bruno", to: "Ana", cents: 2200 },
    { from: "Carla", to: "Ana", cents: 1050 },
  ],
};

const euros = (cents: number) =>
  (cents / 100).toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const signed = (cents: number) =>
  `${cents > 0 ? "+" : cents < 0 ? "-" : ""}${euros(Math.abs(cents))}`;

export default async function Home() {
  const locale = await getLocale();
  const t = dict(locale);
  const mode = appMode();

  return (
    <>
      <nav className="sticky top-0 z-10 border-b border-hairline bg-canvas">
        <div className="mx-auto flex h-16 max-w-[1200px] items-center gap-4 px-8">
          <span className="display-xs">
            The Book <span className="text-mute">{t.home.logoTagline}</span>
          </span>
          <div className="flex-1" />
          <LanguageSwitch locale={locale} label={t.nav.language} />
          {mode === "supabase" ? (
            <Button asChild variant="ghost" size="sm">
              <Link href="/login">{t.nav.signIn}</Link>
            </Button>
          ) : null}
          <Button asChild variant="outline" size="sm">
            <Link href="/sessions">{t.nav.sessions}</Link>
          </Button>
        </div>
      </nav>

      <section className="px-8 py-16">
        <div className="mx-auto max-w-[1200px]">
          <p className="caption-mono">{eyebrow(t, demo.playedOn, demo.place)}</p>
          <h1 className="display-md mt-4 mb-5 max-w-[18ch] md:display-lg">
            {playersTitle(t, demo.players.length)}
          </h1>
          <p className="body-lg max-w-[52ch] text-body">{t.home.lead}</p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button asChild>
              <Link href="/sessions">{t.home.primary}</Link>
            </Button>
            <Button variant="outline">{t.home.secondary}</Button>
          </div>
        </div>
      </section>

      <hr className="border-hairline" />

      <section className="px-8 py-16">
        <div className="mx-auto max-w-[1200px]">
          <div className="mb-12 flex flex-wrap gap-x-12 gap-y-6">
            {[
              { value: String(demo.players.length), label: t.home.metrics.players },
              { value: euros(demo.potInCents), label: t.home.metrics.potIn },
              { value: euros(demo.potOutCents), label: t.home.metrics.potOut },
              { value: String(demo.transfers.length), label: t.home.metrics.transfers },
            ].map((metric) => (
              <div key={metric.label}>
                <span className="num block text-[32px] leading-9 tracking-[-0.6px]">
                  {metric.value}
                </span>
                <span className="caption-mono-sm mt-1 block">{metric.label}</span>
              </div>
            ))}
          </div>

          <div className="mb-6 flex items-baseline gap-4">
            <h2 className="display-sm">{t.home.lastSession}</h2>
            <span className="rounded-full border border-[var(--border-button)] px-3 py-1 font-mono text-[11px] uppercase tracking-[1.2px]">
              {t.home.statusOpen}
            </span>
          </div>

          <Card className="px-6 pb-2 pt-6">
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
                {demo.players.map((player) => {
                  const net = player.outCents - player.inCents;
                  return (
                    <TableRow key={player.name} className="border-hairline hover:bg-white/[0.03]">
                      <TableCell className="body-sm py-3">{player.name}</TableCell>
                      <TableCell className="num py-3 text-right text-[14px]">
                        {euros(player.buyInCents)}
                      </TableCell>
                      <TableCell className="num py-3 text-right text-[14px]">{player.rebuys}</TableCell>
                      <TableCell className="num py-3 text-right text-[14px]">
                        {euros(player.inCents)}
                      </TableCell>
                      <TableCell className="num py-3 text-right text-[14px]">
                        {euros(player.outCents)}
                      </TableCell>
                      <TableCell
                        className={`num py-3 text-right text-[14px] ${net < 0 ? "text-sunset" : "text-ink"}`}
                      >
                        {signed(net)}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Card>
        </div>
      </section>

      <hr className="border-hairline" />

      <section className="px-8 py-16">
        <div className="mx-auto grid max-w-[1200px] gap-4 lg:grid-cols-[1.4fr_1fr]">
          <Card className="p-6">
            <p className="caption-mono mb-4">{t.home.settle}</p>
            <Table>
              <TableBody>
                {demo.transfers.map((transfer) => (
                  <TableRow key={transfer.from} className="border-hairline hover:bg-white/[0.03]">
                    <TableCell className="body-sm py-3">
                      {transfer.from} → {transfer.to}
                    </TableCell>
                    <TableCell className="num py-3 text-right text-[14px]">
                      {euros(transfer.cents)}
                    </TableCell>
                  </TableRow>
                ))}
                <TableRow className="border-0 hover:bg-transparent">
                  <TableCell className="caption-mono-sm py-3">{t.home.settleNote}</TableCell>
                  <TableCell className="num py-3 text-right text-[14px]">32,50</TableCell>
                </TableRow>
              </TableBody>
            </Table>
          </Card>

          <Card className="p-6">
            <p className="caption-mono mb-4">{t.home.close}</p>
            <Label htmlFor="cashout" className="caption-mono-sm mb-2 block">
              {t.home.cashOut}
            </Label>
            <Input
              id="cashout"
              defaultValue="91,00"
              aria-invalid
              aria-describedby="pot-error"
              className="num h-10 rounded-lg border-[var(--sunset)] bg-canvas-soft px-4 text-[14px]"
            />
            <p id="pot-error" className="body-sm mt-2 text-sunset">
              {t.errors.potUnbalanced}
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button>{t.home.closeCta}</Button>
              <Button variant="outline">{t.home.cancel}</Button>
            </div>
          </Card>
        </div>
      </section>

      <hr className="border-hairline" />

      <section className="px-8 py-16">
        <div className="mx-auto max-w-[1200px]">
          <Card className="px-6 py-12 text-center">
            <p className="display-xs mb-2">{t.home.empty.title}</p>
            <p className="body-sm mb-6 text-mute">{t.home.empty.line}</p>
            <Button variant="outline">{t.home.empty.cta}</Button>
          </Card>
        </div>
      </section>

      <footer className="border-t border-hairline px-8 py-12">
        <div className="mx-auto flex max-w-[1200px] flex-wrap items-center gap-4">
          <span className="body-sm text-mute">{t.home.footer}</span>
          <div className="flex-1" />
          <span className="caption-mono-sm">EN · ES</span>
        </div>
      </footer>
    </>
  );
}

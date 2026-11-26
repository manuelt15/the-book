import { describe, expect, it } from "vitest";
import { checkPot, totalBuyIns, totalCashOuts } from "./pot";

describe("pot", () => {
  it("suma buy-ins y rebuys en céntimos", () => {
    expect(
      totalBuyIns([
        { amountCents: 1000 },
        { amountCents: 500 },
        { amountCents: 250 },
      ]),
    ).toBe(1750);
  });

  it("suma los cash-outs en céntimos", () => {
    expect(totalCashOuts([{ amountCents: 6000 }, { amountCents: 4000 }])).toBe(
      10000,
    );
  });

  it("D4: cuadra cuando buy-ins y cash-outs coinciden al céntimo", () => {
    expect(
      checkPot(
        [{ amountCents: 10000 }],
        [{ amountCents: 6000 }, { amountCents: 4000 }],
      ),
    ).toEqual({
      balanced: true,
      buyInsCents: 10000,
      cashOutsCents: 10000,
      differenceCents: 0,
    });
  });

  it("D4: un céntimo de hueco hace fallar el cierre", () => {
    const result = checkPot(
      [{ amountCents: 10000 }],
      [{ amountCents: 9999 }],
    );

    expect(result.balanced).toBe(false);
    expect(result.differenceCents).toBe(1);
  });

  it("D4: también falla si sobra dinero, y dice cuánto", () => {
    const result = checkPot(
      [{ amountCents: 10000 }],
      [{ amountCents: 9850 }],
    );

    expect(result.balanced).toBe(false);
    expect(result.differenceCents).toBe(150);
    expect(result.cashOutsCents).toBe(9850);

    expect(
      checkPot([{ amountCents: 9000 }], [{ amountCents: 10000 }]),
    ).toMatchObject({ balanced: false, differenceCents: -1000 });
  });
});

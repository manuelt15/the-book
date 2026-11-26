/** Una fila de dinero del libro. Los importes siempre van en céntimos enteros (D1). */
export interface MoneyRow {
  amountCents: number;
}

export interface PotCheck {
  balanced: boolean;
  buyInsCents: number;
  cashOutsCents: number;
  /**
   * buy-ins menos cash-outs. Positivo: falta dinero en la mesa. Negativo: sobra.
   * Cero: la caja cuadra al céntimo.
   */
  differenceCents: number;
}

export function totalBuyIns(buys: readonly MoneyRow[]): number {
  return buys.reduce((total, buy) => total + buy.amountCents, 0);
}

export function totalCashOuts(cashouts: readonly MoneyRow[]): number {
  return cashouts.reduce((total, cashout) => total + cashout.amountCents, 0);
}

/** D4: la sesión solo cierra cuando buy-ins y cash-outs coinciden al céntimo. */
export function checkPot(
  buys: readonly MoneyRow[],
  cashouts: readonly MoneyRow[],
): PotCheck {
  const buyInsCents = totalBuyIns(buys);
  const cashOutsCents = totalCashOuts(cashouts);
  const differenceCents = buyInsCents - cashOutsCents;

  return {
    balanced: differenceCents === 0,
    buyInsCents,
    cashOutsCents,
    differenceCents,
  };
}

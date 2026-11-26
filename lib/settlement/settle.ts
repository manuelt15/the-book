export interface Balance {
  player: string;
  cents: number;
}

export interface Transfer {
  from: string;
  to: string;
  cents: number;
}

/**
 * Liquida los saldos netos con el mínimo número de transferencias.
 *
 * Un conjunto de n saldos que suman cero se puede liquidar con n menos el máximo número de
 * bloques de suma cero en que se pueda partir. Se busca esa partición con programación
 * dinámica sobre subconjuntos (con 7 jugadores son 128 máscaras). El glotón no vale: hay
 * casos en los que produce una transferencia de más.
 *
 * Orden determinista: los bloques se recorren por su deudor más grande y, dentro de cada
 * bloque, el deudor mayor paga primero al acreedor mayor. Los empates se rompen por nombre.
 */
export function settle(balances: readonly Balance[]): Transfer[] {
  assertValidBalances(balances);

  const active = balances
    .filter((balance) => balance.cents !== 0)
    .sort((a, b) => a.cents - b.cents || compareNames(a.player, b.player));

  const n = active.length;
  if (n === 0) return [];
  if (n > 16) {
    throw new Error(
      `El cálculo exacto admite hasta 16 jugadores con saldo, y hay ${n}.`,
    );
  }

  const totalMasks = 1 << n;
  // number[] y no Int32Array: la suma de una sesión puede pasar de 2^31 céntimos.
  const sums: number[] = new Array(totalMasks).fill(0);
  for (let mask = 1; mask < totalMasks; mask++) {
    const lowest = mask & -mask;
    const index = 31 - Math.clz32(lowest);
    sums[mask] = sums[mask ^ lowest] + active[index].cents;
  }

  // bestGroups[mask] = máximo de bloques de suma cero que cubren exactamente mask.
  // bestSubset[mask] = bloque elegido para el jugador más negativo de mask.
  const bestGroups = new Int16Array(totalMasks).fill(-1);
  const bestSubset = new Int32Array(totalMasks).fill(-1);
  bestGroups[0] = 0;

  const solve = (mask: number): number => {
    const cached = bestGroups[mask];
    if (cached >= 0) return cached;

    const lowest = mask & -mask;
    const rest = mask ^ lowest;
    let bestCount = -1;
    let chosen = -1;

    // Todo bloque válido del jugador más negativo es un submask que lo contiene.
    for (let subset = rest; ; subset = (subset - 1) & rest) {
      const candidate = subset | lowest;
      if (sums[candidate] === 0) {
        const count = 1 + solve(mask ^ candidate);
        if (
          count > bestCount ||
          (count === bestCount && popcount(candidate) < popcount(chosen))
        ) {
          bestCount = count;
          chosen = candidate;
        }
      }
      if (subset === 0) break;
    }

    bestGroups[mask] = bestCount;
    bestSubset[mask] = chosen;
    return bestCount;
  };

  solve(totalMasks - 1);

  const groups: number[] = [];
  for (let mask = totalMasks - 1; mask !== 0; ) {
    const subset = bestSubset[mask];
    groups.push(subset);
    mask ^= subset;
  }

  // Bloques ordenados por su deudor más grande (el bit más bajo del mask).
  groups.sort((a, b) => lowestBit(a) - lowestBit(b));

  return groups.flatMap((group) => transfersForGroup(group, active, n));
}

function transfersForGroup(
  mask: number,
  active: readonly Balance[],
  n: number,
): Transfer[] {
  const debtors: { player: string; cents: number }[] = [];
  const creditors: { player: string; cents: number }[] = [];

  for (let index = 0; index < n; index++) {
    if ((mask & (1 << index)) === 0) continue;
    const balance = active[index];
    if (balance.cents < 0) {
      debtors.push({ player: balance.player, cents: -balance.cents });
    } else {
      creditors.push({ player: balance.player, cents: balance.cents });
    }
  }

  debtors.sort((a, b) => b.cents - a.cents || compareNames(a.player, b.player));
  creditors.sort((a, b) => b.cents - a.cents || compareNames(a.player, b.player));

  const transfers: Transfer[] = [];
  let debtor = 0;
  let creditor = 0;
  while (debtor < debtors.length && creditor < creditors.length) {
    const amount = Math.min(debtors[debtor].cents, creditors[creditor].cents);
    transfers.push({
      from: debtors[debtor].player,
      to: creditors[creditor].player,
      cents: amount,
    });
    debtors[debtor].cents -= amount;
    creditors[creditor].cents -= amount;
    if (debtors[debtor].cents === 0) debtor++;
    if (creditors[creditor].cents === 0) creditor++;
  }

  return transfers;
}

function assertValidBalances(balances: readonly Balance[]): void {
  const seen = new Set<string>();
  let sum = 0;

  for (const balance of balances) {
    if (balance.player.trim() === "") {
      throw new Error("Hay un jugador sin nombre.");
    }
    if (!Number.isSafeInteger(balance.cents)) {
      throw new Error(
        `El saldo de ${balance.player} no está en céntimos enteros: ${balance.cents}.`,
      );
    }
    if (seen.has(balance.player)) {
      throw new Error(`Jugador repetido: ${balance.player}.`);
    }
    seen.add(balance.player);
    sum += balance.cents;
  }

  if (sum !== 0) {
    const amount = Math.abs(sum);
    const detail =
      sum > 0
        ? amount === 1
          ? "sobra 1 céntimo"
          : `sobran ${amount} céntimos`
        : amount === 1
          ? "falta 1 céntimo"
          : `faltan ${amount} céntimos`;
    throw new Error(`Los saldos no suman cero: ${detail}.`);
  }
}

function lowestBit(mask: number): number {
  return mask & -mask;
}

function popcount(mask: number): number {
  if (mask < 0) return Number.MAX_SAFE_INTEGER;
  let count = 0;
  for (let value = mask; value !== 0; value &= value - 1) count++;
  return count;
}

function compareNames(a: string, b: string): number {
  return a < b ? -1 : a > b ? 1 : 0;
}

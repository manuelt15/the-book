import { FakeStore } from "./fake-store";
import { addRebuy, closeSession, createSession } from "./service";
import type { PlayerRow } from "./store";

/**
 * El libro de la demo: las tres sesiones ficticias con las que se enseña la app cuando no hay
 * Supabase configurado. Se siembra con las mismas funciones de servicio que usan las pantallas,
 * así que lo que se ve en la demo cumple los mismos invariantes que lo real (bote al céntimo,
 * recompras solo en sesiones abiertas, cajas escritas al cerrar).
 *
 * Los nombres y los importes son inventados. Ningún dato de la demo sale de una partida real.
 */

interface SeedPlayer {
  name: string;
  buyInCents: number;
  rebuysCents?: number[];
  /** Sin caja, la sesión se queda abierta. */
  cashOutCents?: number;
}

interface SeedSession {
  playedOn: string;
  place: string;
  players: SeedPlayer[];
}

/** De la más reciente a la más antigua, que es el orden en el que se listan las sesiones. */
const SEEDS: SeedSession[] = [
  {
    playedOn: "2026-11-28",
    place: "Malasaña",
    players: [
      { name: "Ana", buyInCents: 2000, rebuysCents: [2000] },
      { name: "Bruno", buyInCents: 2000, rebuysCents: [1000] },
      { name: "Carla", buyInCents: 2000 },
    ],
  },
  {
    playedOn: "2026-11-21",
    place: "Lavapiés",
    players: [
      { name: "Ana", buyInCents: 2000, rebuysCents: [2000], cashOutCents: 5750 },
      { name: "Bruno", buyInCents: 2000, rebuysCents: [1000], cashOutCents: 1250 },
      { name: "Carla", buyInCents: 2000, cashOutCents: 2000 },
    ],
  },
  {
    playedOn: "2026-11-14",
    place: "Malasaña",
    players: [
      { name: "Ana", buyInCents: 2000, cashOutCents: 1000 },
      { name: "Bruno", buyInCents: 2000, cashOutCents: 2500 },
      { name: "Carla", buyInCents: 2000, cashOutCents: 2500 },
    ],
  },
];

/** Un libro nuevo con las sesiones de la demo. Cada llamada parte de cero. */
export async function seedDemoBook(): Promise<FakeStore> {
  const store = new FakeStore();
  for (const seed of SEEDS) await seedSession(store, seed);
  return store;
}

/**
 * El libro de la demo de este proceso. Vive en `globalThis` porque las pantallas de servidor y las
 * rutas de la API cargan módulos distintos: en una variable de módulo, una sesión creada por la API
 * no aparecería en el listado. Sin persistencia: al reiniciar el servidor vuelven los datos sembrados.
 */
export function demoStore(): Promise<FakeStore> {
  const holder = globalThis as typeof globalThis & { theBookDemoBook?: Promise<FakeStore> };

  holder.theBookDemoBook ??= seedDemoBook().catch((error: unknown) => {
    // Si la siembra falla no se cachea el fallo: la siguiente petición lo vuelve a intentar.
    holder.theBookDemoBook = undefined;
    throw error;
  });

  return holder.theBookDemoBook;
}

async function seedSession(store: FakeStore, seed: SeedSession): Promise<void> {
  const created = await createSession(store, {
    playedOn: seed.playedOn,
    place: seed.place,
    players: seed.players.map((player) => ({ name: player.name, buyInCents: player.buyInCents })),
  });
  if (!created.ok) {
    throw new Error(`La demo no pudo abrir la sesión de ${seed.place}: ${created.error.code}.`);
  }

  const sessionId = created.value.id;
  const players = sortedPlayers(await store.listPlayers(sessionId));

  for (const [index, player] of seed.players.entries()) {
    for (const amountCents of player.rebuysCents ?? []) {
      const rebuy = await addRebuy(store, sessionId, players[index].id, amountCents);
      if (!rebuy.ok) {
        throw new Error(`La demo no pudo añadir una recompra: ${rebuy.error.code}.`);
      }
    }
  }

  if (seed.players.every((player) => player.cashOutCents !== undefined)) {
    const closed = await closeSession(
      store,
      sessionId,
      seed.players.map((player, index) => ({
        playerId: players[index].id,
        amountCents: player.cashOutCents as number,
      })),
    );
    if (!closed.ok) {
      throw new Error(`La demo no pudo cerrar la sesión de ${seed.place}: ${closed.error.code}.`);
    }
  }
}

function sortedPlayers(players: PlayerRow[]): PlayerRow[] {
  return [...players].sort((a, b) => a.position - b.position);
}

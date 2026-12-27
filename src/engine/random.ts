/**
 * Unbiased randomness utilities backed by Web Crypto (`crypto.getRandomValues`),
 * with an optional pluggable RNG function for deterministic unit tests.
 */

export type RngFn = () => number;

/** Returns a uniform float in [0, 1) using crypto.getRandomValues when available. */
export function cryptoRandom(): number {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
    const buf = new Uint32Array(1);
    globalThis.crypto.getRandomValues(buf);
    return buf[0] / 0x100000000;
  }
  return Math.random();
}

/** Returns a uniform integer in [0, maxExclusive). */
export function randomInt(maxExclusive: number, rng: RngFn = cryptoRandom): number {
  if (maxExclusive <= 0) return 0;
  return Math.floor(rng() * maxExclusive);
}

/** Unbiased Fisher-Yates shuffle returning a new array. */
export function shuffle<T>(items: readonly T[], rng: RngFn = cryptoRandom): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = randomInt(i + 1, rng);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

/** Picks one item uniformly at random, or undefined if empty. */
export function pickRandom<T>(items: readonly T[], rng: RngFn = cryptoRandom): T | undefined {
  if (items.length === 0) return undefined;
  return items[randomInt(items.length, rng)];
}

/** Picks up to `count` unique items uniformly at random. */
export function sampleUnique<T>(items: readonly T[], count: number, rng: RngFn = cryptoRandom): T[] {
  if (count <= 0 || items.length === 0) return [];
  if (count >= items.length) return shuffle(items, rng);
  // Partial Fisher-Yates from the end for efficiency and uniformity
  const arr = [...items];
  const result: T[] = [];
  for (let i = 0; i < count; i++) {
    const idx = i + randomInt(arr.length - i, rng);
    const tmp = arr[i];
    arr[i] = arr[idx];
    arr[idx] = tmp;
    result.push(arr[i]);
  }
  return result;
}

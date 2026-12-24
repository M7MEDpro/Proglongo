/** The same numbers as real g++ for the same seed: std::mt19937 and the libstdc++ ways of using it. */
export class Mt19937 {
  readonly seed: bigint;
  /** How many numbers it gave so far. */
  given = 0;
  private state = new Uint32Array(624);
  private at = 624;

  constructor(seed: bigint) {
    this.seed = BigInt.asUintN(32, seed);
    const s = this.state;
    s[0] = Number(this.seed);
    for (let i = 1; i < 624; i++) s[i] = Math.imul(1812433253, s[i - 1] ^ (s[i - 1] >>> 30)) + i;
  }

  copy(): Mt19937 {
    const other = new Mt19937(this.seed);
    other.state = this.state.slice();
    other.at = this.at;
    other.given = this.given;
    return other;
  }

  next(): bigint {
    const s = this.state;
    if (this.at === 624) {
      for (let i = 0; i < 624; i++) {
        const y = (s[i] & 0x80000000) | (s[(i + 1) % 624] & 0x7fffffff);
        s[i] = s[(i + 397) % 624] ^ (y >>> 1) ^ (y & 1 ? 0x9908b0df : 0);
      }
      this.at = 0;
    }
    this.given++;
    let y = s[this.at++];
    y ^= y >>> 11;
    y ^= (y << 7) & 0x9d2c5680;
    y ^= (y << 15) & 0xefc60000;
    y ^= y >>> 18;
    return BigInt(y >>> 0);
  }
}

/** `std::random_device`: every number is a surprise. */
export class Surprise {
  next(): bigint {
    return BigInt(crypto.getRandomValues(new Uint32Array(1))[0]);
  }
}

export type Source = Mt19937 | Surprise;

const FULL = 2n ** 32n;

/** A whole number from `from` to `to`, all equally likely. */
export function whole(source: Source, from: bigint, to: bigint): bigint {
  const range = to - from + 1n;
  if (range >= FULL) return from + source.next();
  let product = source.next() * range;
  if (product % FULL < range) {
    const limit = (FULL - range) % range;
    while (product % FULL < limit) product = source.next() * range;
  }
  return from + product / FULL;
}

/** A number with decimals from `from` up to, but not including, `to`. */
export function real(source: Source, from: number, to: number): number {
  const low = source.next();
  const part = Number(low + source.next() * FULL) / 2 ** 64;
  return Math.min(part, 1 - 2 ** -53) * (to - from) + from;
}

/** `std::shuffle`: takes one random number for every two swaps. */
export function shuffle<T>(items: T[], source: Source) {
  const swap = (i: number, j: bigint) => {
    [items[i], items[Number(j)]] = [items[Number(j)], items[i]];
  };
  let i = 1;
  if (items.length && items.length % 2 === 0) swap(i++, whole(source, 0n, 1n));
  while (i < items.length) {
    const n = BigInt(i) + 1n;
    const x = whole(source, 0n, n * (n + 1n) - 1n);
    swap(i++, x / (n + 1n));
    swap(i++, x % (n + 1n));
  }
}

/** Turns random bits into the numbers you asked for. */
export class Dist {
  readonly from: bigint | number;
  readonly to: bigint | number;
  constructor(from: bigint | number, to: bigint | number) {
    this.from = from;
    this.to = to;
  }
}

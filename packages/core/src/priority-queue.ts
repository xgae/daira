/**
 * A binary min-heap ordered by a caller-supplied comparator.
 *
 * The kernel uses it as its event queue: events are ordered by simulation
 * time, then delta cycle, then insertion sequence (Master Brief §6.3). A
 * total-order comparator (including a unique insertion sequence) makes the
 * pop order fully deterministic regardless of internal heap arrangement.
 */

export type Compare<T> = (a: T, b: T) => number;

/** Numeric comparator for the default (ascending) case. */
export function compareNumbers(a: number, b: number): number {
  return a - b;
}

export class MinHeap<T> {
  private readonly items: T[] = [];
  private readonly cmp: Compare<T>;

  constructor(cmp?: Compare<T>) {
    this.cmp = cmp ?? ((a, b) => (a as unknown as number) - (b as unknown as number));
  }

  get size(): number {
    return this.items.length;
  }

  peek(): T | undefined {
    return this.items[0];
  }

  push(item: T): void {
    this.items.push(item);
    let i = this.items.length - 1;
    while (i > 0) {
      const parent = (i - 1) >> 1;
      if (this.cmp(this.items[i]!, this.items[parent]!) < 0) {
        const tmp = this.items[i]!;
        this.items[i] = this.items[parent]!;
        this.items[parent] = tmp;
        i = parent;
      } else break;
    }
  }

  pop(): T {
    if (this.items.length === 0) throw new Error('MinHeap.pop on empty heap');
    const top = this.items[0]!;
    const last = this.items.pop()!;
    if (this.items.length > 0) {
      this.items[0] = last;
      let i = 0;
      const n = this.items.length;
      for (;;) {
        const left = i * 2 + 1;
        const right = left + 1;
        let smallest = i;
        if (left < n && this.cmp(this.items[left]!, this.items[smallest]!) < 0) smallest = left;
        if (right < n && this.cmp(this.items[right]!, this.items[smallest]!) < 0) smallest = right;
        if (smallest === i) break;
        const tmp = this.items[i]!;
        this.items[i] = this.items[smallest]!;
        this.items[smallest] = tmp;
        i = smallest;
      }
    }
    return top;
  }
}

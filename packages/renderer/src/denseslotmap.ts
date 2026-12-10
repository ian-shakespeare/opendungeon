import type { Serialize } from "./utils";
import { error, ok, type Result } from "@opendungeon/result";

type DeserializeFunc<T> = (bytes: Uint8Array<ArrayBuffer>) => Result<T, string>;

export class DenseSlotMap<T extends Serialize> {
  private buffer: Uint8Array<ArrayBuffer>;
  private elementByteSize: number;
  private reuseSlots: number[];
  private slots: (number | null)[];
  private deserialize: DeserializeFunc<T>;
  private _count: number;

  readonly capacity: number;

  constructor(elementByteSize: number, capacity: number, deserialize: DeserializeFunc<T>) {
    this.buffer = new Uint8Array(elementByteSize * capacity);
    this.elementByteSize = elementByteSize;
    this.reuseSlots = [];
    this.slots = [];
    this._count = 0;
    this.capacity = capacity;
    this.deserialize = deserialize;
  }

  get bytes(): Uint8Array<ArrayBuffer> {
    return this.buffer.subarray(0, this.elementByteSize * this._count);
  }

  get count(): number {
    return this._count;
  }

  insert(value: T): Result<number, string> {
    if (this._count >= this.capacity) {
      return error("Map is at capacity.");
    }

    const index = this.elementByteSize * this._count;
    this._count++;

    const offset = index * this.elementByteSize;
    this.buffer.set(value.serialize(), offset);

    const slot =
      this.reuseSlots.length >= 1
        ? this.reuseSlots.shift()!
        : (() => {
            const slot = this.slots.length;
            this.slots.push(null);
            return slot;
          })();

    this.slots[slot] = index;
    return ok(slot);
  }

  delete(slot: number): Result<void, string> {
    const index = this.slots[slot];
    if (index === null || index === undefined) {
      return error("Invalid slot.");
    }

    const isTail = index === this._count - 1;
    if (isTail) {
      this.slots[slot] = null;
      this.reuseSlots.push(slot);
      this._count--;
      return ok(undefined);
    }

    const lastIndexSlot = this.slots.findIndex((index) => index === this._count - 1);
    if (lastIndexSlot < 0) {
      return error("Last element has no valid slot.");
    }

    const lastElementOffset = this.elementByteSize * (this._count - 1);
    const lastElement = this.buffer.subarray(
      lastElementOffset,
      lastElementOffset + this.elementByteSize,
    );

    const offset = index * this.elementByteSize;
    this.buffer.set(lastElement, offset);
    this.slots[lastIndexSlot] = index;
    this.reuseSlots.push(slot);
    this._count--;

    return ok(undefined);
  }

  get(slot: number): Result<T, string> {
    const index = this.slots[slot];
    if (index === null || index === undefined) {
      return error("Invalid slot.");
    }

    const offset = index * this.elementByteSize;
    const bytes = this.buffer.subarray(offset, offset + this.elementByteSize);

    const result = this.deserialize(bytes);
    if (!result.ok) {
      return result;
    }

    return ok(result.value);
  }

  set(slot: number, value: T): Result<void, string> {
    const index = this.slots[slot];
    if (index === null || index === undefined) {
      return error("Invalid slot.");
    }

    const offset = index * this.elementByteSize;
    this.buffer.set(value.serialize(), offset);

    return ok(undefined);
  }
}

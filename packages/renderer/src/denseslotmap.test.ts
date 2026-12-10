import { DenseSlotMap } from "./denseslotmap";
import type { Serialize } from "./utils";
import { ok, unwrap, type Result } from "@opendungeon/result";
import { describe, expect, test } from "bun:test";

class Basic implements Serialize {
  constructor(public value: number) {}

  static get byteSize(): number {
    return 1;
  }

  serialize(): Uint8Array<ArrayBuffer> {
    return new Uint8Array([this.value]);
  }
}

function deserializeBasic(bytes: Uint8Array<ArrayBuffer>): Result<Basic, string> {
  const value = bytes.at(0) ?? 0;
  return ok(new Basic(value));
}

describe.concurrent("DenseSlotMap", () => {
  test("insert adds element", () => {
    const map = new DenseSlotMap(Basic.byteSize, 1, deserializeBasic);
    expect(map.count).toBe(0);

    map.insert(new Basic(1));
    expect(map.count).toBe(1);
    expect(map.bytes).toEqual(new Uint8Array([1]));
  });

  test("insert reuses empty slot", () => {
    const map = new DenseSlotMap(Basic.byteSize, 3, deserializeBasic);
    const firstSlot = unwrap(map.insert(new Basic(1)));
    map.insert(new Basic(2));
    map.insert(new Basic(3));

    expect(map.count).toBe(3);
    expect(map.bytes).toEqual(new Uint8Array([1, 2, 3]));
    expect(map.delete(firstSlot).ok).toBe(true);
    expect(map.count).toBe(2);
    expect(map.bytes).toEqual(new Uint8Array([3, 2]));

    const reusedSlot = unwrap(map.insert(new Basic(4)));
    expect(map.count).toBe(3);
    expect(map.bytes).toEqual(new Uint8Array([3, 2, 4]));
    expect(reusedSlot).toBe(firstSlot);
  });

  test("insert rejects at capacity", () => {
    const map = new DenseSlotMap(Basic.byteSize, 1, deserializeBasic);
    map.insert(new Basic(1));
    expect(map.count).toBe(1);
    expect(map.bytes).toEqual(new Uint8Array([1]));

    const result = map.insert(new Basic(2));
    expect(result.ok).toBe(false);
  });

  test("delete single element map", () => {
    const map = new DenseSlotMap(Basic.byteSize, 3, deserializeBasic);
    const slot = unwrap(map.insert(new Basic(1)));

    expect(map.count).toBe(1);
    expect(map.bytes).toEqual(new Uint8Array([1]));
    expect(map.delete(slot).ok).toBe(true);
    expect(map.count).toBe(0);
    expect(map.bytes).toEqual(new Uint8Array([]));
  });

  test("delete last shortens bytes", () => {
    const map = new DenseSlotMap(Basic.byteSize, 3, deserializeBasic);
    map.insert(new Basic(1));
    map.insert(new Basic(2));
    const lastSlot = unwrap(map.insert(new Basic(3)));

    expect(map.count).toBe(3);
    expect(map.bytes).toEqual(new Uint8Array([1, 2, 3]));
    expect(map.delete(lastSlot).ok).toBe(true);
    expect(map.count).toBe(2);
    expect(map.bytes).toEqual(new Uint8Array([1, 2]));
  });

  test("delete rearranges bytes", () => {
    const map = new DenseSlotMap(Basic.byteSize, 3, deserializeBasic);
    const firstSlot = unwrap(map.insert(new Basic(1)));
    map.insert(new Basic(2));
    map.insert(new Basic(3));

    expect(map.count).toBe(3);
    expect(map.bytes).toEqual(new Uint8Array([1, 2, 3]));
    expect(map.delete(firstSlot).ok).toBe(true);
    expect(map.count).toBe(2);
    expect(map.bytes).toEqual(new Uint8Array([3, 2]));
  });

  test("get new slot", () => {
    const map = new DenseSlotMap(Basic.byteSize, 1, deserializeBasic);
    const slot = unwrap(map.insert(new Basic(1)));
    const basic = unwrap(map.get(slot));
    expect(basic.value).toBe(1);
  });

  test("get reused slot", () => {
    const map = new DenseSlotMap(Basic.byteSize, 3, deserializeBasic);
    const firstSlot = unwrap(map.insert(new Basic(1)));
    map.insert(new Basic(2));
    map.insert(new Basic(3));

    expect(map.count).toBe(3);
    expect(map.bytes).toEqual(new Uint8Array([1, 2, 3]));
    expect(map.delete(firstSlot).ok).toBe(true);
    expect(map.count).toBe(2);
    expect(map.bytes).toEqual(new Uint8Array([3, 2]));

    const reusedSlot = unwrap(map.insert(new Basic(4)));
    const basic = unwrap(map.get(reusedSlot));
    expect(basic.value).toBe(4);
  });

  test("get nonexistent slot", () => {
    const map = new DenseSlotMap(Basic.byteSize, 1, deserializeBasic);
    const result = map.get(0);
    expect(result.ok).toBe(false);
  });

  test("set new slot", () => {
    const map = new DenseSlotMap(Basic.byteSize, 1, deserializeBasic);
    const slot = unwrap(map.insert(new Basic(1)));
    const basic = unwrap(map.get(slot));
    expect(basic.value).toBe(1);

    map.set(slot, new Basic(2));
    const updated = unwrap(map.get(slot));
    expect(updated.value).toBe(2);
  });

  test("set reused slot", () => {
    const map = new DenseSlotMap(Basic.byteSize, 3, deserializeBasic);
    const firstSlot = unwrap(map.insert(new Basic(1)));
    map.insert(new Basic(2));
    map.insert(new Basic(3));

    expect(map.count).toBe(3);
    expect(map.bytes).toEqual(new Uint8Array([1, 2, 3]));
    expect(map.delete(firstSlot).ok).toBe(true);
    expect(map.count).toBe(2);
    expect(map.bytes).toEqual(new Uint8Array([3, 2]));

    const reusedSlot = unwrap(map.insert(new Basic(4)));
    const basic = unwrap(map.get(reusedSlot));
    expect(basic.value).toBe(4);

    map.set(reusedSlot, new Basic(5));
    const updated = unwrap(map.get(reusedSlot));
    expect(updated.value).toBe(5);
  });

  test("set nonexistent slot", () => {
    const map = new DenseSlotMap(Basic.byteSize, 1, deserializeBasic);
    const result = map.set(0, new Basic(1));
    expect(result.ok).toBe(false);
  });
});

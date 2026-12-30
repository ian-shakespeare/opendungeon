import { Quaternion } from "./quaternion";
import { describe, expect, test } from "bun:test";

describe.concurrent("Quaternion", () => {
  test("fromBuffer throws on invalid buffer size", () => {
    const buffer = new Uint8Array(0);
    expect(() => Quaternion.fromBuffer(buffer.buffer)).toThrow(TypeError);
  });

  test("get retrieves buffer values", () => {
    const buffer = new Float32Array([1, 2, 3, 4]);
    const quaternion = Quaternion.fromBuffer(buffer.buffer);
    expect(quaternion.x).toBe(1);
    expect(quaternion.y).toBe(2);
    expect(quaternion.z).toBe(3);
    expect(quaternion.w).toBe(4);
  });

  test("set updates buffer values", () => {
    const buffer = new Float32Array([1, 2, 3, 4]);
    const quaternion = Quaternion.fromBuffer(buffer.buffer);
    quaternion.x = 5;
    quaternion.y = 6;
    quaternion.z = 7;
    quaternion.w = 8;
    expect(buffer).toEqual(new Float32Array([5, 6, 7, 8]));
  });

  test("copy overwrites this", () => {
    const a = Quaternion.fromValues(1, 2, 3, 4);
    const b = Quaternion.fromValues(5, 6, 7, 8);
    a.copy(b);
    expect(a.x).toBe(5);
    expect(a.y).toBe(6);
    expect(a.z).toBe(7);
    expect(a.w).toBe(8);
  });

  test("slerp t = 0", () => {
    const a = Quaternion.fromValues(0, 0, 0, 0);
    const b = Quaternion.fromValues(1, 1, 1, 1);
    const c = a.slerp(b, 0);
    expect(c.x).toBe(0);
    expect(c.y).toBe(0);
    expect(c.z).toBe(0);
    expect(c.w).toBe(0);
  });

  test("slerp t = 0.5", () => {
    const a = Quaternion.fromValues(0, 0, 0, 0);
    const b = Quaternion.fromValues(1, 1, 1, 1);
    const c = a.slerp(b, 0.5);
    expect(c.x).toBeCloseTo(0.7071067691);
    expect(c.y).toBeCloseTo(0.7071067691);
    expect(c.z).toBeCloseTo(0.7071067691);
    expect(c.w).toBeCloseTo(0.7071067691);
  });

  test("slerp t = 1", () => {
    const a = Quaternion.fromValues(0, 0, 0, 0);
    const b = Quaternion.fromValues(1, 1, 1, 1);
    const c = a.slerp(b, 1);
    expect(c.x).toBe(1);
    expect(c.y).toBe(1);
    expect(c.z).toBe(1);
    expect(c.w).toBe(1);
  });
});

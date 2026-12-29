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
});

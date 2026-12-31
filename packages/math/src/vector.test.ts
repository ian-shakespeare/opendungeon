import { Vector } from "./vector";
import { describe, expect, test } from "bun:test";

describe.concurrent("Vector", () => {
  test("fromBuffer throws on invalid buffer size", () => {
    const buffer = new Uint8Array(0);
    expect(() => Vector.fromBuffer(buffer.buffer)).toThrow(TypeError);
  });

  test("get retrieves buffer values", () => {
    const buffer = new Float32Array([1, 2, 3]);
    const vector = Vector.fromBuffer(buffer.buffer);
    expect(vector.x).toBe(1);
    expect(vector.y).toBe(2);
    expect(vector.z).toBe(3);
  });

  test("set updates buffer values", () => {
    const buffer = new Float32Array([1, 2, 3]);
    const vector = Vector.fromBuffer(buffer.buffer);
    vector.x = 4;
    vector.y = 5;
    vector.z = 6;
    expect(buffer).toEqual(new Float32Array([4, 5, 6]));
  });

  test("normalize single axis", () => {
    const vector = Vector.fromValues(0, 5, 0);
    vector.normalize();
    expect(vector.x).toBe(0);
    expect(vector.y).toBe(1);
    expect(vector.z).toBe(0);
  });

  test("normalize multi axis", () => {
    const vector = Vector.fromValues(3, 4, 5);
    vector.normalize();
    expect(vector.x).toBeCloseTo(0.4242640734, 10);
    expect(vector.y).toBeCloseTo(0.565685451, 10);
    expect(vector.z).toBeCloseTo(0.7071067691, 10);
  });

  test("normalize zero", () => {
    const vector = Vector.zero();
    vector.normalize();
    expect(vector.x).toBe(0);
    expect(vector.y).toBe(0);
    expect(vector.z).toBe(0);
  });

  test("toNormalized clones original", () => {
    const vector = Vector.fromValues(0, 5, 0);
    const normalized = vector.toNormalized();
    expect(normalized.x).toBe(0);
    expect(normalized.y).toBe(1);
    expect(normalized.z).toBe(0);

    normalized.x = 1;
    normalized.y = 0;
    expect(vector.x).toBe(0);
    expect(vector.y).toBe(5);
    expect(vector.z).toBe(0);
  });

  test("copy overwrites this", () => {
    const a = Vector.fromValues(1, 2, 3);
    const b = Vector.fromValues(4, 5, 6);
    a.copy(b);
    expect(a.x).toBe(4);
    expect(a.y).toBe(5);
    expect(a.z).toBe(6);
  });

  test("lerp t = 0", () => {
    const a = Vector.fromValues(0, 0, 0);
    const b = Vector.fromValues(1, 1, 1);
    const c = a.lerp(b, 0);
    expect(c.x).toBe(0);
    expect(c.y).toBe(0);
    expect(c.z).toBe(0);
  });

  test("lerp t = 0.5", () => {
    const a = Vector.fromValues(0, 0, 0);
    const b = Vector.fromValues(1, 1, 1);
    const c = a.lerp(b, 0.5);
    expect(c.x).toBe(0.5);
    expect(c.y).toBe(0.5);
    expect(c.z).toBe(0.5);
  });

  test("lerp t = 1", () => {
    const a = Vector.fromValues(0, 0, 0);
    const b = Vector.fromValues(1, 1, 1);
    const c = a.lerp(b, 1);
    expect(c.x).toBe(1);
    expect(c.y).toBe(1);
    expect(c.z).toBe(1);
  });
});

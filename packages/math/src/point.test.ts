import { Point } from "./point";
import { describe, expect, test } from "bun:test";

describe.concurrent("Point", () => {
  test("fromBuffer throws on invalid buffer size", () => {
    const buffer = new Uint8Array(0);
    expect(() => Point.fromBuffer(buffer.buffer)).toThrow(TypeError);
  });

  test("get retrieves buffer values", () => {
    const buffer = new Float32Array([1, 2]);
    const point = Point.fromBuffer(buffer.buffer);
    expect(point.x).toBe(1);
    expect(point.y).toBe(2);
  });

  test("set updates buffer values", () => {
    const buffer = new Float32Array([1, 2]);
    const point = Point.fromBuffer(buffer.buffer);
    point.x = 3;
    point.y = 4;
    expect(buffer).toEqual(new Float32Array([3, 4]));
  });
});

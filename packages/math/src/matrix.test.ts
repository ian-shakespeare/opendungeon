import { Matrix } from "./matrix";
import { Quaternion } from "./quaternion";
import { Vector } from "./vector";
import { describe, expect, test } from "bun:test";

const THETA = 0.5 * Math.PI;

describe.concurrent("Matrix", () => {
  test("fromBuffer throws on invalid buffer size", () => {
    const buffer = new Uint8Array(0);
    expect(() => Matrix.fromBuffer(buffer.buffer)).toThrow(TypeError);
  });

  test("fromQuaternion identity", () => {
    const quaternion = Quaternion.fromValues(0, 0, 0, 1);
    const matrix = Matrix.fromQuaternion(quaternion);

    // prettier-ignore
    const expected = new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    ]);
    expect(matrix.values).toEqual(expected);
  });

  test("fromQuaternion known result", () => {
    const quaternion = Quaternion.fromValues(1, 2, 3, 4);
    const matrix = Matrix.fromQuaternion(quaternion);

    // prettier-ignore
    const expected = new Float32Array([
      0.13333334028720856, 0.9333333373069763, -0.3333333432674408, 0,
      -0.6666666865348816, 0.3333333432674408, 0.6666666865348816, 0,
      0.7333333492279053, 0.13333334028720856, 0.6666666865348816, 0,
      0, 0, 0, 1,
    ]);

    expect(matrix.values).toEqual(expected);
  });

  test("at retrieves buffer values", () => {
    // prettier-ignore
    const buffer = new Float32Array([
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    ]);
    const matrix = Matrix.fromBuffer(buffer.buffer);

    expect(matrix.at(0, 0)).toBe(1);
    expect(matrix.at(0, 1)).toBe(2);
    expect(matrix.at(0, 2)).toBe(3);
    expect(matrix.at(0, 3)).toBe(4);
    expect(matrix.at(1, 0)).toBe(5);
    expect(matrix.at(1, 1)).toBe(6);
    expect(matrix.at(1, 2)).toBe(7);
    expect(matrix.at(1, 3)).toBe(8);
    expect(matrix.at(2, 0)).toBe(9);
    expect(matrix.at(2, 1)).toBe(10);
    expect(matrix.at(2, 2)).toBe(11);
    expect(matrix.at(2, 3)).toBe(12);
    expect(matrix.at(3, 0)).toBe(13);
    expect(matrix.at(3, 1)).toBe(14);
    expect(matrix.at(3, 2)).toBe(15);
    expect(matrix.at(3, 3)).toBe(16);
  });

  test("set updates buffer values", () => {
    // prettier-ignore
    const buffer = new Float32Array([
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    ]);
    const matrix = Matrix.fromBuffer(buffer.buffer);
    matrix.set(0, 0, 17);
    matrix.set(0, 1, 18);
    matrix.set(0, 2, 19);
    matrix.set(0, 3, 20);
    matrix.set(1, 0, 21);
    matrix.set(1, 1, 22);
    matrix.set(1, 2, 23);
    matrix.set(1, 3, 24);
    matrix.set(2, 0, 25);
    matrix.set(2, 1, 26);
    matrix.set(2, 2, 27);
    matrix.set(2, 3, 28);
    matrix.set(3, 0, 29);
    matrix.set(3, 1, 30);
    matrix.set(3, 2, 31);
    matrix.set(3, 3, 32);

    // prettier-ignore
    expect(buffer).toEqual(new Float32Array([
      17, 18, 19, 20,
      21, 22, 23, 24,
      25, 26, 27, 28,
      29, 30, 31, 32,
    ]));
  });

  test("equals true", () => {
    // prettier-ignore
    const a = Matrix.fromValues(
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    );
    // prettier-ignore
    const b = Matrix.fromValues(
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    );

    expect(a.equals(b)).toBe(true);
  });

  test("equals false", () => {
    // prettier-ignore
    const a = Matrix.fromValues(
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    );

    // prettier-ignore
    const b = Matrix.fromValues(
      17, 18, 19, 20,
      21, 22, 23, 24,
      25, 26, 27, 28,
      29, 30, 31, 32,
    );

    expect(a.equals(b)).toBe(false);
  });

  test("fromTranslation", () => {
    const matrix = Matrix.fromTranslation(Vector.fromValues(2, 3, 4));

    // prettier-ignore
    const expected = new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      2, 3, 4, 1,
    ]);
    expect(matrix.values).toEqual(expected);
  });

  test("fromScale", () => {
    const matrix = Matrix.fromScale(Vector.fromValues(2, 3, 4));

    // prettier-ignore
    const expected = new Float32Array([
      2, 0, 0, 0,
      0, 3, 0, 0,
      0, 0, 4, 0,
      0, 0, 0, 1,
    ]);
    expect(matrix.values).toEqual(expected);
  });

  test("fromRotationX", () => {
    const matrix = Matrix.fromRotationX(THETA);

    const c = Math.cos(THETA);
    const s = Math.sin(THETA);
    // prettier-ignore
    const expected = new Float32Array([
      1, 0, 0, 0,
      0, c, s, 0,
      0, -s, c, 0,
      0, 0, 0, 1,
    ]);
    expect(matrix.values).toEqual(expected);
  });

  test("fromRotationY", () => {
    const matrix = Matrix.fromRotationY(THETA);

    const c = Math.cos(THETA);
    const s = Math.sin(THETA);
    // prettier-ignore
    const expected = new Float32Array([
      c, 0, -s, 0,
      0, 1, 0, 0,
      s, 0, c, 0,
      0, 0, 0, 1,
    ]);
    expect(matrix.values).toEqual(expected);
  });

  test("fromRotationZ", () => {
    const matrix = Matrix.fromRotationZ(THETA);

    const c = Math.cos(THETA);
    const s = Math.sin(THETA);
    // prettier-ignore
    const expected = new Float32Array([
      c, s, 0, 0,
      -s, c, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    ]);
    expect(matrix.values).toEqual(expected);
  });

  test("fromRotation basic x", () => {
    const matrix = Matrix.fromRotation(Vector.fromValues(1, 0, 0), THETA);

    const c = Math.cos(THETA);
    const s = Math.sin(THETA);
    // prettier-ignore
    const expected = new Float32Array([
      1, 0, 0, 0,
      0, c, s, 0,
      0, -s, c, 0,
      0, 0, 0, 1,
    ]);
    expect(Array.from(matrix.values)).toEqual(Array.from(expected, (n) => expect.closeTo(n, 10)));
  });

  test("fromRotation basic y", () => {
    const matrix = Matrix.fromRotation(Vector.fromValues(0, 1, 0), THETA);

    const c = Math.cos(THETA);
    const s = Math.sin(THETA);
    // prettier-ignore
    const expected = new Float32Array([
      c, 0, -s, 0,
      0, 1, 0, 0,
      s, 0, c, 0,
      0, 0, 0, 1,
    ]);
    expect(Array.from(matrix.values)).toEqual(Array.from(expected, (n) => expect.closeTo(n, 10)));
  });

  test("fromRotation basic z", () => {
    const matrix = Matrix.fromRotation(Vector.fromValues(0, 0, 1), THETA);

    const c = Math.cos(THETA);
    const s = Math.sin(THETA);
    // prettier-ignore
    const expected = new Float32Array([
      c, s, 0, 0,
      -s, c, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    ]);
    expect(Array.from(matrix.values)).toEqual(Array.from(expected, (n) => expect.closeTo(n, 10)));
  });

  test("fromRotation custom axis", () => {
    const matrix = Matrix.fromRotation(Vector.fromValues(1, 2, 3), THETA);

    // prettier-ignore
    const expected = new Float32Array([
      0.0714285672, 0.9446408749, -0.3202367723, 0,
      -0.6589266062, 0.2857142687, 0.6958326697, 0,
      0.7488082051, 0.1613101959, 0.6428571939, 0,
      0, 0, 0, 1,
    ]);
    expect(Array.from(matrix.values)).toEqual(Array.from(expected, (n) => expect.closeTo(n, 10)));
  });

  test("multiply identity", () => {
    // prettier-ignore
    const a = Matrix.fromValues(
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    );
    const i = Matrix.identity();

    expect(a.multiply(i).values).toEqual(a.values);
    expect(i.multiply(a).values).toEqual(a.values);
  });

  test("multiply known result", () => {
    // prettier-ignore
    const a = Matrix.fromValues(
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    );

    // prettier-ignore
    const b = Matrix.fromValues(
      17, 18, 19, 20,
      21, 22, 23, 24,
      25, 26, 27, 28,
      29, 30, 31, 32,
    );

    // prettier-ignore
    const c = new Float32Array([
      538, 612, 686, 760,
      650, 740, 830, 920,
      762, 868, 974, 1080,
      874, 996, 1118, 1240,
    ]);

    expect(a.multiply(b).values).toEqual(c);
  });

  test("multiply order", () => {
    const t = Matrix.fromTranslation(Vector.fromValues(1, 2, 3));
    const s = Matrix.fromScale(Vector.fromValues(2, 3, 4));

    // prettier-ignore
    const tsExpected = new Float32Array([
      2, 0, 0, 0,
      0, 3, 0, 0,
      0, 0, 4, 0,
      1, 2, 3, 1,
    ]);

    // prettier-ignore
    const stExpected = new Float32Array([
      2, 0, 0, 0,
      0, 3, 0, 0,
      0, 0, 4, 0,
      2, 6, 12, 1,
    ]);

    expect(t.multiply(s).values).toEqual(tsExpected);
    expect(s.multiply(t).values).toEqual(stExpected);
  });

  test("multiply associative", () => {
    // prettier-ignore
    const a = Matrix.fromValues(
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    );

    // prettier-ignore
    const b = Matrix.fromValues(
      17, 18, 19, 20,
      21, 22, 23, 24,
      25, 26, 27, 28,
      29, 30, 31, 32,
    );

    // prettier-ignore
    const c = Matrix.fromValues(
      33, 34, 35, 36,
      37, 38, 39, 40,
      41, 42, 43, 44,
      45, 46, 47, 48,
    );

    const lhs = a.multiply(b).multiply(c);
    const rhs = a.multiply(b.multiply(c));
    expect(lhs.values).toEqual(rhs.values);
  });

  test("multiply inputs unchanged", () => {
    // prettier-ignore
    const a = Matrix.fromValues(
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    );

    // prettier-ignore
    const b = Matrix.fromValues(
      17, 18, 19, 20,
      21, 22, 23, 24,
      25, 26, 27, 28,
      29, 30, 31, 32,
    );

    // prettier-ignore
    const aExpected = new Float32Array([
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    ]);

    // prettier-ignore
    const bExpected = new Float32Array([
      17, 18, 19, 20,
      21, 22, 23, 24,
      25, 26, 27, 28,
      29, 30, 31, 32,
    ]);

    a.multiply(b);
    expect(a.values).toEqual(aExpected);
    expect(b.values).toEqual(bExpected);

    b.multiply(a);
    expect(a.values).toEqual(aExpected);
    expect(b.values).toEqual(bExpected);
  });

  test("multiplyInPlace associative", () => {
    // prettier-ignore
    const a = Matrix.fromValues(
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    );

    // prettier-ignore
    const b = Matrix.fromValues(
      17, 18, 19, 20,
      21, 22, 23, 24,
      25, 26, 27, 28,
      29, 30, 31, 32,
    );

    // prettier-ignore
    const c = Matrix.fromValues(
      33, 34, 35, 36,
      37, 38, 39, 40,
      41, 42, 43, 44,
      45, 46, 47, 48,
    );

    const lhs = a.multiply(b);
    lhs.multiplyInPlace(c);
    const rhs = a.multiply(b.multiply(c));
    expect(lhs.values).toEqual(rhs.values);
  });

  test("multiplyInPlace modifies original", () => {
    // prettier-ignore
    const a = Matrix.fromValues(
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    );

    // prettier-ignore
    const b = Matrix.fromValues(
      17, 18, 19, 20,
      21, 22, 23, 24,
      25, 26, 27, 28,
      29, 30, 31, 32,
    );

    // prettier-ignore
    const notExpected = new Float32Array([
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    ]);

    a.multiplyInPlace(b);
    expect(a.values).not.toEqual(notExpected);
  });

  test("identity overwrites existing matrix", () => {
    // prettier-ignore
    const a = Matrix.fromValues(
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    );
    a.identity();

    // prettier-ignore
    const expected = new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    ]);

    expect(a.values).toEqual(expected);
  });

  test("translate identity", () => {
    // prettier-ignore
    const i = Matrix.identity();
    i.translate(Vector.fromValues(1, 2, 3));

    // prettier-ignore
    const expected = new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      1, 2, 3, 1,
    ]);

    expect(i.values).toEqual(expected);
  });

  test("translate known result", () => {
    // prettier-ignore
    const a = Matrix.fromValues(
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    );
    a.translate(Vector.fromValues(1, 2, 3));

    // prettier-ignore
    const expected = new Float32Array([
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      51, 58, 65, 72
    ]);

    expect(a.values).toEqual(expected);
  });

  test("rotate identity", () => {
    const i = Matrix.identity();
    i.rotate(Quaternion.fromValues(0, 0, 0, 1));

    // prettier-ignore
    const expected = new Float32Array([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    ]);
    expect(Array.from(i.values)).toEqual(Array.from(expected, (n) => expect.closeTo(n, 6)));
  });

  test("rotate known result", () => {
    // prettier-ignore
    const a = Matrix.fromValues(
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    );
    a.rotate(Quaternion.fromValues(1, 2, 3, 4));

    // prettier-ignore
    const expected = new Float32Array([
      1.7999999523162842, 2.5333333015441895, 3.2666666507720947, 4,
      7, 7.333333492279053, 7.6666669845581055, 8,
      7.400000095367432, 8.933333396911621, 10.466667175292969, 12,
      13, 14, 15, 16,
    ]);

    expect(a.values).toEqual(expected);
  });

  test("scale identity", () => {
    const i = Matrix.identity();
    i.scale(Vector.fromValues(1, 2, 3));

    // prettier-ignore
    const expected = new Float32Array([
      1, 0, 0, 0,
      0, 2, 0, 0,
      0, 0, 3, 0,
      0, 0, 0, 1,
    ]);

    expect(i.values).toEqual(expected);
  });

  test("scale known result", () => {
    // prettier-ignore
    const a = Matrix.fromValues(
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    );
    a.scale(Vector.fromValues(1, 2, 3));

    // prettier-ignore
    const expected = new Float32Array([
      1, 2, 3, 4,
      10, 12, 14, 16,
      27, 30, 33, 36,
      13, 14, 15, 16,
    ]);
    expect(a.values).toEqual(expected);
  });

  test("copy overwrites this", () => {
    // prettier-ignore
    const a = Matrix.fromValues(
      1, 2, 3, 4,
      5, 6, 7, 8,
      9, 10, 11, 12,
      13, 14, 15, 16,
    );

    // prettier-ignore
    const b = Matrix.fromValues(
      17, 18, 19, 20,
      21, 22, 23, 24,
      25, 26, 27, 28,
      29, 30, 31, 32,
    );

    a.copy(b);
    // prettier-ignore
    const expected = new Float32Array([
      17, 18, 19, 20,
      21, 22, 23, 24,
      25, 26, 27, 28,
      29, 30, 31, 32,
    ]);

    expect(a.values).toEqual(expected);
  });
});

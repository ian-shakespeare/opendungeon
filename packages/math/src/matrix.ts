import type { Quaternion } from "./quaternion";
import { Vector } from "./vector";

export class Matrix {
  private nums: Float32Array<ArrayBuffer>;

  private constructor(nums: Float32Array<ArrayBuffer>) {
    if (nums.length !== Matrix.ELEMENT_COUNT) {
      throw new TypeError("Matrix must be a sixteen element array.");
    }

    this.nums = nums;
  }

  static get ELEMENT_COUNT(): number {
    return 16;
  }

  static get BYTE_SIZE(): number {
    return Float32Array.BYTES_PER_ELEMENT * this.ELEMENT_COUNT;
  }

  // prettier-ignore
  static fromValues(
    a00: number, a01: number, a02: number, a03: number,
    a10: number, a11: number, a12: number, a13: number,
    a20: number, a21: number, a22: number, a23: number,
    a30: number, a31: number, a32: number, a33: number,
  ): Matrix {
    // prettier-ignore
    const nums = new Float32Array([
      a00, a01, a02, a03, // column 0
      a10, a11, a12, a13, // column 1
      a20, a21, a22, a23, // column 2
      a30, a31, a32, a33, // column 3
    ]);
    return new Matrix(nums);
  }

  static zero(): Matrix {
    // prettier-ignore
    return Matrix.fromValues(
      0, 0, 0, 0,
      0, 0, 0, 0,
      0, 0, 0, 0,
      0, 0, 0, 0,
    );
  }

  static identity(): Matrix {
    // prettier-ignore
    return Matrix.fromValues(
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    );
  }

  /**
   * Create a vector in the given buffer. Uses existing values, which may be undefined.
   *
   * @throws {TypeError} - `buffer` is too small.
   */
  static fromBuffer(buffer: ArrayBuffer, byteOffset: number = 0) {
    if (buffer.byteLength - byteOffset < this.BYTE_SIZE) {
      throw new TypeError("Buffer is too small.");
    }

    const nums = new Float32Array(buffer, byteOffset, this.ELEMENT_COUNT);
    return new Matrix(nums);
  }

  static fromTranslation(translation: Vector): Matrix {
    const { x, y, z } = translation;
    // prettier-ignore
    return Matrix.fromValues(
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      x, y, z, 1,
    );
  }

  static fromScale(scale: Vector): Matrix {
    const { x, y, z } = scale;
    // prettier-ignore
    return Matrix.fromValues(
      x, 0, 0, 0,
      0, y, 0, 0,
      0, 0, z, 0,
      0, 0, 0, 1,
    );
  }

  static fromRotationX(theta: number): Matrix {
    return Matrix.fromRotation(Vector.fromValues(1, 0, 0), theta);
  }

  static fromRotationY(theta: number): Matrix {
    return Matrix.fromRotation(Vector.fromValues(0, 1, 0), theta);
  }

  static fromRotationZ(theta: number): Matrix {
    return Matrix.fromRotation(Vector.fromValues(0, 0, 1), theta);
  }

  /**
   * Create a matrix from an axis and theta rotation.
   * Note that this formula may result in a Gimbal lock.
   *
   * Adapted from [LearnOpenGL.com](https://learnopengl.com/Getting-started/Transformations).
   */
  static fromRotation(axis: Vector, theta: number): Matrix {
    const { x, y, z } = axis.toNormalized();
    const c = Math.cos(theta);
    const s = Math.sin(theta);
    // prettier-ignore
    return Matrix.fromValues(
      c + x * x * (1 - c), y * x * (1 - c) + z * s, z * x * (1 - c) - y * s, 0,
      x * y * (1 - c) - z * s, c + y * y * (1 - c), z * y * (1 - c) + x * s, 0,
      x * z * (1 - c) + y * s, y * z * (1 - c) - x * s, c + z * z * (1 - c), 0,
      0, 0, 0, 1,
    );
  }

  /**
   * Create a matrix from a quaternion rotation.
   *
   * Adapted from Wikipedia's [Quaternion and spacial rotation page](https://en.wikipedia.org/wiki/Quaternions_and_spatial_rotation). Unfortunately the section does not refer to a primary source.
   */
  static fromQuaternion(quaternion: Quaternion): Matrix {
    const { x, y, z, w } = quaternion;
    const qr = w;
    const qi = x;
    const qj = y;
    const qk = z;
    const s = 1 / (qr * qr + qi * qi + qj * qj + qk * qk);

    // prettier-ignore
    return Matrix.fromValues(
      1 - 2 * s * (qj * qj + qk * qk), 2 * s * (qi * qj + qk * qr), 2 * s * (qi * qk - qj * qr), 0,
      2 * s * (qi * qj - qk * qr), 1 - 2 * s * (qi * qi + qk * qk), 2 * s * (qj * qk + qi * qr), 0,
      2 * s * (qi * qk + qj * qr), 2 * s * (qj * qk - qi * qr), 1 - 2 * s * (qi * qi + qj * qj), 0,
      0, 0, 0, 1
    );
  }

  get values(): Float32Array<ArrayBuffer> {
    return this.nums;
  }

  at(column: number, row: number): number | undefined {
    return this.nums[getCellIndex(column, row)];
  }

  set(column: number, row: number, value: number) {
    this.nums[getCellIndex(column, row)] = value;
  }

  equals(other: Matrix): boolean {
    for (let i = 0; i < Matrix.ELEMENT_COUNT; i++) {
      if (this.nums[i] !== other.nums[i]) {
        return false;
      }
    }

    return true;
  }

  multiply(other: Matrix): Matrix {
    const out = Matrix.zero();

    for (let row = 0; row < 4; row++) {
      for (let col = 0; col < 4; col++) {
        out.set(
          col,
          row,
          other.at(col, 0)! * this.at(0, row)! +
            other.at(col, 1)! * this.at(1, row)! +
            other.at(col, 2)! * this.at(2, row)! +
            other.at(col, 3)! * this.at(3, row)!,
        );
      }
    }

    return out;
  }

  multiplyInPlace(other: Matrix) {
    for (let row = 0; row < 4; row++) {
      const a = this.at(0, row)!;
      const b = this.at(1, row)!;
      const c = this.at(2, row)!;
      const d = this.at(3, row)!;

      for (let col = 0; col < 4; col++) {
        this.set(
          col,
          row,
          a * other.at(col, 0)! +
            b * other.at(col, 1)! +
            c * other.at(col, 2)! +
            d * other.at(col, 3)!,
        );
      }
    }
  }

  /**
   * Overwrite `this` with the identity matrix.
   */
  identity() {
    // prettier-ignore
    this.nums.set([
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    ]);
  }

  translate(translation: Vector) {
    const multiplier = Matrix.fromTranslation(translation);
    this.multiplyInPlace(multiplier);
  }

  rotate(rotation: Quaternion) {
    const multiplier = Matrix.fromQuaternion(rotation);
    this.multiplyInPlace(multiplier);
  }

  scale(scale: Vector) {
    const multiplier = Matrix.fromScale(scale);
    this.multiplyInPlace(multiplier);
  }

  /**
   * Copy `other` into `this`.
   */
  copy(other: Matrix) {
    this.nums.set(other.nums);
  }
}

function getCellIndex(column: number, row: number): number {
  return column * 4 + row;
}

import { Vector } from "./vector";

const EPSILON = 0.000001;

export class Quaternion {
  private nums: Float32Array<ArrayBuffer>;

  private constructor(nums: Float32Array<ArrayBuffer>) {
    if (nums.length !== Quaternion.ELEMENT_COUNT) {
      throw new TypeError("Quaternions must be a four element array.");
    }

    this.nums = nums;
  }

  static get ELEMENT_COUNT(): number {
    return 4;
  }

  static get BYTE_SIZE(): number {
    return Float32Array.BYTES_PER_ELEMENT * this.ELEMENT_COUNT;
  }

  static fromValues(x: number, y: number, z: number, w: number): Quaternion {
    const nums = new Float32Array([x, y, z, w]);
    return new Quaternion(nums);
  }

  static zero(): Quaternion {
    return Quaternion.fromValues(0, 0, 0, 0);
  }

  /**
   * Create a quaternion in the given buffer. Uses existing values, which may be undefined.
   *
   * @throws {TypeError} - `buffer` is too small.
   */
  static fromBuffer(buffer: ArrayBuffer, byteOffset: number = 0) {
    if (buffer.byteLength - byteOffset < this.BYTE_SIZE) {
      throw new TypeError("Buffer is too small.");
    }

    const nums = new Float32Array(buffer, byteOffset, this.ELEMENT_COUNT);
    return new Quaternion(nums);
  }

  get x(): number {
    return this.nums[0]!;
  }

  get y(): number {
    return this.nums[1]!;
  }

  get z(): number {
    return this.nums[2]!;
  }

  get w(): number {
    return this.nums[3]!;
  }

  get xyz(): Vector {
    return Vector.fromBuffer(this.nums.buffer, this.nums.byteOffset);
  }

  set x(x: number) {
    this.nums[0] = x;
  }

  set y(y: number) {
    this.nums[1] = y;
  }

  set z(z: number) {
    this.nums[2] = z;
  }

  set w(w: number) {
    this.nums[3] = w;
  }

  /**
   * Copy `other` into `this`.
   */
  copy(other: Quaternion) {
    this.nums.set(other.nums);
  }

  /**
   * Generate a quaternion from a spherical linear interpolation.
   *
   * Adapted from glMatrix, Copyright (c) 2015-2025, Brandon Jones, Colin MacKenzie IV
   * @license MIT
   */
  slerp(other: Quaternion, t: number): Quaternion {
    const ax = this.x,
      ay = this.y,
      az = this.z,
      aw = this.w;

    let bx = other.x,
      by = other.y,
      bz = other.z,
      bw = other.w;

    let omega, cosom, sinom, scale0, scale1;

    // calc cosine
    cosom = ax * bx + ay * by + az * bz + aw * bw;
    // adjust signs (if necessary)
    if (cosom < 0.0) {
      cosom = -cosom;
      bx = -bx;
      by = -by;
      bz = -bz;
      bw = -bw;
    }
    // calculate coefficients
    if (1.0 - cosom > EPSILON) {
      // standard case (slerp)
      omega = Math.acos(cosom);
      sinom = Math.sin(omega);
      scale0 = Math.sin((1.0 - t) * omega) / sinom;
      scale1 = Math.sin(t * omega) / sinom;
    } else {
      // "from" and "to" quaternions are very close
      //  ... so we can do a linear interpolation
      scale0 = 1.0 - t;
      scale1 = t;
    }

    const x = scale0 * ax + scale1 * bx;
    const y = scale0 * ay + scale1 * by;
    const z = scale0 * az + scale1 * bz;
    const w = scale0 * aw + scale1 * bw;
    return Quaternion.fromValues(x, y, z, w);
  }
}

import { Vector } from "./vector";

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
}

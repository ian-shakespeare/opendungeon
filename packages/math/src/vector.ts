import { Point } from "./point";

export class Vector {
  private nums: Float32Array<ArrayBuffer>;

  private constructor(nums: Float32Array<ArrayBuffer>) {
    if (nums.length !== Vector.ELEMENT_COUNT) {
      throw new TypeError("Vectors must be a three element array.");
    }

    this.nums = nums;
  }

  static get ELEMENT_COUNT(): number {
    return 3;
  }

  static get BYTE_SIZE(): number {
    return Float32Array.BYTES_PER_ELEMENT * this.ELEMENT_COUNT;
  }

  static fromValues(x: number, y: number, z: number): Vector {
    const nums = new Float32Array([x, y, z]);
    return new Vector(nums);
  }

  static zero(): Vector {
    return Vector.fromValues(0, 0, 0);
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
    return new Vector(nums);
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

  get xy(): Point {
    return Point.fromBuffer(this.nums.buffer, this.nums.byteOffset);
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

  normalize() {
    const length = this.x * this.x + this.y * this.y + this.z * this.z;
    const ceilLength = length <= 0 ? length : 1 / Math.sqrt(length);
    this.x *= ceilLength;
    this.y *= ceilLength;
    this.z *= ceilLength;
  }

  toNormalized(): Vector {
    const vector = Vector.fromValues(this.x, this.y, this.z);
    vector.normalize();
    return vector;
  }

  /**
   * Copy `other` into `this`.
   */
  copy(other: Vector) {
    this.nums.set(other.nums);
  }

  lerp(other: Vector, t: number): Vector {
    const x = this.x + t * (other.x - this.x);
    const y = this.y + t * (other.y - this.y);
    const z = this.z + t * (other.z - this.z);
    return Vector.fromValues(x, y, z);
  }
}

export class Point {
  private nums: Float32Array<ArrayBuffer>;

  private constructor(nums: Float32Array<ArrayBuffer>) {
    if (nums.length !== Point.ELEMENT_COUNT) {
      throw new TypeError("Points must be a two element array.");
    }

    this.nums = nums;
  }

  static get ELEMENT_COUNT(): number {
    return 2;
  }

  static get BYTE_SIZE(): number {
    return Float32Array.BYTES_PER_ELEMENT * this.ELEMENT_COUNT;
  }

  static fromValues(x: number, y: number): Point {
    const nums = new Float32Array([x, y]);
    return new Point(nums);
  }

  static zero(): Point {
    return Point.fromValues(0, 0);
  }

  /**
   * Create a point in the given buffer. Uses existing values, which may be undefined.
   *
   * @throws {TypeError} - `buffer` is too small.
   */
  static fromBuffer(buffer: ArrayBuffer, byteOffset: number = 0) {
    if (buffer.byteLength - byteOffset < this.BYTE_SIZE) {
      throw new TypeError("Buffer is too small.");
    }

    const nums = new Float32Array(buffer, byteOffset, this.ELEMENT_COUNT);
    return new Point(nums);
  }

  get x(): number {
    return this.nums[0]!;
  }

  get y(): number {
    return this.nums[1]!;
  }

  set x(x: number) {
    this.nums[0] = x;
  }

  set y(y: number) {
    this.nums[1] = y;
  }
}

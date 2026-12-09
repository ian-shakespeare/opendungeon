export class Color {
  private _rgba: Float32Array<ArrayBuffer>;

  constructor(r: number, g: number, b: number) {
    this._rgba = new Float32Array([r, g, b]);
  }

  get rgba(): Float32Array {
    return this._rgba;
  }
}

import { AttributePolicy } from "./attributepolicy";
import {
  COMPONENT_TYPE_BYTE_SIZE_LOOKUP,
  GL_FLOAT,
  GL_INT,
  GL_UNSIGNED_INT,
  MAX_ATTRIBUTE_BYTE_SIZE,
  type GLComponentType,
} from "./consts";

export const PositionAttribute = Object.freeze({
  name: "a_position",
  componentCount: 3,
  componentType: GL_FLOAT,
  normalized: false,
});

export const NormalAttribute = Object.freeze({
  name: "a_normal",
  componentCount: 3,
  componentType: GL_FLOAT,
  normalized: true,
});

export const TextureCoordinateAttribute = Object.freeze({
  name: "a_tex_coord",
  componentCount: 2,
  componentType: GL_FLOAT,
  normalized: false,
});

export const BaseColorAttribute = Object.freeze({
  name: "a_base_color",
  componentCount: 4,
  componentType: GL_FLOAT,
  normalized: false,
});

export const SelectedTextureAttribute = Object.freeze({
  name: "a_selected_texture",
  componentCount: 1,
  componentType: GL_INT,
  normalized: false,
});

export const JointAttribute = Object.freeze({
  name: "a_joint",
  componentCount: 4,
  componentType: GL_UNSIGNED_INT,
  normalized: false,
});

export const WeightAttribute = Object.freeze({
  name: "a_weight",
  componentCount: 4,
  componentType: GL_FLOAT,
  normalized: false,
});

export type Attribute = {
  name: string;
  componentCount: number;
  componentType: GLComponentType;
  normalized: boolean;
  locations?: number;
};

export class Attributes {
  private buffer: ArrayBuffer;
  private _rowCount: number;
  readonly byteStride: number;

  /**
   * Create a new vertex attribute table from the given layout.
   *
   * @throws {TypeError} - Invalid attribute name.
   */
  constructor(readonly layout: Attribute[]) {
    AttributePolicy.validateLayout(layout);

    this.byteStride = layout.reduce((sum, { componentCount, componentType, locations }) => {
      const attributeByteSize =
        componentCount * COMPONENT_TYPE_BYTE_SIZE_LOOKUP[componentType] * (locations ?? 1);
      return sum + attributeByteSize;
    }, 0);
    this._rowCount = 0;
    this.buffer = new ArrayBuffer(0, { maxByteLength: MAX_ATTRIBUTE_BYTE_SIZE });
  }

  get data(): Uint8Array<ArrayBuffer> {
    return new Uint8Array(this.buffer, 0, this._rowCount * this.byteStride);
  }

  /**
   * Get a buffer for loading additional attributes.
   *
   * @throws {RangeError} - Attribute buffer overflow.
   */
  get appendBuffer(): Uint8Array<ArrayBuffer> {
    if ((this._rowCount + 1) * this.byteStride > MAX_ATTRIBUTE_BYTE_SIZE) {
      throw new RangeError("Attribute buffer overflow.");
    }

    const offset = this._rowCount;
    this._rowCount++;
    this.buffer.resize(this._rowCount * this.byteStride);
    return new Uint8Array(this.buffer, offset, this.byteStride);
  }
}

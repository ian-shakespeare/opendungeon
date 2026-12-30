import {
  PositionAttribute,
  Attributes,
  type Attribute,
  TextureCoordinateAttribute,
} from "./attributes";
import { GL_FLOAT, MAX_ATTRIBUTE_BYTE_SIZE } from "./consts";
import { describe, expect, test } from "bun:test";

describe.concurrent("Attributes", () => {
  test("byteStride sums multiple attributes", () => {
    const layout = [PositionAttribute, TextureCoordinateAttribute];
    const attributes = new Attributes(layout);
    expect(attributes.byteStride).toBe((3 + 2) * Float32Array.BYTES_PER_ELEMENT);
  });

  test("byteStride includes multi-location components", () => {
    const layout: Attribute[] = [
      {
        name: "a_model",
        componentCount: 4,
        componentType: GL_FLOAT,
        normalized: false,
        locations: 4,
      },
    ];
    const attributes = new Attributes(layout);
    expect(attributes.byteStride).toBe(16 * Float32Array.BYTES_PER_ELEMENT);
  });

  test("data retrieves a subset of the underlying arraybuffer", () => {
    const layout = [PositionAttribute];
    const attributes = new Attributes(layout);
    attributes.appendBuffer.set(new Float32Array([1, 2, 3]));

    const data = attributes.data;
    expect(data.length).toBe(Float32Array.BYTES_PER_ELEMENT * 3);
  });

  test("appendBuffer throws on data overflow", () => {
    const layout = [PositionAttribute];
    const attributes = new Attributes(layout);

    const maxRowCount = Math.floor(MAX_ATTRIBUTE_BYTE_SIZE / attributes.byteStride);
    for (let i = 0; i < maxRowCount; i++) {
      attributes.appendBuffer;
    }

    expect(() => attributes.appendBuffer).toThrow(RangeError);
  });
});

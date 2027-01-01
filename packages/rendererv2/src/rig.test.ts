import { Rig } from "./rig";
import { Matrix, Quaternion, Vector } from "@opendungeon/math";
import { describe, expect, test } from "bun:test";

const times = new Uint8Array([
  0, 0, 0, 0, 0, 0, 0, 63, 0, 0, 128, 63, 0, 0, 192, 63, 0, 0, 0, 64, 0, 0, 32, 64, 0, 0, 64, 64, 0,
  0, 96, 64, 0, 0, 128, 64, 0, 0, 144, 64, 0, 0, 160, 64, 0, 0, 176, 64,
]);
const values = new Uint8Array([
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 128, 63, 0, 0, 0, 0, 0, 0, 0, 0, 147, 24, 196, 62, 68,
  139, 108, 63, 0, 0, 0, 0, 0, 0, 0, 0, 244, 253, 52, 63, 244, 253, 52, 63, 0, 0, 0, 0, 0, 0, 0, 0,
  244, 253, 52, 63, 244, 253, 52, 63, 0, 0, 0, 0, 0, 0, 0, 0, 147, 24, 196, 62, 68, 139, 108, 63, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 128, 63, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 128, 63,
  0, 0, 0, 0, 0, 0, 0, 0, 147, 24, 196, 190, 68, 139, 108, 63, 0, 0, 0, 0, 0, 0, 0, 0, 244, 253, 52,
  191, 244, 253, 52, 63, 0, 0, 0, 0, 0, 0, 0, 0, 244, 253, 52, 191, 244, 253, 52, 63, 0, 0, 0, 0, 0,
  0, 0, 0, 147, 24, 196, 190, 68, 139, 108, 63, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 128, 63,
]);
const ibm = new Uint8Array([
  0, 0, 128, 63, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 128, 63, 0, 0, 0, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 128, 63, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
  128, 63, 0, 0, 128, 63, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 128, 63, 0, 0, 0, 0,
  0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 128, 63, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 128, 191, 0, 0,
  0, 0, 0, 0, 128, 63,
]);

// values come from Khronos group's "A Simple Skin" model
const simpleRigParameters: ConstructorParameters<typeof Rig> = [
  [-1, -1, 1], // nodeHierarchy
  [0, 1, 2], // parentOrderedNodes
  // prettier-ignore
  new Float32Array([
    0, 0, 0, 0, 0, 0, 1, 1, 1, 1, // node 0
    0, 0, 0, 0, 0, 0, 1, 1, 1, 1, // node 1
    0, 1, 0, 0, 0, 0, 1, 1, 1, 1, // node 2
  ]), // nodeTRS
  [1, 2, 0], // palette nodes
  2, // jointCount
  {
    animation: {
      duration: 5.5,
      channels: [
        {
          node: 2,
          interpolation: "LINEAR",
          path: "rotation",
          times: {
            max: [5.5],
            min: [0],
            buffer: new Float32Array(times.buffer),
          },
          values: new Float32Array(values.buffer),
        },
      ],
    },
  }, // animations
  new Float32Array(ibm.buffer), // inverseBindMatrices
];

describe.concurrent("Rig", () => {
  test("restPalette is calculated on construction", () => {
    const rig = new Rig(...simpleRigParameters);

    const identity = Matrix.identity();
    const expected = new Float32Array(Matrix.ELEMENT_COUNT * 3);
    expected.set(identity.values);
    expected.set(identity.values, Matrix.ELEMENT_COUNT);
    expected.set(identity.values, 2 * Matrix.ELEMENT_COUNT);

    expect(rig.copyPalette()).toEqual(expected);
  });

  test("pose animation start", () => {
    const rig = new Rig(...simpleRigParameters);
    const palette = rig.copyPalette();

    const identity = Matrix.identity();
    // prettier-ignore
    const node2 = Matrix.fromValues(
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    );
    const expected = new Float32Array(Matrix.ELEMENT_COUNT * 3);
    expected.set(identity.values);
    expected.set(node2.values, Matrix.ELEMENT_COUNT);
    expected.set(identity.values, 2 * Matrix.ELEMENT_COUNT);

    rig.pose(palette, "animation");
    expect(palette).toEqual(expected);
  });

  test("pose animation middle", () => {
    // these are externally calculated transforms for node2 at each `t`. node1 and node3 do not move.
    // prettier-ignore
    const frames = [
      [1, Matrix.fromValues(0,         1,          0, 0,  -1,         0,         0, 0,  0, 0, 1, 0,   1,          1,         0, 1)],
      [2, Matrix.fromValues(0.7067584, 0.707455,   0, 0,  -0.707455,  0.7067584, 0, 0,  0, 0, 1, 0,   0.707455,   0.2932416, 0, 1)],
      [3, Matrix.fromValues(1,         0,          0, 0,   0,         1,         0, 0,  0, 0, 1, 0,   0,          0,         0, 1)],
      [4, Matrix.fromValues(0,        -1,          0, 0,   1,         0,         0, 0,  0, 0, 1, 0,  -1,          1,         0, 1)],
    ] as const;

    const rig = new Rig(...simpleRigParameters);
    const palette = rig.copyPalette();
    const identity = Matrix.identity();
    for (const [t, expected] of frames) {
      rig.pose(palette, "animation", t);

      const node1 = Matrix.fromBuffer(palette.buffer, palette.byteOffset);
      const node2 = Matrix.fromBuffer(palette.buffer, palette.byteOffset + Matrix.BYTE_SIZE);
      const node3 = Matrix.fromBuffer(palette.buffer, palette.byteOffset + 2 * Matrix.BYTE_SIZE);

      expect(node1.values).toEqual(identity.values);
      expect(Array.from(node2.values)).toEqual(
        Array.from(expected.values, (n) => expect.closeTo(n, 4)),
      );
      expect(node3.values).toEqual(identity.values);
    }
  });

  test("pose animation middle interpolated", () => {
    // these are externally calculated transforms for node2 at each `t`. node1 and node3 do not move.
    // prettier-ignore
    const frames = [
      [1.1, Matrix.fromValues(0,         1,          0, 0,  -1,         0,         0, 0,  0, 0, 1, 0,   1,          1,         0, 1)],
      [2.2, Matrix.fromValues(0.8908723, 0.4542538,  0, 0,  -0.4542538, 0.8908723, 0, 0,  0, 0, 1, 0,   0.4542538,  0.1091277, 0, 1)],
      [3.3, Matrix.fromValues(0.8908723,-0.4542538,  0, 0,   0.4542538, 0.8908723, 0, 0,  0, 0, 1, 0,  -0.4542538,  0.1091277, 0, 1)],
      [4.4, Matrix.fromValues(0,        -1,          0, 0,   1,         0,         0, 0,  0, 0, 1, 0,  -1,          1,         0, 1)],
    ] as const;

    const rig = new Rig(...simpleRigParameters);
    const palette = rig.copyPalette();
    const identity = Matrix.identity();
    for (const [t, expected] of frames) {
      rig.pose(palette, "animation", t);

      const node1 = Matrix.fromBuffer(palette.buffer, palette.byteOffset);
      const node2 = Matrix.fromBuffer(palette.buffer, palette.byteOffset + Matrix.BYTE_SIZE);
      const node3 = Matrix.fromBuffer(palette.buffer, palette.byteOffset + 2 * Matrix.BYTE_SIZE);

      expect(node1.values).toEqual(identity.values);
      expect(Array.from(node2.values)).toEqual(
        Array.from(expected.values, (n) => expect.closeTo(n, 4)),
      );
      expect(node3.values).toEqual(identity.values);
    }
  });

  test("pose animation end", () => {
    const rig = new Rig(...simpleRigParameters);
    const palette = rig.copyPalette();

    const identity = Matrix.identity();
    // prettier-ignore
    const node2 = Matrix.fromValues(
      1, 0, 0, 0,
      0, 1, 0, 0,
      0, 0, 1, 0,
      0, 0, 0, 1,
    );
    const expected = new Float32Array(Matrix.ELEMENT_COUNT * 3);
    expected.set(identity.values);
    expected.set(node2.values, Matrix.ELEMENT_COUNT);
    expected.set(identity.values, 2 * Matrix.ELEMENT_COUNT);

    rig.pose(palette, "animation", 5.5);
    expect(palette).toEqual(expected);
  });

  test("pose throws on unknown animation", () => {
    const rig = new Rig(...simpleRigParameters);
    const palette = rig.copyPalette();

    expect(() => rig.pose(palette, "unknown")).toThrow(Error);
  });

  test("pose throws on missing a and b frame", () => {
    const params = structuredClone(simpleRigParameters);
    params[5]["animation"]!.channels[0]!.times.buffer = new Float32Array();
    const rig = new Rig(...params);
    const palette = rig.copyPalette();
    expect(() => rig.pose(palette, "animation")).toThrow(new Error("Missing a and b frame."));
  });
});

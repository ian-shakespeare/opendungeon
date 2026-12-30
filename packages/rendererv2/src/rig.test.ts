import type { Rig } from "./rig";
import { describe, expect, test } from "bun:test";

// values come from Khronos group's "A Simple Skin" model
const simpleRigParameters: ConstructorParameters<typeof Rig> = [
  [0, 1, 2], // nodeHierarchy
  [0, 1], // parentOrderedNodes
  new Float32Array(), // nodeTRS
  [2, 0, 1], // palette nodes
  1, // jointCount
  {
    example: {
      duration: 1,
      channels: [
        {
          node: 2,
          interpolation: "LINEAR",
          path: "rotation",
          times: {},
          values: new Float32Array(),
        },
      ],
    },
  }, // animations
  new Float32Array(), // inverseBindMatrices
];

describe.concurrent("Rig", () => {
  test("calculatePalette", () => {
    expect().fail("TODO");
  });

  test("pose", () => {
    expect().fail("TODO");
  });
});

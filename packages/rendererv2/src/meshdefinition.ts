import type { Attributes } from "./attributes";
import type { Rig } from "./rig";
import type { ShaderSource } from "./shadersource";

export class MeshDefinition {
  constructor(
    readonly vertexAttributes: Attributes,
    readonly instanceAttributes: Attributes,
    readonly indices: number[],
    readonly source: ShaderSource,
    readonly rig?: Rig,
  ) {}
}

import type { TextureV3 } from "../texture";
import type { Serialize } from "../utils";
import type { InstanceLayout, VertexLayout } from "./shader";
import type { Result } from "@opendungeon/result";

export interface Mesh<Instance extends Serialize = Serialize> {
  instance: Instance | undefined;
  instanceSize: number; // TODO: figure out if this is byte size or float size
  deserializeInstance(bytes: Uint8Array<ArrayBuffer>): Result<Instance, string>;

  vertexShader: string;
  fragmentShader: string;
  vertices: Float32Array<ArrayBuffer>;
  indices: Uint16Array<ArrayBuffer>;
  vertexLayout: VertexLayout;
  instanceLayout: InstanceLayout;
  textures: TextureV3[];
}

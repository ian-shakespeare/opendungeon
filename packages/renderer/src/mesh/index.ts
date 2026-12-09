import type { Camera } from "../camera";
import type { LightSource } from "../lightsource";
import type { Serialize } from "../utils";
import type { Result } from "@opendungeon/result";

export interface Mesh<Instance extends Serialize = Serialize> {
  instance: Instance | undefined;
  instanceSize: number; // TODO: figure out if this is byte size or float size
  deserializeInstance(bytes: Uint8Array<ArrayBuffer>): Result<Instance, string>;

  setCamera: (camera: Camera) => void;
  setLightSources: (sources: LightSource[]) => void;
  drawBatch: (count: number, buffer: Uint8Array<ArrayBuffer>) => void;
}

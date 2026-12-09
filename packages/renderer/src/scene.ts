import type { Camera } from "./camera";
import { DenseSlotMap } from "./denseslotmap";
import type { LightSource } from "./lightsource";
import type { Mesh } from "./mesh";
import { error, ok, type Result } from "@opendungeon/result";

const MAX_INSTANCE_COUNT = 10_000;

export type MeshId = number;
export type InstanceId = number;

type MeshInstances<M extends Mesh = Mesh> = {
  mesh: M;
  instances: DenseSlotMap<NonNullable<M["instance"]>>;
};

export class Scene {
  private context: WebGL2RenderingContext;
  private meshes: MeshInstances<Mesh>[];

  camera: Camera | undefined;
  lightSources: LightSource[];

  private constructor(context: WebGL2RenderingContext) {
    this.context = context;
    this.meshes = [];
    this.lightSources = [];
  }

  static create(canvas: HTMLCanvasElement): Result<Scene, string> {
    const context = canvas.getContext("webgl2");
    if (context === null) {
      return error("WebGL2 not supported.");
    }

    return ok(new Scene(context));
  }

  draw() {
    if (!this.camera) {
      console.warn("Draw issued with no camera set.");
      return;
    }

    // do canvas clearing and what not

    for (let i = 0; i < this.meshes.length; i++) {
      const { mesh, instances } = this.meshes[i]!;
      if (instances.count < 1) {
        continue;
      }

      mesh.setCamera(this.camera);
      mesh.setLightSources(this.lightSources);
      mesh.drawBatch(instances.count, instances.bytes);
    }
  }

  registerMesh(mesh: Mesh): MeshId {
    const meshId = this.meshes.length;
    this.meshes.push({
      instances: new DenseSlotMap(mesh.instanceSize, MAX_INSTANCE_COUNT, mesh.deserializeInstance),
      mesh,
    });
    return meshId;
  }

  createMeshInstance<M extends Mesh>(
    meshId: MeshId,
    instance: NonNullable<M["instance"]>,
  ): Result<InstanceId, string> {
    const mesh = this.meshes[meshId] as MeshInstances<M> | undefined;
    if (mesh === undefined) {
      return error("Unknown mesh ID.");
    }

    return mesh.instances.insert(instance);
  }

  getMeshInstance<M extends Mesh>(
    meshId: MeshId,
    instanceId: InstanceId,
  ): Result<NonNullable<M["instance"]>, string> {
    const mesh = this.meshes[meshId] as MeshInstances<M> | undefined;
    if (mesh === undefined) {
      return error("Unknown mesh ID.");
    }

    return mesh.instances.get(instanceId);
  }
}

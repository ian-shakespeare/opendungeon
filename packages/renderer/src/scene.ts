import type { Camera } from "./camera";
import { DenseSlotMap } from "./denseslotmap";
import type { LightSource } from "./lightsource";
import type { Mesh } from "./mesh";
import { ShaderV2 } from "./mesh/shader";
import { error, ok, type Result } from "@opendungeon/result";

const MAX_MESH_COUNT = 100;
const MAX_INSTANCE_COUNT = 10_000;

export type MeshId = number;
export type InstanceId = number;

type MeshInstanceGroup<M extends Mesh = Mesh> = {
  mesh: M;
  shader: ShaderV2;
  hasChanged: boolean;
  instances: DenseSlotMap<NonNullable<M["instance"]>>;
};

type MeshConstructor<M extends Mesh = Mesh> = new () => M;

export class Scene {
  private meshGroups: Map<MeshConstructor, MeshInstanceGroup>;

  camera: Camera | undefined;
  lightSources: LightSource[];

  constructor(private gl: WebGL2RenderingContext) {
    this.meshGroups = new Map();
    this.lightSources = [];
  }

  clear() {
    this.camera = undefined;
    this.lightSources = [];

    for (const { shader } of this.meshGroups.values()) {
      shader.destroy(this.gl);
    }
    this.meshGroups.clear();
  }

  draw() {
    if (!this.camera) {
      console.warn("Draw issued with no camera set.");
      return;
    }

    // do canvas clearing and what not

    for (const group of this.meshGroups.values()) {
      if (group.instances.count < 1) {
        continue;
      }

      group.shader.use(this.gl);

      // set camera
      group.shader.setUniform4fv(this.gl, "u_view", this.camera.view as Float32List);
      group.shader.setUniform4fv(this.gl, "u_projection", this.camera.projection as Float32List);

      // TODO: set light sources

      if (group.hasChanged) {
        group.shader.loadInstanceBuffer(this.gl, group.instances.bytes);
        group.hasChanged = false;
      }
      group.shader.drawInstances(this.gl, group.instances.count);
    }
  }

  registerMesh(mc: MeshConstructor): Result<void, string> {
    if (this.meshGroups.has(mc)) {
      console.warn("Registering an already registered mesh (which is a no-op).");
      return ok(undefined);
    }

    if (this.meshGroups.size >= MAX_MESH_COUNT) {
      return error("Max mesh count exceeded.");
    }

    const mesh = new mc();
    const result = ShaderV2.create(this.gl, mesh);
    if (!result.ok) {
      return result;
    }

    this.meshGroups.set(mc, {
      hasChanged: true,
      instances: new DenseSlotMap(mesh.instanceSize, MAX_INSTANCE_COUNT, mesh.deserializeInstance),
      shader: result.value,
      mesh,
    });

    return ok(undefined);
  }

  createMeshInstance<M extends Mesh>(
    mc: MeshConstructor,
    instance: NonNullable<M["instance"]>,
  ): Result<InstanceId, string> {
    const group = this.meshGroups.get(mc);
    if (group === undefined) {
      return error("Cannot create instance of an unregistered mesh.");
    }

    const result = group.instances.insert(instance);
    if (result.ok) {
      group.hasChanged = true;
    }

    return result;
  }

  getMeshInstance<M extends Mesh>(
    mc: MeshConstructor,
    instanceId: InstanceId,
  ): Result<NonNullable<M["instance"]>, string> {
    const group = this.meshGroups.get(mc);
    if (group === undefined) {
      return error("Unknown mesh ID.");
    }

    return group.instances.get(instanceId);
  }

  setMeshInstance<M extends Mesh>(
    mc: MeshConstructor,
    instanceId: InstanceId,
    value: NonNullable<M["instance"]>,
  ): Result<void, string> {
    const group = this.meshGroups.get(mc);
    if (group === undefined) {
      return error("Unknown mesh ID.");
    }

    const result = group.instances.set(instanceId, value);
    if (result.ok) {
      group.hasChanged = true;
    }

    return result;
  }
}

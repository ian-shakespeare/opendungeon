import type { Camera } from "./camera";
import type { Color } from "./color";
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

type MeshResult<M extends Mesh = Mesh> = Result<M, string>;

type MeshAsyncResult<M extends Mesh = Mesh> = Promise<Result<M, string>>;

export class Scene {
  private meshGroups: MeshInstanceGroup[];

  camera: Camera | undefined;
  lightSources: LightSource[];

  constructor(
    private gl: WebGL2RenderingContext,
    public backgroundColor: Color,
  ) {
    this.meshGroups = [];
    this.lightSources = [];
  }

  clear() {
    this.camera = undefined;
    this.lightSources = [];

    for (const { shader } of this.meshGroups.values()) {
      shader.destroy(this.gl);
    }
    this.meshGroups = [];
  }

  draw() {
    if (!this.camera) {
      console.warn("Draw issued with no camera set.");
      return;
    }

    this.gl.clearColor(
      this.backgroundColor.red,
      this.backgroundColor.green,
      this.backgroundColor.blue,
      this.backgroundColor.alpha,
    );
    this.gl.clear(this.gl.COLOR_BUFFER_BIT | this.gl.DEPTH_BUFFER_BIT);

    for (const group of this.meshGroups.values()) {
      if (group.instances.count < 1) {
        continue;
      }

      group.shader.use(this.gl);

      // set camera
      group.shader.setCamera(this.gl, this.camera);

      // TODO: set light sources

      if (group.hasChanged) {
        group.shader.loadInstanceBuffer(this.gl, group.instances.bytes);
        group.hasChanged = false;
      }
      group.shader.drawInstances(this.gl, group.instances.count);
    }
  }

  async registerMesh(
    mesh: MeshConstructor | MeshResult | MeshAsyncResult,
  ): Promise<Result<MeshId, string>> {
    if (this.meshGroups.length >= MAX_MESH_COUNT) {
      return error("Max mesh count exceeded.");
    }

    const meshResult = isConstructor(mesh)
      ? ok(new mesh())
      : await Promise.resolve(mesh).then((mesh) => mesh);
    if (!meshResult.ok) {
      return meshResult;
    }

    const shaderResult = ShaderV2.create(this.gl, meshResult.value);
    if (!shaderResult.ok) {
      return shaderResult;
    }

    const meshId = this.meshGroups.length;
    this.meshGroups.push({
      hasChanged: true,
      instances: new DenseSlotMap(
        meshResult.value.instanceSize,
        MAX_INSTANCE_COUNT,
        meshResult.value.deserializeInstance,
      ),
      mesh: meshResult.value,
      shader: shaderResult.value,
    });

    return ok(meshId);
  }

  createMeshInstance<M extends Mesh>(
    meshId: MeshId,
    instance: NonNullable<M["instance"]>,
  ): Result<InstanceId, string> {
    const group = this.meshGroups.at(meshId);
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
    meshId: MeshId,
    instanceId: InstanceId,
  ): Result<NonNullable<M["instance"]>, string> {
    const group = this.meshGroups.at(meshId);
    if (group === undefined) {
      return error("Unknown mesh ID.");
    }

    return group.instances.get(instanceId);
  }

  setMeshInstance<M extends Mesh>(
    meshId: MeshId,
    instanceId: InstanceId,
    value: NonNullable<M["instance"]>,
  ): Result<void, string> {
    const group = this.meshGroups.at(meshId);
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

function isConstructor(value: any): value is new () => any {
  if (typeof value !== "function") {
    return false;
  }

  try {
    Reflect.construct(function () {}, [], value);
    return true;
  } catch {
    return false;
  }
}

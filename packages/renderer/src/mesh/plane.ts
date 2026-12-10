import type { Mesh } from ".";
import {
  FLOAT_BYTE_SIZE,
  MAT4_FLOAT_SIZE,
  VEC2_FLOAT_SIZE,
  VEC3_FLOAT_SIZE,
  VEC4_FLOAT_SIZE,
} from "../consts";
import type { Serialize } from "../utils";
import { type InstanceLayout, type VertexLayout } from "./shader";
import { error, type Result } from "@opendungeon/result";

export class PlaneInstance implements Serialize {
  static get byteSize(): number {
    return -1;
  }

  serialize(): Uint8Array<ArrayBuffer> {
    return new Uint8Array();
  }

  static deserialize(bytes: Uint8Array<ArrayBuffer>): Result<PlaneInstance, string> {
    return error("Not implemented.");
  }
}

export class PlaneMesh implements Mesh<PlaneInstance> {
  readonly instance: PlaneInstance | undefined;
  readonly instanceSize = PlaneInstance.byteSize;

  deserializeInstance(bytes: Uint8Array<ArrayBuffer>): Result<PlaneInstance, string> {
    return PlaneInstance.deserialize(bytes);
  }

  readonly vertexShader = `
  // attribute
  attribute vec3 a_vertex_position;

  // instance
  attribute vec2 a_texture_coordinate;
  attribute mat4 a_model;
  attribute vec4 a_color;

  uniform mat4 u_view;
  uniform mat4 u_projection;

  varying vec4 v_color;
  varying vec2 v_tex_coord;

  void main() {
    gl_Position = u_projection * u_view * a_model * vec4(a_vertex_position.xyz, 1.0);
    v_color = a_color;
    v_tex_coord = a_texture_coordinate;
  }
  `;

  readonly fragmentShader = `
  precision mediump float;

  uniform sampler2D u_texture;

  varying vec4 v_color;
  varying vec2 v_tex_coord;

  void main() {
    gl_FragColor = texture2D(u_texture, v_tex_coord) * v_color;
  }
  `;

  readonly vertices = new Float32Array([
    0.5, 0.5, 0.0, 0.5, -0.5, 0.0, -0.5, -0.5, 0.0, -0.5, 0.5, 0.0,
  ]);

  readonly indices = new Uint16Array([3, 1, 0, 3, 2, 1]);

  readonly vertexLayout: VertexLayout = {
    byteStride: FLOAT_BYTE_SIZE * VEC3_FLOAT_SIZE,
    attributes: [
      {
        name: "a_vertex_position",
        size: VEC3_FLOAT_SIZE,
        type: WebGL2RenderingContext.FLOAT,
        normalized: false,
        byteOffset: 0,
      },
    ],
  };

  readonly instanceLayout: InstanceLayout = {
    byteStride: FLOAT_BYTE_SIZE * (VEC2_FLOAT_SIZE + MAT4_FLOAT_SIZE + VEC4_FLOAT_SIZE),
    attributes: [
      {
        name: "a_texture_coordinate",
        size: VEC2_FLOAT_SIZE,
        type: WebGL2RenderingContext.FLOAT,
        normalized: false, // this may need to be true
        byteOffset: 0,
      },
      {
        name: "a_model",
        size: VEC4_FLOAT_SIZE,
        type: WebGL2RenderingContext.FLOAT,
        normalized: false,
        byteOffset: FLOAT_BYTE_SIZE * VEC2_FLOAT_SIZE,
        locations: 4,
      },
      {
        name: "a_color",
        size: VEC4_FLOAT_SIZE,
        type: WebGL2RenderingContext.FLOAT,
        normalized: false,
        byteOffset: FLOAT_BYTE_SIZE * (VEC2_FLOAT_SIZE + MAT4_FLOAT_SIZE),
      },
    ],
  };

  readonly uniforms = ["u_view", "u_projection", "u_texture"];
}

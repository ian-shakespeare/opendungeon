import type { Mesh } from ".";
import {
  FLOAT_BYTE_SIZE,
  INT_BYTE_SIZE,
  MAT4_FLOAT_SIZE,
  VEC2_FLOAT_SIZE,
  VEC3_FLOAT_SIZE,
  VEC4_FLOAT_SIZE,
} from "../consts";
import type { TextureV3 } from "../texture";
import type { Serialize } from "../utils";
import { type InstanceLayout, type VertexLayout } from "./shader";
import { error, ok, type Result } from "@opendungeon/result";
import * as GLM from "gl-matrix";

export class PlaneInstance implements Serialize {
  private _buffer: Uint8Array<ArrayBuffer> | undefined;

  static get byteSize(): number {
    return FLOAT_BYTE_SIZE * (VEC2_FLOAT_SIZE + MAT4_FLOAT_SIZE + VEC4_FLOAT_SIZE) + INT_BYTE_SIZE;
  }

  private get buffer(): Uint8Array<ArrayBuffer> {
    if (this._buffer === undefined) {
      this._buffer = new Uint8Array(PlaneInstance.byteSize);
    }

    return this._buffer;
  }

  set textureCoords(textureCoords: GLM.vec2) {
    const offset = 0;
    this.buffer.set(textureCoords, offset);
  }

  set transform(transform: GLM.mat4) {
    const offset = FLOAT_BYTE_SIZE * VEC2_FLOAT_SIZE;
    this.buffer.set(transform, offset);
  }

  set color(color: GLM.vec4) {
    const offset = FLOAT_BYTE_SIZE * (VEC2_FLOAT_SIZE + MAT4_FLOAT_SIZE);
    this.buffer.set(color, offset);
  }

  set texture(texture: number) {
    const offset = FLOAT_BYTE_SIZE * (VEC2_FLOAT_SIZE + MAT4_FLOAT_SIZE + VEC4_FLOAT_SIZE);
    this.buffer.set([texture], offset);
  }

  static deserialize(bytes: Uint8Array<ArrayBuffer>): Result<PlaneInstance, string> {
    if (bytes.length !== PlaneInstance.byteSize) {
      return error("Invalid deserialize buffer.");
    }

    const instance = new PlaneInstance();
    instance._buffer = bytes;

    return ok(instance);
  }

  serialize(): Uint8Array<ArrayBuffer> {
    return this.buffer;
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
  attribute int a_selected_texture;

  uniform mat4 u_view;
  uniform mat4 u_projection;

  varying vec4 v_color;
  varying vec2 v_tex_coord;

  void main() {
    gl_Position = u_projection * u_view * a_model * vec4(a_vertex_position.xyz, 1.0);
    v_tex_coord = a_texture_coordinate;
    v_color = a_color;
    v_selected_texture = a_selected_texture;
  }
  `;

  readonly fragmentShader = `
  precision mediump float;

  uniform sampler2DArray u_textures;

  varying vec2 v_tex_coord;
  varying vec4 v_color;
  varying int v_selected_texture;

  void main() {
    if (u_selected_texture < 0) {
      gl_FragColor = v_color;
    } else {
      gl_FragColor = texture(u_textures, vec3(v_tex_coord, float(v_selected_texture))) * v_color;
    }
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
    byteStride: PlaneInstance.byteSize,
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
      {
        name: "a_selected_texture",
        size: 1,
        type: WebGL2RenderingContext.INT,
        normalized: false,
        byteOffset: FLOAT_BYTE_SIZE * (VEC2_FLOAT_SIZE + MAT4_FLOAT_SIZE + VEC4_FLOAT_SIZE),
      },
    ],
  };

  readonly textures: TextureV3[];

  constructor(textures: TextureV3[] = []) {
    this.textures = textures;
  }

  static withTextures(textures: TextureV3[]): PlaneMesh {
    return new PlaneMesh(textures);
  }
}

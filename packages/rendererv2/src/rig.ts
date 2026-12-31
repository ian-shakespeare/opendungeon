import { TRS_BYTE_SIZE } from "./consts";
import { clamp, Matrix, Quaternion, Vector } from "@opendungeon/math";

type RigAnimationInterpolation = "LINEAR" | "STEP";
type RigAnimationChannelPath = "rotation" | "scale" | "translation";

type RigAnimation = {
  duration: number;
  channels: {
    node: number;
    interpolation: RigAnimationInterpolation;
    path: RigAnimationChannelPath;
    times: { min: number[]; max: number[]; buffer: Float32Array };
    values: Float32Array<ArrayBuffer>;
  }[];
};

export class Rig {
  private restPalette: Float32Array<ArrayBuffer>;

  constructor(
    readonly nodeHierarchy: number[],
    readonly parentOrderedNodes: number[],
    readonly nodeTRS: Float32Array<ArrayBuffer>,
    readonly paletteNodes: number[],
    readonly jointCount: number,
    readonly animations: Record<string, RigAnimation>,
    readonly inverseBindMatrices?: Float32Array<ArrayBuffer>,
  ) {
    this.restPalette = new Float32Array(Matrix.ELEMENT_COUNT * this.paletteSize);
    this.calculatePalette(this.restPalette, nodeTRS);
  }

  get paletteSize(): number {
    return this.paletteNodes.length;
  }

  copyPalette(): Float32Array<ArrayBuffer> {
    return this.restPalette.slice();
  }

  /**
   * Apply `animation` pose at time `t` to `palette`.
   */
  pose(palette: Float32Array<ArrayBuffer>, animation: string, t: number = 0) {
    const anim = this.animations[animation];
    if (anim === undefined) {
      throw new Error(`Unknown animation: "${animation}"`);
    }

    const poseTRS = this.nodeTRS.slice();
    for (const { path, times, values, interpolation, ...channel } of anim.channels) {
      // find the two bordering input indices
      const a = times.buffer.findLastIndex((keyFrameTime) => keyFrameTime <= t);
      const b = times.buffer.findIndex((keyFrameTime) => keyFrameTime > t);
      if (a < 0 && b < 0) {
        throw new Error("Missing a and b frame.");
      }

      const localTime =
        b < 0
          ? 1
          : a < 0
            ? 0
            : clamp((t - times.buffer.at(a)!) / (times.buffer.at(b)! - times.buffer.at(a)!), 0, 1);

      const [aOffset, bOffset] = getABFrameOffsets(path, values, a, b);
      const trsOffset = poseTRS.byteOffset + channel.node * TRS_BYTE_SIZE;
      switch (path) {
        case "translation": {
          const aFrame = Vector.fromBuffer(values.buffer, aOffset);
          const bFrame = Vector.fromBuffer(values.buffer, bOffset);
          const frame = interpolation === "STEP" ? aFrame : aFrame.lerp(bFrame, localTime);
          Vector.fromBuffer(poseTRS.buffer, trsOffset).copy(frame);
          break;
        }
        case "rotation": {
          const aFrame = Quaternion.fromBuffer(values.buffer, aOffset);
          const bFrame = Quaternion.fromBuffer(values.buffer, bOffset);
          const frame = interpolation === "STEP" ? aFrame : aFrame.slerp(bFrame, localTime);
          Quaternion.fromBuffer(poseTRS.buffer, trsOffset + Vector.BYTE_SIZE).copy(frame);
          break;
        }
        case "scale": {
          const aFrame = Vector.fromBuffer(values.buffer, aOffset);
          const bFrame = Vector.fromBuffer(values.buffer, bOffset);
          const frame = interpolation === "STEP" ? aFrame : aFrame.lerp(bFrame, localTime);
          Vector.fromBuffer(
            poseTRS.buffer,
            trsOffset + Vector.BYTE_SIZE + Quaternion.BYTE_SIZE,
          ).copy(frame);
          break;
        }
      }
    }

    this.calculatePalette(palette, poseTRS);
  }

  private calculatePalette(palette: Float32Array<ArrayBuffer>, nodeTRS: Float32Array<ArrayBuffer>) {
    const globalTransforms = new Float32Array(Matrix.ELEMENT_COUNT * this.nodeHierarchy.length);
    for (let i = 0; i < this.parentOrderedNodes.length; i++) {
      const node = this.parentOrderedNodes[i]!;
      const trsOffset = nodeTRS.byteOffset + node * TRS_BYTE_SIZE;
      const translation = Vector.fromBuffer(nodeTRS.buffer, trsOffset);
      const rotation = Quaternion.fromBuffer(nodeTRS.buffer, trsOffset + Vector.BYTE_SIZE);
      const scale = Vector.fromBuffer(
        nodeTRS.buffer,
        trsOffset + Vector.BYTE_SIZE + Quaternion.BYTE_SIZE,
      );

      const parentIndex = this.nodeHierarchy[node]!;
      const globalOffset = globalTransforms.byteOffset + node * Matrix.BYTE_SIZE;
      const globalTransform = Matrix.fromBuffer(globalTransforms.buffer, globalOffset);
      globalTransform.identity();

      if (parentIndex === -1) {
        globalTransform.translate(translation);
        globalTransform.rotate(rotation);
        globalTransform.scale(scale);
      } else {
        const local = Matrix.identity();
        local.translate(translation);
        local.rotate(rotation);
        local.scale(scale);

        const parentOffset = globalTransforms.byteOffset + parentIndex * Matrix.BYTE_SIZE;
        const parent = Matrix.fromBuffer(globalTransforms.buffer, parentOffset);
        globalTransform.multiplyInPlace(parent.multiply(local));
      }
    }

    for (let slot = 0; slot < this.paletteSize; slot++) {
      const offset = slot * Matrix.BYTE_SIZE;

      const paletteOffset = palette.byteOffset + offset;
      const paletteMatrix = Matrix.fromBuffer(palette.buffer, paletteOffset);

      const node = this.paletteNodes[slot]!;
      const transformOffset = globalTransforms.byteOffset + node * Matrix.BYTE_SIZE;
      const global = Matrix.fromBuffer(globalTransforms.buffer, transformOffset);

      if (slot >= this.jointCount) {
        paletteMatrix.copy(global);
      } else {
        const ibmOffset = (this.inverseBindMatrices?.byteOffset ?? 0) + offset;
        const ibm = !this.inverseBindMatrices
          ? Matrix.identity()
          : Matrix.fromBuffer(this.inverseBindMatrices.buffer, ibmOffset);
        paletteMatrix.copy(global.multiply(ibm));
      }
    }
  }
}

function getABFrameOffsets(
  path: RigAnimationChannelPath,
  values: Float32Array,
  a: number,
  b: number,
): [number, number] {
  const frameByteSize = path === "rotation" ? Quaternion.BYTE_SIZE : Vector.BYTE_SIZE;
  const aOffset = a < 0 ? values.byteOffset : values.byteOffset + frameByteSize * a;
  const bOffset =
    b < 0
      ? values.byteOffset + values.byteLength - frameByteSize
      : values.byteOffset + frameByteSize * b;
  return [aOffset, bOffset];
}

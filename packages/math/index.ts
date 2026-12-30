import { Matrix } from "./src/matrix";
import { Point } from "./src/point";
import { Quaternion } from "./src/quaternion";
import { Vector } from "./src/vector";

function clamp(n: number, min: number, max: number): number {
  if (n > max) {
    return max;
  } else if (n < min) {
    return min;
  }
  return n;
}

export { Matrix, Point, Quaternion, Vector, clamp };

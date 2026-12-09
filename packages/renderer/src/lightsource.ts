import type { Color } from "./color";
import * as GLM from "gl-matrix";

enum LightSourceType {
  Directional,
}

export type DirectionalLightSource = {
  type: LightSourceType.Directional;
  direction: GLM.vec3;
  color: Color;
};

export type LightSource = DirectionalLightSource;

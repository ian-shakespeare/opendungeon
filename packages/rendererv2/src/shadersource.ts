import fragmentSource from "./shaders/shader.frag" with { type: "text" };
import vertexSource from "./shaders/shader.vert" with { type: "text" };

export class ShaderSource {
  readonly vertex: string;
  readonly fragment: string;

  constructor(paletteCount: number, samplerSize: number) {
    this.vertex = vertexSource
      .replace("$PALETTE_COUNT", String(paletteCount))
      .replace("$SAMPLER_SIZE", String(samplerSize));
    this.fragment = fragmentSource;
  }
}

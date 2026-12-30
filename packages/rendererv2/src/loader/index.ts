import type { MeshDefinition } from "../meshdefinition";

export interface Loader {
  generateMeshDefinition(): MeshDefinition;
}

import type { Loader } from ".";
import { MeshDefinition } from "../meshdefinition";

export class GLTFLoader implements Loader {
  generateMeshDefinition(): MeshDefinition {}
}

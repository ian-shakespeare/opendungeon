# OpenDungeon Renderer V2

> Simple, instance-based WebGL2 rendering API with glTF loading and lighting capability.

## Architecture

```mermaid
classDiagram
    Loader --> MeshDefinition
    Mesh --> "*" Instance
    Mesh -- MeshDefinition
    MeshDefinition --> InstanceAttributes
    MeshDefinition --> Rig
    MeshDefinition --> ShaderSource
    MeshDefinition --> VertexAttributes
    Scene --> "*" Mesh
    class Loader {
        <<Abstract Factory>>
        +generateMeshDefinition()
    }

    class Scene{
        +draw()
        +registerMesh()
    }
namespace MeshAggregate {
    class Mesh{
        +draw()
        +createInstance()
        +getInstance()
        +saveInstance()
    }
    class Instance{}
}
namespace MeshDefinitionAggregate {
    class InstanceAttributes {}
    class MeshDefinition {
        +indices
    }
    class Rig {}
    class ShaderSource {
        +vertex
        +fragment
    }
    class VertexAttributes {
        +layout
        +data
    }
}
```

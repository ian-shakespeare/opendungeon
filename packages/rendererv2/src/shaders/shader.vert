#version 300 es
#define PALETTE_COUNT $PALETTE_COUNT
#define SAMPLER_SIZE $SAMPLER_SIZE

precision highp sampler2D;
precision highp float;

in vec3 a_position;
in vec3 a_normal;
in vec2 a_tex_coord;
in vec4 a_base_color;
in int a_selected_texture;
in uvec4 a_joint;
in vec4 a_weight;

in mat4 a_model;
in vec4 a_color;

uniform mat4 u_view;
uniform mat4 u_projection;
uniform sampler2D u_palettes;

out vec3 v_normal;
out vec4 v_color;
out vec2 v_tex_coord;
flat out int v_selected_texture;

mat4 get_palette(int palette_index) {
  int palette_offset = gl_InstanceID * PALETTE_COUNT + palette_index;
  int texel_offset = palette_offset * 4;
  mat4 palette;
  for (int col = 0; col < 4; col++) {
    int texel_index = texel_offset + col;
    ivec2 texel_coord = ivec2(texel_index % SAMPLER_SIZE, texel_index / SAMPLER_SIZE);
    palette[col] = texelFetch(u_palettes, texel_coord, 0);
  }
  return palette;
}

void main() {
  #if PALETTE_COUNT == 0
    gl_Position = u_projection * u_view * a_model * vec4(a_position.xyz, 1.0);
    v_normal = a_normal;
  #else
    mat4 j0 = get_palette(int(a_joint.x));
    mat4 j1 = get_palette(int(a_joint.y));
    mat4 j2 = get_palette(int(a_joint.z));
    mat4 j3 = get_palette(int(a_joint.w));

    mat4 skin_matrix = a_weight.x * j0
      + a_weight.y * j1
      + a_weight.z * j2
      + a_weight.w * j3;

    gl_Position = u_projection * u_view * a_model * skin_matrix * vec4(a_position.xyz, 1.0);
    v_normal = mat3(skin_matrix) * a_normal;
  #endif

  v_color = a_color.a >= 0.0 ? a_color : a_base_color;
  v_tex_coord = a_tex_coord;
  v_selected_texture = a_selected_texture;
}
